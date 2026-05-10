import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Call your backend API here
    const backendUrl = process.env.BACKEND_API_URL || 'http://127.0.0.1:4002';
    const response = await fetch(`${backendUrl}/api/images/${id}/retry`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || 'Retry failed' },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Retry error:', error);
    return NextResponse.json(
      { error: 'Retry failed' },
      { status: 500 }
    );
  }
}
