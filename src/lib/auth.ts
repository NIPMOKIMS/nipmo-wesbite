import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import {
  type User,
  type Session,
  getUserByUsername,
  createSession,
  getSessionByToken,
  deleteSessionByToken,
  cleanupExpiredSessionsFromDb,
} from "./db";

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
  // Find user by username
  const user = getUserByUsername(username);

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

  const session: Session = {
    id: sessionId,
    user_id: user.id,
    token: sessionToken,
    expires_at: expiresAt,
    created_at: now,
  };

  createSession(session);

  return { user, token: sessionToken };
}

/**
 * Get user from session token
 * Returns user if session is valid and not expired, null otherwise
 */
export async function getSessionUser(token: string): Promise<SafeUser | null> {
  // Find session and join with user
  const result = getSessionByToken(token);

  if (!result || !result.user) {
    return null;
  }

  // Check if session is expired
  const expiresAt = new Date(result.expires_at);
  if (expiresAt < new Date()) {
    // Clean up expired session
    deleteSessionByToken(token);
    return null;
  }

  return {
    id: result.user.id,
    username: result.user.username,
    email: result.user.email,
    role: result.user.role,
    name: result.user.name,
    createdAt: result.user.created_at,
    updatedAt: result.user.updated_at,
  };
}

/**
 * Delete a session by token
 */
export async function deleteSession(token: string): Promise<void> {
  deleteSessionByToken(token);
}

/**
 * Clean up expired sessions (can be called periodically)
 */
export async function cleanupExpiredSessions(): Promise<void> {
  cleanupExpiredSessionsFromDb();
}
