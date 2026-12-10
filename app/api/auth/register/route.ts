import { NextResponse } from 'next/server';
import { createMember, findMemberByEmail } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const displayName = String(body.displayName ?? '').trim();
    const bio = String(body.bio ?? '').trim();
    if (!email || !email.includes('@')) return NextResponse.json({ error: 'Valid email required.' }, { status: 400 });
    if (password.length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
    if (!displayName || displayName.length > 80) return NextResponse.json({ error: 'Display name required (max 80 chars).' }, { status: 400 });
    if (await findMemberByEmail(email)) return NextResponse.json({ error: 'Email already registered.' }, { status: 409 });
    const member = await createMember({ email, password, displayName, bio });
    return NextResponse.json({ member }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to register account.' }, { status: 500 });
  }
}
