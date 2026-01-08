import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, type Category } from "@/lib/db";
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
    const db = getDb();

    const category = db
      .prepare(
        `
      SELECT
        c.*,
        COUNT(p.id) as post_count
      FROM categories c
      LEFT JOIN posts p ON c.id = p.category_id AND p.deleted_at IS NULL
      WHERE c.id = ?
      GROUP BY c.id
    `
      )
      .get(id) as (Category & { post_count: number }) | undefined;

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ category });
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
    const db = getDb();

    // Check if category exists
    const existingCategory = db
      .prepare("SELECT * FROM categories WHERE id = ?")
      .get(id) as Category | undefined;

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
      const existingSlugs = (
        db.prepare("SELECT slug FROM categories WHERE id != ?").all(id) as {
          slug: string;
        }[]
      ).map((c) => c.slug);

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

      const existingSlugs = (
        db.prepare("SELECT slug FROM categories WHERE id != ?").all(id) as {
          slug: string;
        }[]
      ).map((c) => c.slug);

      let uniqueSlug = slug;
      let counter = 1;
      while (existingSlugs.includes(uniqueSlug)) {
        uniqueSlug = `${slug}-${counter}`;
        counter++;
      }
      slug = uniqueSlug;
    }

    const now = new Date().toISOString();

    const updateStmt = db.prepare(`
      UPDATE categories SET
        name = ?,
        slug = ?,
        description = ?,
        updated_at = ?
      WHERE id = ?
    `);

    updateStmt.run(
      name !== undefined ? name.trim() : existingCategory.name,
      slug,
      description !== undefined
        ? description?.trim() || null
        : existingCategory.description,
      now,
      id
    );

    // Fetch updated category
    const category = db
      .prepare(
        `
      SELECT
        c.*,
        COUNT(p.id) as post_count
      FROM categories c
      LEFT JOIN posts p ON c.id = p.category_id AND p.deleted_at IS NULL
      WHERE c.id = ?
      GROUP BY c.id
    `
      )
      .get(id) as Category & { post_count: number };

    return NextResponse.json({
      category,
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
    const db = getDb();

    // Check if category exists
    const existingCategory = db
      .prepare("SELECT id, name FROM categories WHERE id = ?")
      .get(id) as { id: string; name: string } | undefined;

    if (!existingCategory) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    // Check if any posts are using this category
    const postsUsingCategory = db
      .prepare(
        "SELECT COUNT(*) as count FROM posts WHERE category_id = ? AND deleted_at IS NULL"
      )
      .get(id) as { count: number };

    if (postsUsingCategory.count > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete category "${existingCategory.name}" because it has ${postsUsingCategory.count} post(s) associated with it. Please reassign or delete these posts first.`,
        },
        { status: 400 }
      );
    }

    // Delete the category
    db.prepare("DELETE FROM categories WHERE id = ?").run(id);

    return NextResponse.json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting category:", error);
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
