import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { createListing, listListings } from '@/lib/db';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const listings = await listListings({
    q: searchParams.get('q') ?? undefined,
    type: searchParams.get('type') ?? undefined,
    category: searchParams.get('category') ?? undefined,
    ownerId: searchParams.get('ownerId') ?? undefined,
  });
  return NextResponse.json({ listings });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const body = await req.json();
  const type = body.type === 'request' ? 'request' : body.type === 'offer' ? 'offer' : null;
  const title = String(body.title ?? '').trim();
  const description = String(body.description ?? '').trim();
  const category = String(body.category ?? 'Web Development').trim();
  if (!type) return NextResponse.json({ error: 'Type must be offer or request.' }, { status: 400 });
  if (!title || title.length > 100) return NextResponse.json({ error: 'Title required (max 100 chars).' }, { status: 400 });
  if (!description || description.length > 2000) return NextResponse.json({ error: 'Description required (max 2,000 chars).' }, { status: 400 });
  const listing = await createListing({ ownerId: session.user.id, ownerName: session.user.name || 'Student Member', type, title, description, category });
  return NextResponse.json({ listing }, { status: 201 });
}
