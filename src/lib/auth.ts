import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { getDb, type User } from "./db";

/**
 * User type returned to clients (without password hash)
 */
export interface SafeUser {
  id: string;
  username: string;
  email: string | null;
  role: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Authenticate a user with username and password
 * Returns user and session token if successful, null otherwise
 */
export async function authenticateUser(
  username: string,
  password: string
): Promise<{ user: User; token: string } | null> {
  const db = getDb();

  // Find user by username
  const user = db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username) as User | undefined;

  if (!user) {
    return null;
  }

  // Verify password
  const isValidPassword = bcrypt.compareSync(password, user.password_hash);
  if (!isValidPassword) {
    return null;
  }

  // Create session
  const sessionToken = uuidv4();
  const sessionId = uuidv4();
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours

  db.prepare(`
    INSERT INTO sessions (id, user_id, token, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(sessionId, user.id, sessionToken, expiresAt, now);

  return { user, token: sessionToken };
}

/**
 * Get user from session token
 * Returns user if session is valid and not expired, null otherwise
 */
export async function getSessionUser(token: string): Promise<SafeUser | null> {
  const db = getDb();

  // Find session and join with user
  const result = db
    .prepare(`
      SELECT
        u.id, u.username, u.email, u.role, u.name, u.created_at, u.updated_at,
        s.expires_at
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE s.token = ?
    `)
    .get(token) as
      | {
          id: string;
          username: string;
          email: string | null;
          role: string;
          name: string | null;
          created_at: string;
          updated_at: string;
          expires_at: string;
        }
      | undefined;

  if (!result) {
    return null;
  }

  // Check if session is expired
  const expiresAt = new Date(result.expires_at);
  if (expiresAt < new Date()) {
    // Clean up expired session
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }

  return {
    id: result.id,
    username: result.username,
    email: result.email,
    role: result.role,
    name: result.name,
    createdAt: result.created_at,
    updatedAt: result.updated_at,
  };
}

/**
 * Delete a session by token
 */
export async function deleteSession(token: string): Promise<void> {
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

/**
 * Clean up expired sessions (can be called periodically)
 */
export async function cleanupExpiredSessions(): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(now);
}
