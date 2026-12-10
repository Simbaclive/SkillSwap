import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { respondToSwap } from '@/lib/db';

export async function POST(_req: Request, context: { params: Promise<{ swapId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const { swapId } = await context.params;
  const res = await respondToSwap(swapId, session.user.id, 'declined');
  if ('error' in res) return NextResponse.json({ error: res.error }, { status: res.status });
  return NextResponse.json({ swap: res });
}
