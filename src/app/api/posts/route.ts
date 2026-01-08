import { NextRequest, NextResponse } from "next/server";
import { getDb, initializeDatabase, type Post } from "@/lib/db";

/**
 * GET /api/posts
 * List published posts for frontend (public API, no auth required)
 */
export async function GET(request: NextRequest) {
  try {
    // Initialize database if needed
    initializeDatabase();

    const db = getDb();
    const { searchParams } = new URL(request.url);

    // Get filter parameters
    const categorySlug = searchParams.get("category");
    const searchQuery = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const offset = (page - 1) * limit;

    // Build query - only published, non-deleted posts
    let query = `
      SELECT
        p.id,
        p.title,
        p.slug,
        p.excerpt,
        p.featured_image,
        p.author_name,
        p.read_time,
        p.meta_description,
        p.views,
        p.publication_date,
        p.created_at,
        c.id as category_id,
        c.name as category_name,
        c.slug as category_slug
      FROM posts p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.status = 'published' AND p.deleted_at IS NULL
    `;
    const params: (string | number)[] = [];

    // Filter by category slug if provided
    if (categorySlug) {
      query += " AND c.slug = ?";
      params.push(categorySlug);
    }

    // Filter by search query if provided
    if (searchQuery) {
      query += " AND (p.title LIKE ? OR p.excerpt LIKE ? OR p.author_name LIKE ?)";
      const searchPattern = `%${searchQuery}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    // Get total count for pagination
    const countQuery = query.replace(
      /SELECT[\s\S]*?FROM posts p/,
      "SELECT COUNT(*) as count FROM posts p"
    );
    const countResult = db.prepare(countQuery).get(...params) as {
      count: number;
    };
    const total = countResult.count;

    // Add ordering (by publication_date, then by created_at) and pagination
    query += " ORDER BY COALESCE(p.publication_date, p.created_at) DESC LIMIT ? OFFSET ?";
    params.push(limit, offset);

    const posts = db.prepare(query).all(...params) as {
      id: string;
      title: string;
      slug: string;
      excerpt: string | null;
      featured_image: string | null;
      author_name: string | null;
      read_time: number | null;
      meta_description: string | null;
      views: number;
      publication_date: string | null;
      created_at: string;
      category_id: string | null;
      category_name: string | null;
      category_slug: string | null;
    }[];

    // Transform posts for frontend
    const transformedPosts = posts.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      featuredImage: post.featured_image,
      authorName: post.author_name,
      readTime: post.read_time,
      metaDescription: post.meta_description,
      views: post.views,
      publicationDate: post.publication_date,
      createdAt: post.created_at,
      category: post.category_id
        ? {
            id: post.category_id,
            name: post.category_name,
            slug: post.category_slug,
          }
        : null,
    }));

    return NextResponse.json({
      posts: transformedPosts,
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
