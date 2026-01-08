import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";
import {
  type Post,
  getAllPosts,
  getAllPostSlugs,
  getCategoryById,
  createPost as createPostInDb,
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

/**
 * GET /api/admin/posts
 * List all posts with optional filters (category_id, status, search) and pagination
 */
export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);

    // Get filter parameters
    const categoryId = searchParams.get("category_id");
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const offset = (page - 1) * limit;

    // Get filtered posts
    const allPosts = getAllPosts({
      categoryId: categoryId || undefined,
      status: status === "draft" || status === "published" ? status : undefined,
      search: search || undefined,
    });

    // Sort by created_at descending
    allPosts.sort((a, b) => b.created_at.localeCompare(a.created_at));

    const total = allPosts.length;

    // Apply pagination
    const posts = allPosts.slice(offset, offset + limit);

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/posts
 * Create a new post
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

    // Validate required fields
    if (!title || typeof title !== "string" || title.trim() === "") {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    // Generate or use provided slug
    let slug = providedSlug?.trim() || generateSlug(title);

    // Ensure slug is unique
    const existingSlugs = getAllPostSlugs();
    let uniqueSlug = slug;
    let counter = 1;
    while (existingSlugs.includes(uniqueSlug)) {
      uniqueSlug = `${slug}-${counter}`;
      counter++;
    }
    slug = uniqueSlug;

    // Validate category_id if provided
    if (category_id) {
      const category = getCategoryById(category_id);
      if (!category) {
        return NextResponse.json(
          { error: "Invalid category_id" },
          { status: 400 }
        );
      }
    }

    // Validate status
    const validStatus = status === "published" ? "published" : "draft";

    const now = new Date().toISOString();
    const id = uuidv4();

    const newPost: Post = {
      id,
      title: title.trim(),
      slug,
      content: content?.trim() || null,
      excerpt: excerpt?.trim() || null,
      featured_image: featured_image || null,
      category_id: category_id || null,
      author_name: author_name?.trim() || null,
      read_time: read_time ? parseInt(read_time, 10) : null,
      meta_description: meta_description?.trim() || null,
      status: validStatus,
      views: 0,
      publication_date: publication_date || null,
      created_at: now,
      updated_at: now,
      deleted_at: null,
    };

    createPostInDb(newPost);

    // Get the post with category info
    const posts = getAllPosts();
    const post = posts.find((p) => p.id === id);

    return NextResponse.json(
      { post, message: "Post created successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating post:", error);
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}
