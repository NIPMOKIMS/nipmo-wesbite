import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";
import path from "node:path";
import fs from "node:fs";
import { getSessionUser } from "@/lib/auth";

// Maximum file size: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Allowed image extensions
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

// Allowed MIME types
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];

// Uploads directory path
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads", "posts");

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
 * Ensure the uploads directory exists
 */
function ensureUploadsDir(): void {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

/**
 * Get file extension from filename
 */
function getFileExtension(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  return ext;
}

/**
 * Validate file is an allowed image type
 */
function isAllowedImageType(filename: string, mimeType: string): boolean {
  const ext = getFileExtension(filename);
  return (
    ALLOWED_EXTENSIONS.includes(ext) && ALLOWED_MIME_TYPES.includes(mimeType)
  );
}

/**
 * Generate a unique filename
 */
function generateUniqueFilename(originalFilename: string): string {
  const ext = getFileExtension(originalFilename);
  const uniqueId = uuidv4();
  const timestamp = Date.now();
  // Sanitize the original filename (remove extension and special chars)
  const baseName = path
    .basename(originalFilename, ext)
    .replace(/[^a-zA-Z0-9-_]/g, "_")
    .substring(0, 50);
  return `${baseName}_${timestamp}_${uniqueId}${ext}`;
}

/**
 * POST /api/admin/posts/upload
 * Handle image upload for posts (featured images and content images)
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse the form data
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    const mimeType = file.type || "";
    if (!isAllowedImageType(file.name, mimeType)) {
      return NextResponse.json(
        {
          error: `Invalid file type. Allowed types: ${ALLOWED_EXTENSIONS.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: `File size exceeds the maximum limit of ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
        },
        { status: 400 }
      );
    }

    // Ensure uploads directory exists
    ensureUploadsDir();

    // Generate unique filename
    const originalFilename = file.name;
    const uniqueFilename = generateUniqueFilename(originalFilename);
    const filePath = path.join(UPLOADS_DIR, uniqueFilename);

    // Convert file to buffer and save
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(filePath, buffer);

    // Generate the public URL path
    const publicPath = `/uploads/posts/${uniqueFilename}`;

    // Get file metadata
    const stats = fs.statSync(filePath);
    const fileExtension = getFileExtension(originalFilename);

    return NextResponse.json({
      success: true,
      file: {
        path: publicPath,
        filename: uniqueFilename,
        originalFilename: originalFilename,
        size: stats.size,
        extension: fileExtension,
        mimeType: mimeType,
        uploadedAt: new Date().toISOString(),
      },
      message: "Image uploaded successfully",
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/posts/upload
 * Delete an uploaded image
 */
export async function DELETE(request: NextRequest) {
  try {
    // Check authentication
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { filePath } = body;

    if (!filePath || typeof filePath !== "string") {
      return NextResponse.json(
        { error: "File path is required" },
        { status: 400 }
      );
    }

    // Security check: ensure the file is within the uploads directory
    const filename = path.basename(filePath);
    const fullPath = path.join(UPLOADS_DIR, filename);

    // Verify the resolved path is still within uploads directory
    const resolvedPath = path.resolve(fullPath);
    const resolvedUploadsDir = path.resolve(UPLOADS_DIR);

    if (!resolvedPath.startsWith(resolvedUploadsDir)) {
      return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
    }

    // Check if file exists
    if (!fs.existsSync(fullPath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    // Delete the file
    fs.unlinkSync(fullPath);

    return NextResponse.json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting image:", error);
    return NextResponse.json(
      { error: "Failed to delete image" },
      { status: 500 }
    );
  }
}
