import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'nipmo-cms-secret-key-2024';
const JWT_SECRET_KEY = new TextEncoder().encode(JWT_SECRET);

// Routes that don't require authentication
const PUBLIC_ROUTES = ['/admin/login'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only protect routes starting with /admin
  if (!pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  // Allow access to public routes
  if (PUBLIC_ROUTES.some(route => pathname === route || pathname.startsWith(route + '/'))) {
    return NextResponse.next();
  }

  // Get session cookie
  const sessionCookie = request.cookies.get('cms_session');
  const token = sessionCookie?.value;

  // If no token, redirect to login
  if (!token) {
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    // Verify the JWT token
    await jwtVerify(token, JWT_SECRET_KEY);

    // Token is valid, allow access
    return NextResponse.next();
  } catch (error) {
    // Token is invalid or expired, redirect to login
    console.error('Middleware: Invalid or expired token', error);

    const response = NextResponse.redirect(new URL('/admin/login', request.url));

    // Clear the invalid cookie
    response.cookies.delete('cms_session');

    return response;
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths starting with /admin
     * except for static files and API routes handled separately
     */
    '/admin/:path*',
  ],
};
