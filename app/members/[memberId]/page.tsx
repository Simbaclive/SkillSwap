import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findMemberById, listListings } from '@/lib/db';

export async function generateMetadata({ params }: { params: Promise<{ memberId: string }> }): Promise<Metadata> {
  const { memberId } = await params;
  const member = await findMemberById(memberId);
  return {
    title: member ? `${member.displayName} | Skill-Swap Profile` : 'Member Profile | Skill-Swap',
    description: member?.bio || 'Public student profile and skill listings on Skill-Swap.',
  };
}

export default async function PublicMemberPage({ params }: { params: Promise<{ memberId: string }> }) {
  const { memberId } = await params;
  const [member, listings] = await Promise.all([
    findMemberById(memberId),
    listListings({ ownerId: memberId }),
  ]);

  if (!member) notFound();

  return (
    <section className="max-w-3xl mx-auto space-y-8">
      <div className="p-6 sm:p-8 rounded-xl border border-neutral-300 bg-white border-l-4 border-l-[#FFC72C] space-y-3">
        <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-[#FFC72C]/30 text-neutral-900 rounded-full">
          Student Mentor Profile
        </span>
        <h1 className="text-3xl font-bold text-neutral-900">{member.displayName}</h1>
        <p className="text-neutral-700 leading-relaxed">
          {member.bio || 'This student has not added a biography yet.'}
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-neutral-900">Active Offers &amp; Requests ({listings.length})</h2>
        {listings.length === 0 ? (
          <p className="text-sm text-neutral-700">No active listings right now.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {listings.map((item) => (
              <div key={item.id} className="p-5 rounded-xl border border-neutral-300 bg-white flex items-center justify-between gap-4">
                <div>
                  <span className="inline-block px-2 py-0.5 text-[11px] font-bold uppercase rounded bg-[#FFC72C] text-neutral-900 mb-1">
                    {item.type}
                  </span>
                  <h3 className="font-bold text-neutral-900">{item.title}</h3>
                  <p className="text-xs text-neutral-700 mt-1">{item.description}</p>
                </div>
                <Link
                  href={`/topics/${item.id}`}
                  className="px-3.5 py-2 rounded-lg bg-neutral-900 text-white text-xs font-semibold shrink-0"
                >
                  View &rarr;
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
