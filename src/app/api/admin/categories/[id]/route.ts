import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  type Category,
  getCategoryById,
  getAllCategorySlugs,
  getCategoryPostCount,
  updateCategory,
  deleteCategory,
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

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/categories/[id]
 * Get a single category by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const category = getCategoryById(id);

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    const categoryWithCount = {
      ...category,
      post_count: getCategoryPostCount(id),
    };

    return NextResponse.json({ category: categoryWithCount });
  } catch (error) {
    console.error("Error fetching category:", error);
    return NextResponse.json(
      { error: "Failed to fetch category" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/categories/[id]
 * Update a category
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if category exists
    const existingCategory = getCategoryById(id);

    if (!existingCategory) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { name, slug: providedSlug, description } = body;

    // Validate name if provided
    if (
      name !== undefined &&
      (typeof name !== "string" || name.trim() === "")
    ) {
      return NextResponse.json(
        { error: "Name cannot be empty" },
        { status: 400 }
      );
    }

    // Handle slug update
    let slug = existingCategory.slug;
    if (providedSlug !== undefined) {
      slug = providedSlug.trim() || generateSlug(name || existingCategory.name);

      // Ensure slug is unique (excluding current category)
      const existingSlugs = getAllCategorySlugs().filter(
        (s) => s !== existingCategory.slug
      );

      let uniqueSlug = slug;
      let counter = 1;
      while (existingSlugs.includes(uniqueSlug)) {
        uniqueSlug = `${slug}-${counter}`;
        counter++;
      }
      slug = uniqueSlug;
    } else if (name !== undefined && name !== existingCategory.name) {
      // Auto-update slug if name changed and no slug provided
      slug = generateSlug(name);

      const existingSlugs = getAllCategorySlugs().filter(
        (s) => s !== existingCategory.slug
      );

      let uniqueSlug = slug;
      let counter = 1;
      while (existingSlugs.includes(uniqueSlug)) {
        uniqueSlug = `${slug}-${counter}`;
        counter++;
      }
      slug = uniqueSlug;
    }

    // Build updates object
    const updates: Partial<Category> = {
      name: name !== undefined ? name.trim() : existingCategory.name,
      slug,
      description:
        description !== undefined
          ? description?.trim() || null
          : existingCategory.description,
    };

    updateCategory(id, updates);

    // Fetch updated category
    const updatedCategory = getCategoryById(id);
    const categoryWithCount = {
      ...updatedCategory,
      post_count: getCategoryPostCount(id),
    };

    return NextResponse.json({
      category: categoryWithCount,
      message: "Category updated successfully",
    });
  } catch (error) {
    console.error("Error updating category:", error);
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/categories/[id]
 * Delete a category (only if no posts use it)
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if category exists
    const existingCategory = getCategoryById(id);

    if (!existingCategory) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    // Check if any posts are using this category
    const postCount = getCategoryPostCount(id);

    if (postCount > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete category "${existingCategory.name}" because it has ${postCount} post(s) associated with it. Please reassign or delete these posts first.`,
        },
        { status: 400 }
      );
    }

    // Delete the category
    deleteCategory(id);

    return NextResponse.json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting category:", error);
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
