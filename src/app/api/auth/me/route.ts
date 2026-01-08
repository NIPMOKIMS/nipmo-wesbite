import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // Get session token from cookie
    const sessionCookie = request.cookies.get('cms_session');
    const token = sessionCookie?.value;

    // If no token, return null user
    if (!token) {
      return NextResponse.json({
        user: null,
        authenticated: false,
      });
    }

    // Get user from session
    const user = await getSessionUser(token);

    // If no user found (invalid/expired session), return null
    if (!user) {
      const response = NextResponse.json({
        user: null,
        authenticated: false,
      });

      // Clear invalid cookie
      response.cookies.set('cms_session', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 0,
        path: '/',
      });

      return response;
    }

    // Return user data
    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      authenticated: true,
    });
  } catch (error) {
    console.error('Get current user error:', error);
    return NextResponse.json(
      {
        error: 'An error occurred while fetching user data',
        user: null,
        authenticated: false,
      },
      { status: 500 }
    );
  }
}
