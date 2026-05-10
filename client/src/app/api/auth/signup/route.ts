import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email, password, username, otp } = await request.json();

    if (!email || !password || !username || !otp) {
      return NextResponse.json(
        { error: 'Email, password, username, and OTP are required' },
        { status: 400 }
      );
    }

    // Call your backend API here
    const backendUrl = process.env.BACKEND_API_URL || 'http://127.0.0.1:4001';
    const response = await fetch(`${backendUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, username, otp }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || 'Signup failed' },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
