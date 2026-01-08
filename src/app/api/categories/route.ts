import { NextResponse } from "next/server";
import {
  initializeDatabase,
  getAllCategories,
  getAllPosts,
} from "@/lib/db";

/**
 * GET /api/categories
 * List all categories for frontend (public API, no auth required)
 */
export async function GET() {
  try {
    // Initialize database if needed
    initializeDatabase();

    // Get all categories
    const allCategories = getAllCategories();

    // Get all published posts to count by category
    const publishedPosts = getAllPosts({ status: "published" });

    // Transform for frontend with published post count
    const transformedCategories = allCategories
      .map((cat) => {
        const postCount = publishedPosts.filter(
          (p) => p.category_id === cat.id
        ).length;
        return {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          postCount,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json({ categories: transformedCategories });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
