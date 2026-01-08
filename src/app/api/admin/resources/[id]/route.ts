import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  type Resource,
  RESOURCE_TYPES,
  type ResourceType,
  getResourceById,
  updateResource,
  softDeleteResource,
} from "@/lib/db";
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
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Resource ID is required" },
        { status: 400 }
      );
    }

    const resource = getResourceById(id);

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
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Resource ID is required" },
        { status: 400 }
      );
    }

    // Check if resource exists
    const existingResource = getResourceById(id);

    if (!existingResource) {
      return NextResponse.json(
        { error: "Resource not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const {
      name,
      description,
      type,
      publication_date,
      status,
      file_path,
      file_name,
      file_size,
    } = body;

    // Build update object
    const updates: Partial<Resource> = {};

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim() === "") {
        return NextResponse.json(
          { error: "Name cannot be empty" },
          { status: 400 }
        );
      }
      updates.name = name.trim();
    }

    if (description !== undefined) {
      updates.description = description?.trim() || null;
    }

    if (type !== undefined) {
      if (!RESOURCE_TYPES.includes(type as ResourceType)) {
        return NextResponse.json(
          {
            error: `Invalid type. Must be one of: ${RESOURCE_TYPES.join(", ")}`,
          },
          { status: 400 }
        );
      }
      updates.type = type;
    }

    if (publication_date !== undefined) {
      updates.publication_date = publication_date || null;
    }

    if (status !== undefined) {
      if (status !== "draft" && status !== "published") {
        return NextResponse.json(
          { error: "Status must be 'draft' or 'published'" },
          { status: 400 }
        );
      }
      updates.status = status;
    }

    if (file_path !== undefined) {
      updates.file_path = file_path || null;
    }

    if (file_name !== undefined) {
      updates.file_name = file_name || null;
    }

    if (file_size !== undefined) {
      updates.file_size = file_size || null;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No fields to update" },
        { status: 400 }
      );
    }

    const updatedResource = updateResource(id, updates);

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
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Resource ID is required" },
        { status: 400 }
      );
    }

    // Check if resource exists and is not already deleted
    const existingResource = getResourceById(id);

    if (!existingResource) {
      return NextResponse.json(
        { error: "Resource not found" },
        { status: 404 }
      );
    }

    // Soft delete by setting deleted_at timestamp
    softDeleteResource(id);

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
