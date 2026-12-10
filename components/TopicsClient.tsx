'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { SkillListing } from '@/lib/types';

interface TopicsClientProps {
  initialListings: SkillListing[];
  currentUserId: string | null;
}

const CATEGORIES = ['Web Development', 'UI/UX Design', 'Databases', 'DevOps & Git', 'Programming', 'Study Skills'];

export default function TopicsClient({ initialListings, currentUserId }: TopicsClientProps) {
  const [listings, setListings] = useState<SkillListing[]>(initialListings);
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [newType, setNewType] = useState<'offer' | 'request'>('offer');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Web Development');
  const [newDescription, setNewDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (typeFilter !== 'all') params.set('type', typeFilter);
    if (categoryFilter !== 'all') params.set('category', categoryFilter);

    const res = await fetch(`/api/listings?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setListings(data.listings);
    }
    setLoading(false);
  }, [q, typeFilter, categoryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchListings]);

  async function handleCreateListing(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    const res = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: newType,
        title: newTitle,
        category: newCategory,
        description: newDescription,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setFormError(data.error || 'Could not create listing.');
      setSubmitting(false);
      return;
    }

    setNewTitle('');
    setNewDescription('');
    setShowForm(false);
    setSubmitting(false);
    await fetchListings();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-[#FFC72C]/30 text-neutral-900 rounded-full mb-2">
            Skill Directory
          </span>
          <h1 className="text-3xl font-bold text-neutral-900">Browse Offers &amp; Requests</h1>
          <p className="text-sm text-neutral-700 mt-1">
            Find peer mentors or post a skill you can teach or want to learn.
          </p>
        </div>

        {currentUserId ? (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="px-5 py-2.5 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-bold text-sm transition-colors cursor-pointer self-start"
          >
            {showForm ? 'Close Form' : '+ Post Offer or Request'}
          </button>
        ) : (
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-bold text-sm transition-colors self-start"
          >
            Sign In to Post a Skill
          </Link>
        )}
      </div>

      {showForm && currentUserId && (
        <form onSubmit={handleCreateListing} className="p-6 rounded-xl border-2 border-[#FFC72C] bg-neutral-50 space-y-4">
          <h2 className="text-lg font-bold text-neutral-900">Create a New Skill Listing</h2>
          {formError && (
            <p role="alert" className="text-sm font-medium text-red-900 bg-red-50 border border-red-300 p-2.5 rounded-lg">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="listingType" className="block text-xs font-bold uppercase text-neutral-900 mb-1">
                Listing Type
              </label>
              <select
                id="listingType"
                value={newType}
                onChange={(e) => setNewType(e.target.value as 'offer' | 'request')}
                className="w-full px-3 py-2 rounded-lg border border-neutral-400 bg-white text-neutral-900 text-sm"
              >
                <option value="offer">Skill Offer (I can teach)</option>
                <option value="request">Skill Request (I want to learn)</option>
              </select>
            </div>

            <div>
              <label htmlFor="listingCategory" className="block text-xs font-bold uppercase text-neutral-900 mb-1">
                Category
              </label>
              <select
                id="listingCategory"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-400 bg-white text-neutral-900 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="listingTitle" className="block text-xs font-bold uppercase text-neutral-900 mb-1">
                Title
              </label>
              <input
                id="listingTitle"
                type="text"
                required
                maxLength={100}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., React Hooks & State Basics"
                className="w-full px-3 py-2 rounded-lg border border-neutral-400 bg-white text-neutral-900 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="listingDescription" className="block text-xs font-bold uppercase text-neutral-900 mb-1">
              Description
            </label>
            <textarea
              id="listingDescription"
              rows={3}
              required
              maxLength={2000}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Describe what topics you will cover or what help you are seeking..."
              className="w-full px-3 py-2 rounded-lg border border-neutral-400 bg-white text-neutral-900 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Publishing...' : 'Publish Listing'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-neutral-50 p-4 rounded-xl border border-neutral-200">
        <div className="sm:col-span-2">
          <label htmlFor="searchQuery" className="sr-only">Search skills</label>
          <input
            id="searchQuery"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by topic, skill, or mentor..."
            className="w-full px-3.5 py-2 rounded-lg border border-neutral-400 bg-white text-neutral-900 text-sm"
          />
        </div>

        <div>
          <label htmlFor="filterType" className="sr-only">Filter by type</label>
          <select
            id="filterType"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-neutral-400 bg-white text-neutral-900 text-sm"
          >
            <option value="all">All Types</option>
            <option value="offer">Offers Only</option>
            <option value="request">Requests Only</option>
          </select>
        </div>

        <div>
          <label htmlFor="filterCategory" className="sr-only">Filter by category</label>
          <select
            id="filterCategory"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-neutral-400 bg-white text-neutral-900 text-sm"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-neutral-700 py-8 text-center">Loading skill listings...</p>
      ) : listings.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-neutral-300 rounded-xl space-y-2">
          <p className="font-semibold text-neutral-900">No matching listings found</p>
          <p className="text-sm text-neutral-700">Try clearing your search filters or post a new skill listing.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {listings.map((item) => (
            <article
              key={item.id}
              className="p-6 rounded-xl border border-neutral-300 bg-white hover:border-neutral-900 transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 text-xs font-bold uppercase rounded-full ${
                      item.type === 'offer'
                        ? 'bg-[#FFC72C] text-neutral-900'
                        : 'bg-neutral-900 text-white'
                    }`}
                  >
                    {item.type === 'offer' ? 'Skill Offer' : 'Skill Request'}
                  </span>
                  <span className="text-xs font-semibold text-neutral-700">{item.category}</span>
                </div>

                <h2 className="text-lg font-bold text-neutral-900">
                  <Link href={`/topics/${item.id}`} className="hover:underline decoration-[#FFC72C] decoration-2">
                    {item.title}
                  </Link>
                </h2>

                <p className="text-sm text-neutral-700 line-clamp-2">{item.description}</p>
              </div>

              <div className="pt-3 border-t border-neutral-200 flex items-center justify-between text-xs">
                <Link
                  href={`/members/${item.ownerId}`}
                  className="font-semibold text-neutral-900 hover:underline"
                >
                  By {item.ownerName}
                </Link>

                <Link
                  href={`/topics/${item.id}`}
                  className="px-3 py-1.5 rounded-lg bg-neutral-100 hover:bg-[#FFC72C] text-neutral-900 font-semibold transition-colors"
                >
                  View Details &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
