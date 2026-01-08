import { NextRequest, NextResponse } from 'next/server';
import { deleteSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // Get session token from cookie
    const sessionCookie = request.cookies.get('cms_session');
    const token = sessionCookie?.value;

    // Delete session from database if token exists
    if (token) {
      await deleteSession(token);
    }

    // Create response
    const response = NextResponse.json({
      success: true,
      message: 'Logged out successfully',
    });

    // Clear the session cookie
    response.cookies.set('cms_session', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0, // Immediately expire the cookie
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Logout error:', error);

    // Even if there's an error, still clear the cookie
    const response = NextResponse.json(
      { error: 'An error occurred during logout' },
      { status: 500 }
    );

    response.cookies.set('cms_session', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });

    return response;
  }
}
