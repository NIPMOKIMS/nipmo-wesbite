import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// In production, this would be imported from your database utilities
// import { prisma } from '@/lib/prisma'
// import { verifySession } from '@/lib/auth'

interface ProfileUpdateRequest {
  name: string
  email: string
}

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get('session_token')

    if (!sessionToken) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // In production, verify the session and fetch user data
    // const session = await verifySession(sessionToken.value)
    // if (!session) {
    //   return NextResponse.json({ error: 'Invalid session' }, { status: 401 })
    // }
    //
    // const user = await prisma.user.findUnique({
    //   where: { id: session.userId },
    //   select: { id: true, name: true, email: true },
    // })

    // Mock user data for demo
    const mockUser = {
      id: 1,
      name: 'Admin User',
      email: 'admin@nipmo.gov.za',
    }

    return NextResponse.json({
      success: true,
      user: mockUser,
    })
  } catch (error) {
    console.error('Error fetching profile:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Check authentication
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get('session_token')

    if (!sessionToken) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // In production, verify the session token
    // const session = await verifySession(sessionToken.value)
    // if (!session) {
    //   return NextResponse.json({ error: 'Invalid session' }, { status: 401 })
    // }

    const body: ProfileUpdateRequest = await request.json()
    const { name, email } = body

    // Validate required fields
    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      )
    }

    // Validate name
    if (name.trim().length < 2) {
      return NextResponse.json(
        { error: 'Name must be at least 2 characters' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // In production, check if email is already taken by another user
    // const existingUser = await prisma.user.findFirst({
    //   where: {
    //     email: email,
    //     NOT: { id: session.userId },
    //   },
    // })
    //
    // if (existingUser) {
    //   return NextResponse.json(
    //     { error: 'Email is already in use' },
    //     { status: 400 }
    //   )
    // }

    // In production, update the user in the database
    // const updatedUser = await prisma.user.update({
    //   where: { id: session.userId },
    //   data: {
    //     name: name.trim(),
    //     email: email.toLowerCase().trim(),
    //     updatedAt: new Date(),
    //   },
    //   select: { id: true, name: true, email: true },
    // })

    // Mock updated user for demo
    const updatedUser = {
      id: 1,
      name: name.trim(),
      email: email.toLowerCase().trim(),
    }

    console.log(`Profile updated for user ${updatedUser.id} at ${new Date().toISOString()}`)

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser,
    })
  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}
