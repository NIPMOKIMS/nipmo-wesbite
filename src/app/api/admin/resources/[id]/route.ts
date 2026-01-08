import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, type Resource, RESOURCE_TYPES, type ResourceType } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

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
 * GET /api/admin/resources/[id]
 * Get a single resource by ID
 */
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Resource ID is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const resource = db.prepare(
      "SELECT * FROM resources WHERE id = ? AND deleted_at IS NULL"
    ).get(id) as Resource | undefined;

    if (!resource) {
      return NextResponse.json(
        { error: "Resource not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ resource });
  } catch (error) {
    console.error("Error fetching resource:", error);
    return NextResponse.json(
      { error: "Failed to fetch resource" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/resources/[id]
 * Update a resource
 */
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Resource ID is required" },
        { status: 400 }
      );
    }

    const db = getDb();

    // Check if resource exists
    const existingResource = db.prepare(
      "SELECT * FROM resources WHERE id = ? AND deleted_at IS NULL"
    ).get(id) as Resource | undefined;

    if (!existingResource) {
      return NextResponse.json(
        { error: "Resource not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { name, description, type, publication_date, status, file_path, file_name, file_size } = body;

    // Build update fields
    const updates: string[] = [];
    const updateParams: (string | number | null)[] = [];

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim() === "") {
        return NextResponse.json(
          { error: "Name cannot be empty" },
          { status: 400 }
        );
      }
      updates.push("name = ?");
      updateParams.push(name.trim());
    }

    if (description !== undefined) {
      updates.push("description = ?");
      updateParams.push(description?.trim() || null);
    }

    if (type !== undefined) {
      if (!RESOURCE_TYPES.includes(type as ResourceType)) {
        return NextResponse.json(
          { error: `Invalid type. Must be one of: ${RESOURCE_TYPES.join(", ")}` },
          { status: 400 }
        );
      }
      updates.push("type = ?");
      updateParams.push(type);
    }

    if (publication_date !== undefined) {
      updates.push("publication_date = ?");
      updateParams.push(publication_date || null);
    }

    if (status !== undefined) {
      if (status !== "draft" && status !== "published") {
        return NextResponse.json(
          { error: "Status must be 'draft' or 'published'" },
          { status: 400 }
        );
      }
      updates.push("status = ?");
      updateParams.push(status);
    }

    if (file_path !== undefined) {
      updates.push("file_path = ?");
      updateParams.push(file_path || null);
    }

    if (file_name !== undefined) {
      updates.push("file_name = ?");
      updateParams.push(file_name || null);
    }

    if (file_size !== undefined) {
      updates.push("file_size = ?");
      updateParams.push(file_size || null);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: "No fields to update" },
        { status: 400 }
      );
    }

    // Add updated_at
    updates.push("updated_at = ?");
    updateParams.push(new Date().toISOString());

    // Add id to params
    updateParams.push(id);

    const updateQuery = `UPDATE resources SET ${updates.join(", ")} WHERE id = ?`;
    db.prepare(updateQuery).run(...updateParams);

    // Fetch updated resource
    const updatedResource = db.prepare(
      "SELECT * FROM resources WHERE id = ?"
    ).get(id) as Resource;

    return NextResponse.json({
      resource: updatedResource,
      message: "Resource updated successfully",
    });
  } catch (error) {
    console.error("Error updating resource:", error);
    return NextResponse.json(
      { error: "Failed to update resource" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/resources/[id]
 * Soft delete a resource (set deleted_at timestamp)
 */
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Resource ID is required" },
        { status: 400 }
      );
    }

    const db = getDb();

    // Check if resource exists and is not already deleted
    const existingResource = db.prepare(
      "SELECT * FROM resources WHERE id = ? AND deleted_at IS NULL"
    ).get(id) as Resource | undefined;

    if (!existingResource) {
      return NextResponse.json(
        { error: "Resource not found" },
        { status: 404 }
      );
    }

    // Soft delete by setting deleted_at timestamp
    const now = new Date().toISOString();
    db.prepare(
      "UPDATE resources SET deleted_at = ?, updated_at = ? WHERE id = ?"
    ).run(now, now, id);

    return NextResponse.json({
      message: "Resource deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting resource:", error);
    return NextResponse.json(
      { error: "Failed to delete resource" },
      { status: 500 }
    );
  }
}
