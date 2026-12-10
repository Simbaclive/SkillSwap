import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { findMemberById, listListings, listSwapsForMember } from '@/lib/db';
import DashboardClient from '@/components/DashboardClient';

export const metadata: Metadata = {
  title: 'Dashboard | Skill-Swap',
  description: 'Manage your Skill-Swap profile, skill listings, and mentorship requests.',
};

export default async function DashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/login');
  }

  const { id } = await params;
  if (session.user.id !== id) {
    redirect(`/dashboard/${session.user.id}`);
  }

  const [member, listings, swaps] = await Promise.all([
    findMemberById(session.user.id),
    listListings({ ownerId: session.user.id, includeInactive: true }),
    listSwapsForMember(session.user.id),
  ]);

  if (!member) {
    redirect('/login');
  }

  return <DashboardClient member={member} initialListings={listings} initialSwaps={swaps} />;
}
