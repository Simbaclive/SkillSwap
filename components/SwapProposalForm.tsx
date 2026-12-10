'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SkillListing } from '@/lib/types';

export default function SwapProposalForm({
  targetListingId,
  myActiveOffers,
}: {
  targetListingId: string;
  myActiveOffers: SkillListing[];
}) {
  const router = useRouter();
  const [offeredListingId, setOfferedListingId] = useState(myActiveOffers[0]?.id ?? '');
  const [message, setMessage] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setSubmitting(true);

    const res = await fetch('/api/swaps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetListingId, offeredListingId, message }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'Could not send swap proposal.');
      setSubmitting(false);
      return;
    }

    setStatusMsg('Swap proposal sent! You can track it in your Dashboard.');
    setMessage('');
    setSubmitting(false);
    router.refresh();
  }

  if (myActiveOffers.length === 0) {
    return (
      <div className="p-4 rounded-xl bg-neutral-100 border border-neutral-300 text-sm text-neutral-900">
        You need at least one active <strong>Skill Offer</strong> before proposing a swap. Post an offer on the Topics page first!
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 rounded-xl border-2 border-[#FFC72C] bg-neutral-50 space-y-4">
      <h2 className="text-lg font-bold text-neutral-900">Propose a Skill Swap</h2>

      {error && (
        <p role="alert" className="p-2.5 rounded-lg bg-red-50 border border-red-300 text-sm text-red-900 font-medium">
          {error}
        </p>
      )}
      {statusMsg && (
        <p role="status" className="p-2.5 rounded-lg bg-green-50 border border-green-300 text-sm text-green-900 font-medium">
          {statusMsg}
        </p>
      )}

      <div>
        <label htmlFor="offeredSkill" className="block text-sm font-semibold text-neutral-900 mb-1">
          Select Your Skill Offer to Trade
        </label>
        <select
          id="offeredSkill"
          value={offeredListingId}
          onChange={(e) => setOfferedListingId(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-400 bg-white text-neutral-900 text-sm"
        >
          {myActiveOffers.map((offer) => (
            <option key={offer.id} value={offer.id}>
              {offer.title} ({offer.category})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="swapMessage" className="block text-sm font-semibold text-neutral-900 mb-1">
          Message to Mentor (optional)
        </label>
        <textarea
          id="swapMessage"
          rows={3}
          maxLength={1000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Introduce yourself and share what you'd like to collaborate on..."
          className="w-full px-3.5 py-2 rounded-lg border border-neutral-400 bg-white text-neutral-900 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="px-5 py-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-sm cursor-pointer disabled:opacity-60"
      >
        {submitting ? 'Sending Proposal...' : 'Send Swap Request'}
      </button>
    </form>
  );
}
