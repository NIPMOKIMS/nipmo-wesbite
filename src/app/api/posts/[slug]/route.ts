import { NextRequest, NextResponse } from "next/server";
import { getDb, initializeDatabase, type Post } from "@/lib/db";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

/**
 * GET /api/posts/[slug]
 * Get a single published post by slug (public API, no auth required)
 * Increments the view count
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    // Initialize database if needed
    initializeDatabase();

    const { slug } = await params;
    const db = getDb();

    // Fetch the post - only if published and not deleted
    const post = db
      .prepare(
        `
      SELECT
        p.*,
        c.id as category_id,
        c.name as category_name,
        c.slug as category_slug
      FROM posts p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.slug = ? AND p.status = 'published' AND p.deleted_at IS NULL
    `
      )
      .get(slug) as
      | (Post & {
          category_id: string | null;
          category_name: string | null;
          category_slug: string | null;
        })
      | undefined;

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Increment view count
    db.prepare("UPDATE posts SET views = views + 1 WHERE id = ?").run(post.id);

    // Get related posts from the same category (excluding current post)
    let relatedPosts: {
      id: string;
      title: string;
      slug: string;
      excerpt: string | null;
      featured_image: string | null;
      publication_date: string | null;
      created_at: string;
    }[] = [];

    if (post.category_id) {
      relatedPosts = db
        .prepare(
          `
        SELECT
          id, title, slug, excerpt, featured_image, publication_date, created_at
        FROM posts
        WHERE category_id = ?
          AND id != ?
          AND status = 'published'
          AND deleted_at IS NULL
        ORDER BY COALESCE(publication_date, created_at) DESC
        LIMIT 3
      `
        )
        .all(post.category_id, post.id) as typeof relatedPosts;
    }

    // Transform the post for frontend
    const transformedPost = {
      id: post.id,
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt,
      featuredImage: post.featured_image,
      authorName: post.author_name,
      readTime: post.read_time,
      metaDescription: post.meta_description,
      views: post.views + 1, // Include the just-incremented view count
      publicationDate: post.publication_date,
      createdAt: post.created_at,
      updatedAt: post.updated_at,
      category: post.category_id
        ? {
            id: post.category_id,
            name: post.category_name,
            slug: post.category_slug,
          }
        : null,
    };

    // Transform related posts for frontend
    const transformedRelatedPosts = relatedPosts.map((rp) => ({
      id: rp.id,
      title: rp.title,
      slug: rp.slug,
      excerpt: rp.excerpt,
      featuredImage: rp.featured_image,
      publicationDate: rp.publication_date,
      createdAt: rp.created_at,
    }));

    return NextResponse.json({
      post: transformedPost,
      relatedPosts: transformedRelatedPosts,
    });
  } catch (error) {
    console.error("Error fetching post:", error);
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 }
    );
  }
}
