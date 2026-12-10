import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { createSwapRequest, listSwapsForMember } from '@/lib/db';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  return NextResponse.json({ swaps: await listSwapsForMember(session.user.id) });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const body = await req.json();
  const res = await createSwapRequest({
    senderId: session.user.id,
    senderName: session.user.name || 'Student Member',
    targetListingId: String(body.targetListingId ?? ''),
    offeredListingId: String(body.offeredListingId ?? ''),
    message: String(body.message ?? ''),
  });
  if ('error' in res) return NextResponse.json({ error: res.error }, { status: 400 });
  return NextResponse.json({ swap: res }, { status: 201 });
}
