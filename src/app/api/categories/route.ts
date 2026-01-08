import { NextResponse } from "next/server";
import { getDb, initializeDatabase, type Category } from "@/lib/db";

/**
 * GET /api/categories
 * List all categories for frontend (public API, no auth required)
 */
export async function GET() {
  try {
    // Initialize database if needed
    initializeDatabase();

    const db = getDb();

    // Get all categories with published post count
    const categories = db
      .prepare(
        `
      SELECT
        c.id,
        c.name,
        c.slug,
        c.description,
        COUNT(p.id) as post_count
      FROM categories c
      LEFT JOIN posts p ON c.id = p.category_id
        AND p.status = 'published'
        AND p.deleted_at IS NULL
      GROUP BY c.id
      ORDER BY c.name ASC
    `
      )
      .all() as {
      id: string;
      name: string;
      slug: string;
      description: string | null;
      post_count: number;
    }[];

    // Transform for frontend
    const transformedCategories = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      postCount: cat.post_count,
    }));

    return NextResponse.json({ categories: transformedCategories });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
