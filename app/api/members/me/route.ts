import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { updateMemberProfile } from '@/lib/db';

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const body = await req.json();
  const member = await updateMemberProfile(session.user.id, { displayName: body.displayName, bio: body.bio });
  if (!member) return NextResponse.json({ error: 'Member not found.' }, { status: 404 });
  return NextResponse.json({ member });
}
