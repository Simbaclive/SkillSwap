import type { Metadata } from 'next';
import { auth } from '@/auth';
import { listListings } from '@/lib/db';
import TopicsClient from '@/components/TopicsClient';

export const metadata: Metadata = {
  title: 'Browse Topics | Skill-Swap',
  description: 'Explore peer skill offers and tutoring requests from university students.',
};

export default async function TopicsPage() {
  const [session, listings] = await Promise.all([auth(), listListings()]);
  return <TopicsClient initialListings={listings} currentUserId={session?.user?.id ?? null} />;
}
