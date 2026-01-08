import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";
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

    const db = getDb();
    const { searchParams } = new URL(request.url);

    // Get filter parameters
    const categoryId = searchParams.get("category_id");
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const offset = (page - 1) * limit;

    // Build query with filters
    let query = `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM posts p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.deleted_at IS NULL
    `;
    const params: (string | number)[] = [];

    if (categoryId) {
      query += " AND p.category_id = ?";
      params.push(categoryId);
    }

    if (status && (status === "draft" || status === "published")) {
      query += " AND p.status = ?";
      params.push(status);
    }

    if (search) {
      query += " AND (p.title LIKE ? OR p.content LIKE ? OR p.excerpt LIKE ?)";
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    // Get total count for pagination
    const countQuery = query.replace(
      /SELECT p\.\*, c\.name as category_name, c\.slug as category_slug/,
      "SELECT COUNT(*) as count"
    );
    const countResult = db.prepare(countQuery).get(...params) as {
      count: number;
    };
    const total = countResult.count;

    // Add ordering and pagination
    query += " ORDER BY p.created_at DESC LIMIT ? OFFSET ?";
    params.push(limit, offset);

    const posts = db.prepare(query).all(...params) as (Post & {
      category_name: string | null;
      category_slug: string | null;
    })[];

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

    const db = getDb();

    // Generate or use provided slug
    let slug = providedSlug?.trim() || generateSlug(title);

    // Ensure slug is unique
    const existingSlugs = (
      db.prepare("SELECT slug FROM posts WHERE deleted_at IS NULL").all() as {
        slug: string;
      }[]
    ).map((p) => p.slug);

    let uniqueSlug = slug;
    let counter = 1;
    while (existingSlugs.includes(uniqueSlug)) {
      uniqueSlug = `${slug}-${counter}`;
      counter++;
    }
    slug = uniqueSlug;

    // Validate category_id if provided
    if (category_id) {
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

    // Validate status
    const validStatus = status === "published" ? "published" : "draft";

    const now = new Date().toISOString();
    const id = uuidv4();

    const insertStmt = db.prepare(`
      INSERT INTO posts (
        id, title, slug, content, excerpt, featured_image, category_id,
        author_name, read_time, meta_description, status, views,
        publication_date, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertStmt.run(
      id,
      title.trim(),
      slug,
      content?.trim() || null,
      excerpt?.trim() || null,
      featured_image || null,
      category_id || null,
      author_name?.trim() || null,
      read_time ? parseInt(read_time, 10) : null,
      meta_description?.trim() || null,
      validStatus,
      0, // views
      publication_date || null,
      now,
      now
    );

    // Fetch the created post with category info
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
