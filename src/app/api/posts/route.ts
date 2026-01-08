import { NextRequest, NextResponse } from "next/server";
import { initializeDatabase, getAllPosts } from "@/lib/db";

/**
 * GET /api/posts
 * List published posts for frontend (public API, no auth required)
 */
export async function GET(request: NextRequest) {
  try {
    // Initialize database if needed
    initializeDatabase();

    const { searchParams } = new URL(request.url);

    // Get filter parameters
    const categorySlug = searchParams.get("category");
    const searchQuery = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const offset = (page - 1) * limit;

    // Get only published posts
    const allPosts = getAllPosts({
      categorySlug: categorySlug || undefined,
      status: "published",
      search: searchQuery || undefined,
    });

    // Sort by publication_date descending, then by created_at
    allPosts.sort((a, b) => {
      const dateA = a.publication_date || a.created_at;
      const dateB = b.publication_date || b.created_at;
      return dateB.localeCompare(dateA);
    });

    const total = allPosts.length;

    // Apply pagination
    const posts = allPosts.slice(offset, offset + limit);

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
