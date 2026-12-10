import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { getListingById, listListings } from '@/lib/db';
import SwapProposalForm from '@/components/SwapProposalForm';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const listing = await getListingById(id);
  return {
    title: listing ? `${listing.title} | Skill-Swap` : 'Topic Details | Skill-Swap',
    description: listing?.description ?? 'Skill listing details on Skill-Swap.',
  };
}

export default async function TopicDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [session, listing] = await Promise.all([auth(), getListingById(id)]);
  if (!listing) notFound();

  const currentUserId = session?.user?.id ?? null;
  const isOwner = currentUserId === listing.ownerId;
  const myActiveOffers =
    currentUserId && !isOwner
      ? (await listListings({ ownerId: currentUserId, type: 'offer' })).filter((l) => l.isActive)
      : [];

  return (
    <section className="max-w-3xl mx-auto space-y-8">
      <Link href="/topics" className="inline-flex items-center text-sm font-semibold text-neutral-900 hover:underline">
        &larr; Back to All Topics
      </Link>

      <div className="p-6 sm:p-8 rounded-xl border border-neutral-300 bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`px-3 py-1 text-xs font-bold uppercase rounded-full ${
              listing.type === 'offer' ? 'bg-[#FFC72C] text-neutral-900' : 'bg-neutral-900 text-white'
            }`}
          >
            {listing.type === 'offer' ? 'Skill Offer' : 'Skill Request'}
          </span>
          <span className="text-xs font-semibold text-neutral-700">{listing.category}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">{listing.title}</h1>
        <p className="text-neutral-800 leading-relaxed whitespace-pre-line">{listing.description}</p>

        <div className="pt-4 border-t border-neutral-200 flex items-center justify-between text-sm">
          <span className="text-neutral-700">
            Posted by{' '}
            <Link href={`/members/${listing.ownerId}`} className="font-bold text-neutral-900 underline decoration-[#FFC72C] decoration-2">
              {listing.ownerName}
            </Link>
          </span>
          {isOwner && (
            <Link href={`/dashboard/${currentUserId}`} className="font-semibold text-neutral-900 underline">
              Manage in Dashboard &rarr;
            </Link>
          )}
        </div>
      </div>

      {listing.type === 'offer' && !isOwner && (
        currentUserId ? (
          <SwapProposalForm targetListingId={listing.id} myActiveOffers={myActiveOffers} />
        ) : (
          <div className="p-6 rounded-xl border border-neutral-300 bg-neutral-50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-neutral-900 font-medium">
              Want to learn this skill? Sign in to send a swap proposal.
            </p>
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-bold text-sm"
            >
              Sign In to Propose Swap
            </Link>
          </div>
        )
      )}
    </section>
  );
}
