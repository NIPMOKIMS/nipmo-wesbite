import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";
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

/**
 * GET /api/admin/resources
 * List all resources with optional filters (type, status, search)
 */
export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const db = getDb();
    const { searchParams } = new URL(request.url);

    // Get filter parameters
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const offset = (page - 1) * limit;

    // Build query with filters
    let query = "SELECT * FROM resources WHERE deleted_at IS NULL";
    const params: (string | number)[] = [];

    if (type && RESOURCE_TYPES.includes(type as ResourceType)) {
      query += " AND type = ?";
      params.push(type);
    }

    if (status && (status === "draft" || status === "published")) {
      query += " AND status = ?";
      params.push(status);
    }

    if (search) {
      query += " AND (name LIKE ? OR description LIKE ?)";
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    // Get total count for pagination
    const countQuery = query.replace("SELECT *", "SELECT COUNT(*) as count");
    const countResult = db.prepare(countQuery).get(...params) as { count: number };
    const total = countResult.count;

    // Add ordering and pagination
    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
    params.push(limit, offset);

    const resources = db.prepare(query).all(...params) as Resource[];

    return NextResponse.json({
      resources,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching resources:", error);
    return NextResponse.json(
      { error: "Failed to fetch resources" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/resources
 * Create a new resource
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, description, type, publication_date, status, file_path, file_name, file_size } = body;

    // Validate required fields
    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    if (!type || !RESOURCE_TYPES.includes(type as ResourceType)) {
      return NextResponse.json(
        { error: `Invalid type. Must be one of: ${RESOURCE_TYPES.join(", ")}` },
        { status: 400 }
      );
    }

    // Validate status if provided
    const validStatus = status === "published" ? "published" : "draft";

    const db = getDb();
    const now = new Date().toISOString();
    const id = uuidv4();

    const insertStmt = db.prepare(`
      INSERT INTO resources (
        id, type, name, description, file_path, file_name, file_size,
        publication_date, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertStmt.run(
      id,
      type,
      name.trim(),
      description?.trim() || null,
      file_path || null,
      file_name || null,
      file_size || null,
      publication_date || null,
      validStatus,
      now,
      now
    );

    // Fetch the created resource
    const resource = db.prepare("SELECT * FROM resources WHERE id = ?").get(id) as Resource;

    return NextResponse.json(
      { resource, message: "Resource created successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating resource:", error);
    return NextResponse.json(
      { error: "Failed to create resource" },
      { status: 500 }
    );
  }
}
