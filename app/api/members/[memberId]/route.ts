import { NextResponse } from 'next/server';
import { findMemberById, listListings } from '@/lib/db';

export async function GET(_req: Request, context: { params: Promise<{ memberId: string }> }) {
  const { memberId } = await context.params;
  const member = await findMemberById(memberId);
  if (!member) return NextResponse.json({ error: 'Member not found.' }, { status: 404 });
  return NextResponse.json({ member, listings: await listListings({ ownerId: memberId }) });
}
