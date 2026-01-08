import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  type Post,
  getPostById,
  getAllPostSlugs,
  getCategoryById,
  updatePost,
  softDeletePost,
} from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { generateSlug } from "@/lib/utils";

/**
 * Check authentication from cms_session cookie
 */
async function checkAuth(): Promise<boolean> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("cms_session")?.value;

  if (!sessionToken) {
    return false;
  }

  const user = await getSessionUser(sessionToken);
  return user !== null;
}

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/posts/[id]
 * Get a single post by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const post = getPostById(id);

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (error) {
    console.error("Error fetching post:", error);
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/posts/[id]
 * Update a post
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if post exists
    const existingPost = getPostById(id);

    if (!existingPost) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const body = await request.json();
    const {
      title,
      slug: providedSlug,
      content,
      excerpt,
      featured_image,
      category_id,
      author_name,
      read_time,
      meta_description,
      publication_date,
      status,
    } = body;

    // Validate title if provided
    if (
      title !== undefined &&
      (typeof title !== "string" || title.trim() === "")
    ) {
      return NextResponse.json(
        { error: "Title cannot be empty" },
        { status: 400 }
      );
    }

    // Handle slug update
    let slug = existingPost.slug;
    if (providedSlug !== undefined) {
      slug = providedSlug.trim() || generateSlug(title || existingPost.title);

      // Ensure slug is unique (excluding current post)
      const existingSlugs = getAllPostSlugs().filter((s) => s !== existingPost.slug);

      let uniqueSlug = slug;
      let counter = 1;
      while (existingSlugs.includes(uniqueSlug)) {
        uniqueSlug = `${slug}-${counter}`;
        counter++;
      }
      slug = uniqueSlug;
    } else if (title !== undefined && title !== existingPost.title) {
      // Auto-update slug if title changed and no slug provided
      slug = generateSlug(title);

      const existingSlugs = getAllPostSlugs().filter((s) => s !== existingPost.slug);

      let uniqueSlug = slug;
      let counter = 1;
      while (existingSlugs.includes(uniqueSlug)) {
        uniqueSlug = `${slug}-${counter}`;
        counter++;
      }
      slug = uniqueSlug;
    }

    // Validate category_id if provided
    if (category_id !== undefined && category_id !== null) {
      const category = getCategoryById(category_id);
      if (!category) {
        return NextResponse.json(
          { error: "Invalid category_id" },
          { status: 400 }
        );
      }
    }

    // Validate status if provided
    let validStatus = existingPost.status;
    if (status !== undefined) {
      validStatus = status === "published" ? "published" : "draft";
    }

    // Build updates object
    const updates: Partial<Post> = {
      title: title !== undefined ? title.trim() : existingPost.title,
      slug,
      content:
        content !== undefined ? content?.trim() || null : existingPost.content,
      excerpt:
        excerpt !== undefined ? excerpt?.trim() || null : existingPost.excerpt,
      featured_image:
        featured_image !== undefined
          ? featured_image || null
          : existingPost.featured_image,
      category_id:
        category_id !== undefined
          ? category_id || null
          : existingPost.category_id,
      author_name:
        author_name !== undefined
          ? author_name?.trim() || null
          : existingPost.author_name,
      read_time:
        read_time !== undefined
          ? read_time
            ? parseInt(read_time, 10)
            : null
          : existingPost.read_time,
      meta_description:
        meta_description !== undefined
          ? meta_description?.trim() || null
          : existingPost.meta_description,
      status: validStatus,
      publication_date:
        publication_date !== undefined
          ? publication_date || null
          : existingPost.publication_date,
    };

    updatePost(id, updates);

    // Fetch updated post with category info
    const post = getPostById(id);

    return NextResponse.json({ post, message: "Post updated successfully" });
  } catch (error) {
    console.error("Error updating post:", error);
    return NextResponse.json(
      { error: "Failed to update post" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/posts/[id]
 * Soft delete a post
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if post exists
    const existingPost = getPostById(id);

    if (!existingPost) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Soft delete the post
    softDeletePost(id);

    return NextResponse.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Error deleting post:", error);
    return NextResponse.json(
      { error: "Failed to delete post" },
      { status: 500 }
    );
  }
}
