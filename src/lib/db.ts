import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import path from "node:path";
import fs from "node:fs";

// Data directory path
const DATA_DIR = path.join(process.cwd(), "data");

// JSON file paths
const FILES = {
  users: path.join(DATA_DIR, "users.json"),
  resources: path.join(DATA_DIR, "resources.json"),
  categories: path.join(DATA_DIR, "categories.json"),
  posts: path.join(DATA_DIR, "posts.json"),
  sessions: path.join(DATA_DIR, "sessions.json"),
};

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

// Data store types
interface DataStore {
  users: User[];
  resources: Resource[];
  categories: Category[];
  posts: Post[];
  sessions: Session[];
}

/**
 * Ensure data directory exists
 */
function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

/**
 * Read and parse JSON file
 */
export function readJsonFile<T>(filename: keyof typeof FILES): T[] {
  ensureDataDir();
  const filePath = FILES[filename];

  if (!fs.existsSync(filePath)) {
    return [];
  }

  try {
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content) as T[];
  } catch (error) {
    console.error(`Error reading ${filename}:`, error);
    return [];
  }
}

/**
 * Write data to JSON file with atomic write
 */
export function writeJsonFile<T>(filename: keyof typeof FILES, data: T[]): void {
  ensureDataDir();
  const filePath = FILES[filename];
  const tempPath = `${filePath}.tmp`;

  try {
    // Write to temp file first for atomic operation
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf-8");
    // Rename temp file to actual file (atomic on most systems)
    fs.renameSync(tempPath, filePath);
  } catch (error) {
    // Clean up temp file if it exists
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    throw error;
  }
}

/**
 * Initialize database - create initial JSON files with default data if they don't exist
 */
export function initializeDatabase(): void {
  ensureDataDir();

  // Initialize each file if it doesn't exist
  const filesToInit: (keyof typeof FILES)[] = ["users", "resources", "categories", "posts", "sessions"];

  for (const file of filesToInit) {
    if (!fs.existsSync(FILES[file])) {
      writeJsonFile(file, []);
    }
  }

  // Seed default data
  seedDefaultData();
}

/**
 * Seed default categories and admin user
 */
function seedDefaultData(): void {
  const now = new Date().toISOString();

  // Check if admin user exists
  const users = readJsonFile<User>("users");
  const existingAdmin = users.find((u) => u.username === "admin");

  if (!existingAdmin) {
    // Hash the default admin password
    const passwordHash = bcrypt.hashSync("NipmoAdmin2024!", 10);

    const adminUser: User = {
      id: uuidv4(),
      username: "admin",
      password_hash: passwordHash,
      name: "NIPMO Administrator",
      email: null,
      role: "admin",
      created_at: now,
      updated_at: now,
    };

    users.push(adminUser);
    writeJsonFile("users", users);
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

  const categories = readJsonFile<Category>("categories");

  for (const category of defaultCategories) {
    const existing = categories.find((c) => c.slug === category.slug);

    if (!existing) {
      const newCategory: Category = {
        id: uuidv4(),
        name: category.name,
        slug: category.slug,
        description: category.description,
        created_at: now,
        updated_at: now,
      };
      categories.push(newCategory);
    }
  }

  writeJsonFile("categories", categories);
}

// ============================================================================
// USERS CRUD Operations
// ============================================================================

export function getUserByUsername(username: string): User | undefined {
  const users = readJsonFile<User>("users");
  return users.find((u) => u.username === username);
}

export function getUserById(id: string): User | undefined {
  const users = readJsonFile<User>("users");
  return users.find((u) => u.id === id);
}

export function updateUser(id: string, updates: Partial<User>): User | undefined {
  const users = readJsonFile<User>("users");
  const index = users.findIndex((u) => u.id === id);

  if (index === -1) return undefined;

  users[index] = { ...users[index], ...updates, updated_at: new Date().toISOString() };
  writeJsonFile("users", users);
  return users[index];
}

// ============================================================================
// SESSIONS CRUD Operations
// ============================================================================

export function createSession(session: Session): Session {
  const sessions = readJsonFile<Session>("sessions");
  sessions.push(session);
  writeJsonFile("sessions", sessions);
  return session;
}

export function getSessionByToken(token: string): (Session & { user?: User }) | undefined {
  const sessions = readJsonFile<Session>("sessions");
  const session = sessions.find((s) => s.token === token);

  if (!session) return undefined;

  const users = readJsonFile<User>("users");
  const user = users.find((u) => u.id === session.user_id);

  return { ...session, user };
}

export function deleteSessionByToken(token: string): void {
  const sessions = readJsonFile<Session>("sessions");
  const filtered = sessions.filter((s) => s.token !== token);
  writeJsonFile("sessions", filtered);
}

export function cleanupExpiredSessionsFromDb(): void {
  const sessions = readJsonFile<Session>("sessions");
  const now = new Date().toISOString();
  const filtered = sessions.filter((s) => s.expires_at >= now);
  writeJsonFile("sessions", filtered);
}

// ============================================================================
// RESOURCES CRUD Operations
// ============================================================================

export function getAllResources(options?: {
  type?: ResourceType;
  status?: "draft" | "published";
  search?: string;
  includeDeleted?: boolean;
}): Resource[] {
  let resources = readJsonFile<Resource>("resources");

  // Filter out deleted unless specifically requested
  if (!options?.includeDeleted) {
    resources = resources.filter((r) => r.deleted_at === null);
  }

  if (options?.type) {
    resources = resources.filter((r) => r.type === options.type);
  }

  if (options?.status) {
    resources = resources.filter((r) => r.status === options.status);
  }

  if (options?.search) {
    const searchLower = options.search.toLowerCase();
    resources = resources.filter(
      (r) =>
        r.name.toLowerCase().includes(searchLower) ||
        (r.description && r.description.toLowerCase().includes(searchLower))
    );
  }

  return resources;
}

export function getResourceById(id: string): Resource | undefined {
  const resources = readJsonFile<Resource>("resources");
  return resources.find((r) => r.id === id && r.deleted_at === null);
}

export function createResource(resource: Resource): Resource {
  const resources = readJsonFile<Resource>("resources");
  resources.push(resource);
  writeJsonFile("resources", resources);
  return resource;
}

export function updateResource(id: string, updates: Partial<Resource>): Resource | undefined {
  const resources = readJsonFile<Resource>("resources");
  const index = resources.findIndex((r) => r.id === id);

  if (index === -1) return undefined;

  resources[index] = { ...resources[index], ...updates, updated_at: new Date().toISOString() };
  writeJsonFile("resources", resources);
  return resources[index];
}

export function softDeleteResource(id: string): boolean {
  const resources = readJsonFile<Resource>("resources");
  const index = resources.findIndex((r) => r.id === id && r.deleted_at === null);

  if (index === -1) return false;

  const now = new Date().toISOString();
  resources[index].deleted_at = now;
  resources[index].updated_at = now;
  writeJsonFile("resources", resources);
  return true;
}

// ============================================================================
// CATEGORIES CRUD Operations
// ============================================================================

export function getAllCategories(): Category[] {
  return readJsonFile<Category>("categories");
}

export function getCategoryById(id: string): Category | undefined {
  const categories = readJsonFile<Category>("categories");
  return categories.find((c) => c.id === id);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  const categories = readJsonFile<Category>("categories");
  return categories.find((c) => c.slug === slug);
}

export function createCategory(category: Category): Category {
  const categories = readJsonFile<Category>("categories");
  categories.push(category);
  writeJsonFile("categories", categories);
  return category;
}

export function updateCategory(id: string, updates: Partial<Category>): Category | undefined {
  const categories = readJsonFile<Category>("categories");
  const index = categories.findIndex((c) => c.id === id);

  if (index === -1) return undefined;

  categories[index] = { ...categories[index], ...updates, updated_at: new Date().toISOString() };
  writeJsonFile("categories", categories);
  return categories[index];
}

export function deleteCategory(id: string): boolean {
  const categories = readJsonFile<Category>("categories");
  const index = categories.findIndex((c) => c.id === id);

  if (index === -1) return false;

  categories.splice(index, 1);
  writeJsonFile("categories", categories);
  return true;
}

export function getCategoryPostCount(categoryId: string): number {
  const posts = readJsonFile<Post>("posts");
  return posts.filter((p) => p.category_id === categoryId && p.deleted_at === null).length;
}

// ============================================================================
// POSTS CRUD Operations
// ============================================================================

export function getAllPosts(options?: {
  categoryId?: string;
  categorySlug?: string;
  status?: "draft" | "published";
  search?: string;
  includeDeleted?: boolean;
}): (Post & { category_name: string | null; category_slug: string | null })[] {
  let posts = readJsonFile<Post>("posts");
  const categories = readJsonFile<Category>("categories");

  // Filter out deleted unless specifically requested
  if (!options?.includeDeleted) {
    posts = posts.filter((p) => p.deleted_at === null);
  }

  if (options?.categoryId) {
    posts = posts.filter((p) => p.category_id === options.categoryId);
  }

  if (options?.categorySlug) {
    const category = categories.find((c) => c.slug === options.categorySlug);
    if (category) {
      posts = posts.filter((p) => p.category_id === category.id);
    } else {
      return [];
    }
  }

  if (options?.status) {
    posts = posts.filter((p) => p.status === options.status);
  }

  if (options?.search) {
    const searchLower = options.search.toLowerCase();
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(searchLower) ||
        (p.content && p.content.toLowerCase().includes(searchLower)) ||
        (p.excerpt && p.excerpt.toLowerCase().includes(searchLower)) ||
        (p.author_name && p.author_name.toLowerCase().includes(searchLower))
    );
  }

  // Add category info
  return posts.map((post) => {
    const category = categories.find((c) => c.id === post.category_id);
    return {
      ...post,
      category_name: category?.name || null,
      category_slug: category?.slug || null,
    };
  });
}

export function getPostById(id: string): (Post & { category_name: string | null; category_slug: string | null }) | undefined {
  const posts = readJsonFile<Post>("posts");
  const categories = readJsonFile<Category>("categories");
  const post = posts.find((p) => p.id === id && p.deleted_at === null);

  if (!post) return undefined;

  const category = categories.find((c) => c.id === post.category_id);
  return {
    ...post,
    category_name: category?.name || null,
    category_slug: category?.slug || null,
  };
}

export function getPostBySlug(slug: string): (Post & { category_name: string | null; category_slug: string | null }) | undefined {
  const posts = readJsonFile<Post>("posts");
  const categories = readJsonFile<Category>("categories");
  const post = posts.find((p) => p.slug === slug && p.deleted_at === null);

  if (!post) return undefined;

  const category = categories.find((c) => c.id === post.category_id);
  return {
    ...post,
    category_name: category?.name || null,
    category_slug: category?.slug || null,
  };
}

export function getAllPostSlugs(): string[] {
  const posts = readJsonFile<Post>("posts");
  return posts.filter((p) => p.deleted_at === null).map((p) => p.slug);
}

export function getAllCategorySlugs(): string[] {
  const categories = readJsonFile<Category>("categories");
  return categories.map((c) => c.slug);
}

export function createPost(post: Post): Post {
  const posts = readJsonFile<Post>("posts");
  posts.push(post);
  writeJsonFile("posts", posts);
  return post;
}

export function updatePost(id: string, updates: Partial<Post>): Post | undefined {
  const posts = readJsonFile<Post>("posts");
  const index = posts.findIndex((p) => p.id === id);

  if (index === -1) return undefined;

  posts[index] = { ...posts[index], ...updates, updated_at: new Date().toISOString() };
  writeJsonFile("posts", posts);
  return posts[index];
}

export function incrementPostViews(id: string): void {
  const posts = readJsonFile<Post>("posts");
  const index = posts.findIndex((p) => p.id === id);

  if (index !== -1) {
    posts[index].views = (posts[index].views || 0) + 1;
    writeJsonFile("posts", posts);
  }
}

export function softDeletePost(id: string): boolean {
  const posts = readJsonFile<Post>("posts");
  const index = posts.findIndex((p) => p.id === id && p.deleted_at === null);

  if (index === -1) return false;

  const now = new Date().toISOString();
  posts[index].deleted_at = now;
  posts[index].updated_at = now;
  writeJsonFile("posts", posts);
  return true;
}

export function getRelatedPosts(
  categoryId: string,
  excludePostId: string,
  limit: number = 3
): Post[] {
  const posts = readJsonFile<Post>("posts");
  return posts
    .filter(
      (p) =>
        p.category_id === categoryId &&
        p.id !== excludePostId &&
        p.status === "published" &&
        p.deleted_at === null
    )
    .sort((a, b) => {
      const dateA = a.publication_date || a.created_at;
      const dateB = b.publication_date || b.created_at;
      return dateB.localeCompare(dateA);
    })
    .slice(0, limit);
}
