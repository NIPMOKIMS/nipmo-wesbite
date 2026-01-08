import { NextRequest, NextResponse } from "next/server";
import {
  type Resource,
  RESOURCE_TYPES,
  type ResourceType,
  getAllResources,
} from "@/lib/db";

/**
 * GET /api/resources
 * List published resources for frontend (no auth required)
 * Only returns resources where status='published' and deleted_at IS NULL
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Get filter parameters
    const type = searchParams.get("type");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const offset = (page - 1) * limit;

    // Get only published resources
    const allResources = getAllResources({
      type:
        type && RESOURCE_TYPES.includes(type as ResourceType)
          ? (type as ResourceType)
          : undefined,
      status: "published",
    });

    // Sort by publication_date descending, then created_at
    allResources.sort((a, b) => {
      const dateA = a.publication_date || a.created_at;
      const dateB = b.publication_date || b.created_at;
      return dateB.localeCompare(dateA);
    });

    const total = allResources.length;

    // Apply pagination
    const resources = allResources.slice(offset, offset + limit);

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
