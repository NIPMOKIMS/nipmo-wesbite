import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import path from "node:path";
import fs from "node:fs";

// Database file path
const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "cms.db");

// Singleton database instance
let db: Database.Database | null = null;

/**
 * Get database instance (singleton pattern)
 */
export function getDb(): Database.Database {
  if (!db) {
    // Ensure data directory exists
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
  }
  return db;
}

/**
 * Initialize database - create tables and seed default data
 */
export function initializeDatabase(): void {
  const database = getDb();

  // Create users table
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT,
      email TEXT,
      role TEXT DEFAULT 'admin',
      created_at TEXT,
      updated_at TEXT
    )
  `);

  // Create resources table
  database.exec(`
    CREATE TABLE IF NOT EXISTS resources (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL CHECK(type IN ('guidelines', 'practice-notes', 'interpretation-notes', 'newsletters', 'announcements', 'legislation')),
      name TEXT NOT NULL,
      description TEXT,
      file_path TEXT,
      file_name TEXT,
      file_size INTEGER,
      publication_date TEXT,
      status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'published')),
      created_at TEXT,
      updated_at TEXT,
      deleted_at TEXT
    )
  `);

  // Create categories table
  database.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      created_at TEXT,
      updated_at TEXT
    )
  `);

  // Create posts table
  database.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      content TEXT,
      excerpt TEXT,
      featured_image TEXT,
      category_id TEXT,
      author_name TEXT,
      read_time INTEGER,
      meta_description TEXT,
      status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'published')),
      views INTEGER DEFAULT 0,
      publication_date TEXT,
      created_at TEXT,
      updated_at TEXT,
      deleted_at TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    )
  `);

  // Create sessions table
  database.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token TEXT UNIQUE NOT NULL,
      expires_at TEXT,
      created_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create indexes for better query performance
  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_resources_type ON resources(type);
    CREATE INDEX IF NOT EXISTS idx_resources_status ON resources(status);
    CREATE INDEX IF NOT EXISTS idx_resources_deleted_at ON resources(deleted_at);
    CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug);
    CREATE INDEX IF NOT EXISTS idx_posts_category_id ON posts(category_id);
    CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
    CREATE INDEX IF NOT EXISTS idx_posts_deleted_at ON posts(deleted_at);
    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
    CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
  `);

  // Seed default data
  seedDefaultData(database);
}

/**
 * Seed default categories and admin user
 */
function seedDefaultData(database: Database.Database): void {
  const now = new Date().toISOString();

  // Check if admin user exists
  const existingAdmin = database
    .prepare("SELECT id FROM users WHERE username = ?")
    .get("admin");

  if (!existingAdmin) {
    // Hash the default admin password
    const passwordHash = bcrypt.hashSync("NipmoAdmin2024!", 10);

    database
      .prepare(
        `
      INSERT INTO users (id, username, password_hash, name, email, role, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `
      )
      .run(
        uuidv4(),
        "admin",
        passwordHash,
        "NIPMO Administrator",
        null,
        "admin",
        now,
        now
      );
  }

  // Default categories
  const defaultCategories = [
    {
      name: "DSTI/NIPMO news",
      slug: "dsti-nipmo",
      description: "News and updates from DSTI and NIPMO",
    },
    {
      name: "OTT Publications & Articles",
      slug: "ott-publications",
      description: "Publications and articles from OTT",
    },
    {
      name: "In the media",
      slug: "in-the-media",
      description: "Media coverage and press mentions",
    },
  ];

  const insertCategory = database.prepare(`
    INSERT OR IGNORE INTO categories (id, name, slug, description, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (const category of defaultCategories) {
    // Check if category with this slug exists
    const existing = database
      .prepare("SELECT id FROM categories WHERE slug = ?")
      .get(category.slug);

    if (!existing) {
      insertCategory.run(
        uuidv4(),
        category.name,
        category.slug,
        category.description,
        now,
        now
      );
    }
  }
}

// Type definitions for database entities
export interface User {
  id: string;
  username: string;
  password_hash: string;
  name: string | null;
  email: string | null;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface Resource {
  id: string;
  type:
    | "guidelines"
    | "practice-notes"
    | "interpretation-notes"
    | "newsletters"
    | "announcements"
    | "legislation";
  name: string;
  description: string | null;
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  publication_date: string | null;
  status: "draft" | "published";
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string | null;
  excerpt: string | null;
  featured_image: string | null;
  category_id: string | null;
  author_name: string | null;
  read_time: number | null;
  meta_description: string | null;
  status: "draft" | "published";
  views: number;
  publication_date: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Session {
  id: string;
  user_id: string;
  token: string;
  expires_at: string;
  created_at: string;
}

// Resource types enum for type safety
export const RESOURCE_TYPES = [
  "guidelines",
  "practice-notes",
  "interpretation-notes",
  "newsletters",
  "announcements",
  "legislation",
] as const;

export type ResourceType = (typeof RESOURCE_TYPES)[number];
