import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";
import {
  type Category,
  getAllCategories,
  getAllCategorySlugs,
  getCategoryPostCount,
  createCategory as createCategoryInDb,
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
 * GET /api/admin/categories
 * List all categories
 */
export async function GET() {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all categories with post count
    const allCategories = getAllCategories();

    const categories = allCategories
      .map((cat) => ({
        ...cat,
        post_count: getCategoryPostCount(cat.id),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/categories
 * Create a new category
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, slug: providedSlug, description } = body;

    // Validate required fields
    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    // Generate or use provided slug
    let slug = providedSlug?.trim() || generateSlug(name);

    // Ensure slug is unique
    const existingSlugs = getAllCategorySlugs();
    let uniqueSlug = slug;
    let counter = 1;
    while (existingSlugs.includes(uniqueSlug)) {
      uniqueSlug = `${slug}-${counter}`;
      counter++;
    }
    slug = uniqueSlug;

    const now = new Date().toISOString();
    const id = uuidv4();

    const newCategory: Category = {
      id,
      name: name.trim(),
      slug,
      description: description?.trim() || null,
      created_at: now,
      updated_at: now,
    };

    const category = createCategoryInDb(newCategory);

    return NextResponse.json(
      { category, message: "Category created successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating category:", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}
