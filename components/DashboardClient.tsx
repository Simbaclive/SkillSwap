'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PublicMember, SkillListing, SwapRequest } from '@/lib/types';

export default function DashboardClient({
  member,
  initialListings,
  initialSwaps,
}: {
  member: PublicMember;
  initialListings: SkillListing[];
  initialSwaps: SwapRequest[];
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(member.displayName);
  const [bio, setBio] = useState(member.bio);
  const [profileMsg, setProfileMsg] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [listings, setListings] = useState(initialListings);
  const [swaps, setSwaps] = useState(initialSwaps);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    const res = await fetch('/api/members/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName, bio }),
    });
    if (res.ok) {
      setProfileMsg('Profile updated!');
      router.refresh();
    }
    setSavingProfile(false);
  }

  async function handleToggleActive(item: SkillListing) {
    const res = await fetch(`/api/listings/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      setListings((prev) => prev.map((l) => (l.id === item.id ? data.listing : l)));
    }
  }

  async function handleSaveEdit(id: string) {
    const res = await fetch(`/api/listings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: editTitle, description: editDescription }),
    });
    if (res.ok) {
      const data = await res.json();
      setListings((prev) => prev.map((l) => (l.id === id ? data.listing : l)));
      setEditingId(null);
    }
  }

  async function handleDeleteListing(id: string) {
    const res = await fetch(`/api/listings/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setListings((prev) => prev.filter((l) => l.id !== id));
    }
  }

  async function handleSwapDecision(swapId: string, action: 'accept' | 'decline') {
    const res = await fetch(`/api/swaps/${swapId}/${action}`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      setSwaps((prev) => prev.map((s) => (s.id === swapId ? data.swap : s)));
    }
  }

  const incomingSwaps = swaps.filter((s) => s.recipientId === member.id);
  const outgoingSwaps = swaps.filter((s) => s.senderId === member.id);

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-[#FFC72C]/30 text-neutral-900 rounded-full mb-2">
            Member Workspace
          </span>
          <h1 className="text-3xl font-bold text-neutral-900">Student Dashboard</h1>
        </div>
        <Link
          href={`/members/${member.id}`}
          className="px-4 py-2 rounded-lg border border-neutral-400 text-sm font-semibold text-neutral-900 hover:bg-neutral-50 self-start"
        >
          View Public Profile &rarr;
        </Link>
      </div>

      <form onSubmit={handleSaveProfile} className="p-6 rounded-xl border border-neutral-300 bg-white space-y-4">
        <h2 className="text-xl font-bold text-neutral-900">My Public Profile</h2>
        {profileMsg && (
          <p role="status" className="text-sm font-semibold text-green-900 bg-green-50 border border-green-300 px-3 py-2 rounded-lg">
            {profileMsg}
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profName" className="block text-sm font-semibold text-neutral-900 mb-1">
              Display Name
            </label>
            <input
              id="profName"
              type="text"
              required
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-neutral-400 text-neutral-900 text-sm"
            />
          </div>
          <div>
            <label htmlFor="profBio" className="block text-sm font-semibold text-neutral-900 mb-1">
              Biography
            </label>
            <input
              id="profBio"
              type="text"
              maxLength={500}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-neutral-400 text-neutral-900 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={savingProfile}
          className="px-5 py-2 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-bold text-sm cursor-pointer"
        >
          {savingProfile ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-xl border border-neutral-300 bg-white space-y-4">
          <h2 className="text-xl font-bold text-neutral-900">Incoming Swap Requests ({incomingSwaps.length})</h2>
          {incomingSwaps.length === 0 ? (
            <p className="text-sm text-neutral-700">No incoming swap proposals yet.</p>
          ) : (
            <div className="space-y-3">
              {incomingSwaps.map((swap) => (
                <div key={swap.id} className="p-4 rounded-lg border border-neutral-200 bg-neutral-50 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-neutral-900">From {swap.senderName}</span>
                    <span className="px-2.5 py-0.5 text-xs font-bold uppercase rounded-full bg-neutral-900 text-white">
                      {swap.status}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-800">
                    <strong>Wants:</strong> {swap.targetListingTitle}
                  </p>
                  <p className="text-xs text-neutral-800">
                    <strong>Offers in return:</strong> {swap.offeredListingTitle}
                  </p>
                  {swap.message && <p className="text-xs text-neutral-700 italic">&ldquo;{swap.message}&rdquo;</p>}
                  {swap.status === 'pending' && (
                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => handleSwapDecision(swap.id, 'accept')}
                        className="px-3.5 py-1.5 rounded bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-bold text-xs cursor-pointer"
                      >
                        Accept Swap
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwapDecision(swap.id, 'decline')}
                        className="px-3.5 py-1.5 rounded border border-neutral-400 bg-white hover:bg-neutral-100 text-neutral-900 font-semibold text-xs cursor-pointer"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="p-6 rounded-xl border border-neutral-300 bg-white space-y-4">
          <h2 className="text-xl font-bold text-neutral-900">Outgoing Swap Proposals ({outgoingSwaps.length})</h2>
          {outgoingSwaps.length === 0 ? (
            <p className="text-sm text-neutral-700">You have not sent any swap proposals yet.</p>
          ) : (
            <div className="space-y-3">
              {outgoingSwaps.map((swap) => (
                <div key={swap.id} className="p-4 rounded-lg border border-neutral-200 bg-neutral-50 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-neutral-900">To {swap.recipientName}</span>
                    <span className="px-2.5 py-0.5 text-xs font-bold uppercase rounded-full bg-neutral-900 text-white">
                      {swap.status}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-800">
                    <strong>Requested:</strong> {swap.targetListingTitle}
                  </p>
                  <p className="text-xs text-neutral-800">
                    <strong>Offered:</strong> {swap.offeredListingTitle}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="p-6 rounded-xl border border-neutral-300 bg-white space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-neutral-900">My Skill Offers &amp; Requests ({listings.length})</h2>
          <Link href="/topics" className="text-sm font-bold text-neutral-900 underline decoration-[#FFC72C] decoration-2">
            + Add New Listing
          </Link>
        </div>

        {listings.length === 0 ? (
          <p className="text-sm text-neutral-700">You haven&apos;t posted any skill listings yet.</p>
        ) : (
          <div className="space-y-3">
            {listings.map((item) => (
              <div key={item.id} className="p-4 rounded-lg border border-neutral-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {editingId === item.id ? (
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      aria-label="Edit listing title"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded border border-neutral-400 text-sm text-neutral-900"
                    />
                    <textarea
                      rows={2}
                      aria-label="Edit listing description"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full px-3 py-1.5 rounded border border-neutral-400 text-sm text-neutral-900"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(item.id)}
                        className="px-3 py-1 rounded bg-neutral-900 text-white text-xs font-semibold cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1 rounded border border-neutral-400 text-xs font-semibold text-neutral-900 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[11px] font-bold uppercase rounded bg-[#FFC72C] text-neutral-900">
                        {item.type}
                      </span>
                      <span className="text-xs font-semibold text-neutral-700">
                        {item.isActive ? 'Active' : 'Inactive (Hidden)'}
                      </span>
                    </div>
                    <h3 className="font-bold text-neutral-900">{item.title}</h3>
                    <p className="text-xs text-neutral-700">{item.description}</p>
                  </div>
                )}

                {editingId !== item.id && (
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditTitle(item.title);
                        setEditDescription(item.description);
                      }}
                      className="px-3 py-1.5 rounded border border-neutral-400 text-xs font-semibold text-neutral-900 hover:bg-neutral-100 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(item)}
                      className="px-3 py-1.5 rounded border border-neutral-400 text-xs font-semibold text-neutral-900 hover:bg-neutral-100 cursor-pointer"
                    >
                      {item.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteListing(item.id)}
                      className="px-3 py-1.5 rounded bg-red-700 text-white text-xs font-semibold hover:bg-red-800 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
