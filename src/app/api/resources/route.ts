import { NextRequest, NextResponse } from "next/server";
import { getDb, type Resource, RESOURCE_TYPES, type ResourceType } from "@/lib/db";

/**
 * GET /api/resources
 * List published resources for frontend (no auth required)
 * Only returns resources where status='published' and deleted_at IS NULL
 */
export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);

    // Get filter parameters
    const type = searchParams.get("type");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const offset = (page - 1) * limit;

    // Build query - only published resources that are not deleted
    let query = "SELECT * FROM resources WHERE status = 'published' AND deleted_at IS NULL";
    const params: (string | number)[] = [];

    // Filter by type if provided
    if (type && RESOURCE_TYPES.includes(type as ResourceType)) {
      query += " AND type = ?";
      params.push(type);
    }

    // Get total count for pagination
    const countQuery = query.replace("SELECT *", "SELECT COUNT(*) as count");
    const countResult = db.prepare(countQuery).get(...params) as { count: number };
    const total = countResult.count;

    // Add ordering by publication_date (newest first), then created_at
    query += " ORDER BY publication_date DESC, created_at DESC LIMIT ? OFFSET ?";
    params.push(limit, offset);

    const resources = db.prepare(query).all(...params) as Resource[];

    // Transform resources for public consumption (exclude internal fields if needed)
    const publicResources = resources.map((resource) => ({
      id: resource.id,
      type: resource.type,
      name: resource.name,
      description: resource.description,
      file_path: resource.file_path,
      file_name: resource.file_name,
      file_size: resource.file_size,
      publication_date: resource.publication_date,
    }));

    return NextResponse.json({
      resources: publicResources,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching public resources:", error);
    return NextResponse.json(
      { error: "Failed to fetch resources" },
      { status: 500 }
    );
  }
}
