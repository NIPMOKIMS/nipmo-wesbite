import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, type Post } from "@/lib/db";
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
    const db = getDb();

    const post = db
      .prepare(
        `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM posts p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ? AND p.deleted_at IS NULL
    `
      )
      .get(id) as
      | (Post & { category_name: string | null; category_slug: string | null })
      | undefined;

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
    const db = getDb();

    // Check if post exists
    const existingPost = db
      .prepare("SELECT * FROM posts WHERE id = ? AND deleted_at IS NULL")
      .get(id) as Post | undefined;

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
    if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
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
      const existingSlugs = (
        db
          .prepare(
            "SELECT slug FROM posts WHERE deleted_at IS NULL AND id != ?"
          )
          .all(id) as { slug: string }[]
      ).map((p) => p.slug);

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

      const existingSlugs = (
        db
          .prepare(
            "SELECT slug FROM posts WHERE deleted_at IS NULL AND id != ?"
          )
          .all(id) as { slug: string }[]
      ).map((p) => p.slug);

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
      const category = db
        .prepare("SELECT id FROM categories WHERE id = ?")
        .get(category_id);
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

    const now = new Date().toISOString();

    const updateStmt = db.prepare(`
      UPDATE posts SET
        title = ?,
        slug = ?,
        content = ?,
        excerpt = ?,
        featured_image = ?,
        category_id = ?,
        author_name = ?,
        read_time = ?,
        meta_description = ?,
        status = ?,
        publication_date = ?,
        updated_at = ?
      WHERE id = ?
    `);

    updateStmt.run(
      title !== undefined ? title.trim() : existingPost.title,
      slug,
      content !== undefined ? content?.trim() || null : existingPost.content,
      excerpt !== undefined ? excerpt?.trim() || null : existingPost.excerpt,
      featured_image !== undefined ? featured_image || null : existingPost.featured_image,
      category_id !== undefined ? category_id || null : existingPost.category_id,
      author_name !== undefined ? author_name?.trim() || null : existingPost.author_name,
      read_time !== undefined ? (read_time ? parseInt(read_time, 10) : null) : existingPost.read_time,
      meta_description !== undefined ? meta_description?.trim() || null : existingPost.meta_description,
      validStatus,
      publication_date !== undefined ? publication_date || null : existingPost.publication_date,
      now,
      id
    );

    // Fetch updated post with category info
    const post = db
      .prepare(
        `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM posts p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `
      )
      .get(id) as Post & {
      category_name: string | null;
      category_slug: string | null;
    };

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
    const db = getDb();

    // Check if post exists
    const existingPost = db
      .prepare("SELECT id FROM posts WHERE id = ? AND deleted_at IS NULL")
      .get(id);

    if (!existingPost) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const now = new Date().toISOString();

    // Soft delete the post
    db.prepare("UPDATE posts SET deleted_at = ?, updated_at = ? WHERE id = ?").run(
      now,
      now,
      id
    );

    return NextResponse.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Error deleting post:", error);
    return NextResponse.json(
      { error: "Failed to delete post" },
      { status: 500 }
    );
  }
}
