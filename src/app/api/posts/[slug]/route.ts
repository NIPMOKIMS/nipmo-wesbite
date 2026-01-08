import { NextRequest, NextResponse } from "next/server";
import {
  initializeDatabase,
  getPostBySlug,
  incrementPostViews,
  getRelatedPosts,
} from "@/lib/db";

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

    // Fetch the post - only if published and not deleted
    const post = getPostBySlug(slug);

    if (!post || post.status !== "published") {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Increment view count
    incrementPostViews(post.id);

    // Get related posts from the same category (excluding current post)
    let relatedPosts: {
      id: string;
      title: string;
      slug: string;
      excerpt: string | null;
      featuredImage: string | null;
      publicationDate: string | null;
      createdAt: string;
    }[] = [];

    if (post.category_id) {
      const related = getRelatedPosts(post.category_id, post.id, 3);
      relatedPosts = related.map((rp) => ({
        id: rp.id,
        title: rp.title,
        slug: rp.slug,
        excerpt: rp.excerpt,
        featuredImage: rp.featured_image,
        publicationDate: rp.publication_date,
        createdAt: rp.created_at,
      }));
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

    return NextResponse.json({
      post: transformedPost,
      relatedPosts,
    });
  } catch (error) {
    console.error("Error fetching post:", error);
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 }
    );
  }
}
