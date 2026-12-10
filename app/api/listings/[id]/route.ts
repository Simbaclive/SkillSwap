import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { deleteListing, getListingById, updateListing } from '@/lib/db';

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const listing = await getListingById(id);
  if (!listing) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  return NextResponse.json({ listing });
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const { id } = await context.params;
  const body = await req.json();
  const res = await updateListing(id, session.user.id, {
    title: body.title,
    description: body.description,
    category: body.category,
    isActive: typeof body.isActive === 'boolean' ? body.isActive : undefined,
  });
  if (res === null) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  if (res === 'forbidden') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  return NextResponse.json({ listing: res });
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const { id } = await context.params;
  const res = await deleteListing(id, session.user.id);
  if (res === 'not_found') return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  if (res === 'forbidden') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  return NextResponse.json({ ok: true });
}
