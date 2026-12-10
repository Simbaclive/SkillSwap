import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { neon } from '@neondatabase/serverless';
import { Member, PublicMember, SkillListing, SwapRequest, ListingType } from './types';

interface StoreData {
  members: Member[];
  listings: SkillListing[];
  swaps: SwapRequest[];
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'skillswap.json');

function createSeedData(): StoreData {
  const now = new Date().toISOString();
  const demoPasswordHash = bcrypt.hashSync('Student123!', 10);

  const members: Member[] = [
    {
      id: 'mem-clive',
      email: 'clive@skillswap.edu',
      passwordHash: demoPasswordHash,
      displayName: 'Clive Musika',
      bio: 'Senior Software Development student helping peers master Next.js, TypeScript, and REST APIs.',
      createdAt: now,
    },
    {
      id: 'mem-henrique',
      email: 'henrique@skillswap.edu',
      passwordHash: demoPasswordHash,
      displayName: 'Henrique Gregorio',
      bio: 'Full-stack builder focused on clean UI/UX architecture, Tailwind CSS, and study group mentorship.',
      createdAt: now,
    },
    {
      id: 'mem-malcom',
      email: 'malcom@skillswap.edu',
      passwordHash: demoPasswordHash,
      displayName: 'Malcom Othieno',
      bio: 'CS student passionate about relational databases, Python scripting, and algorithm prep.',
      createdAt: now,
    },
  ];

  const listings: SkillListing[] = [
    {
      id: 'lst-1',
      ownerId: 'mem-clive',
      ownerName: 'Clive Musika',
      type: 'offer',
      title: 'Next.js App Router & TypeScript Tutoring',
      description: '1-on-1 walkthrough of Server vs. Client Components, Route Handlers, and Auth.js v5 session protection for WDD 430.',
      category: 'Web Development',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'lst-2',
      ownerId: 'mem-henrique',
      ownerName: 'Henrique Gregorio',
      type: 'offer',
      title: 'Responsive Tailwind CSS & WCAG Accessibility Review',
      description: 'Learn how to structure accessible forms, high-contrast color palettes, and responsive grids for your portfolio.',
      category: 'UI/UX Design',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'lst-3',
      ownerId: 'mem-malcom',
      ownerName: 'Malcom Othieno',
      type: 'offer',
      title: 'PostgreSQL Schema Design & SQL Query Optimization',
      description: 'Hands-on help designing normalized relational tables, foreign keys, and parameterized queries.',
      category: 'Databases',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'lst-4',
      ownerId: 'mem-clive',
      ownerName: 'Clive Musika',
      type: 'request',
      title: 'Looking for Figma Wireframing & Design Critique',
      description: 'Seeking a peer who can review component spacing and typography hierarchy on my student dashboard.',
      category: 'UI/UX Design',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'lst-5',
      ownerId: 'mem-henrique',
      ownerName: 'Henrique Gregorio',
      type: 'request',
      title: 'Need Help with Git Feature-Branch Rebasing & PR Workflows',
      description: 'Looking for a quick session on resolving merge conflicts cleanly across multi-developer repos.',
      category: 'DevOps & Git',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const swaps: SwapRequest[] = [
    {
      id: 'swp-1',
      senderId: 'mem-henrique',
      senderName: 'Henrique Gregorio',
      recipientId: 'mem-clive',
      recipientName: 'Clive Musika',
      targetListingId: 'lst-1',
      targetListingTitle: 'Next.js App Router & TypeScript Tutoring',
      offeredListingId: 'lst-2',
      offeredListingTitle: 'Responsive Tailwind CSS & WCAG Accessibility Review',
      message: 'Hi Clive! Happy to review your dashboard layout and contrast ratios in exchange for an Auth.js walkthrough.',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
  ];

  return { members, listings, swaps };
}

function readLocalStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(DATA_FILE)) {
      const seed = createSeedData();
      fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf8');
      return seed;
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) as StoreData;
  } catch {
    return createSeedData();
  }
}

function writeLocalStore(data: StoreData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    // Ignore on read-only serverless fs when DATABASE_URL is unset
  }
}

let pgInitialized = false;

async function getPg() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  const sql = neon(url);
  if (!pgInitialized) {
    await sql`CREATE TABLE IF NOT EXISTS ss_members (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, display_name TEXT NOT NULL, bio TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS ss_listings (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, owner_name TEXT NOT NULL, type TEXT NOT NULL, title TEXT NOT NULL, description TEXT NOT NULL, category TEXT NOT NULL, is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS ss_swaps (id TEXT PRIMARY KEY, sender_id TEXT NOT NULL, sender_name TEXT NOT NULL, recipient_id TEXT NOT NULL, recipient_name TEXT NOT NULL, target_listing_id TEXT NOT NULL, target_listing_title TEXT NOT NULL, offered_listing_id TEXT NOT NULL, offered_listing_title TEXT NOT NULL, message TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`;
    const existing = await sql`SELECT COUNT(*)::int AS count FROM ss_members`;
    if ((existing[0]?.count ?? 0) === 0) {
      const seed = createSeedData();
      for (const m of seed.members) {
        await sql`INSERT INTO ss_members (id, email, password_hash, display_name, bio, created_at) VALUES (${m.id}, ${m.email}, ${m.passwordHash}, ${m.displayName}, ${m.bio}, ${m.createdAt}) ON CONFLICT (id) DO NOTHING`;
      }
      for (const l of seed.listings) {
        await sql`INSERT INTO ss_listings (id, owner_id, owner_name, type, title, description, category, is_active, created_at, updated_at) VALUES (${l.id}, ${l.ownerId}, ${l.ownerName}, ${l.type}, ${l.title}, ${l.description}, ${l.category}, ${l.isActive}, ${l.createdAt}, ${l.updatedAt}) ON CONFLICT (id) DO NOTHING`;
      }
      for (const s of seed.swaps) {
        await sql`INSERT INTO ss_swaps (id, sender_id, sender_name, recipient_id, recipient_name, target_listing_id, target_listing_title, offered_listing_id, offered_listing_title, message, status, created_at, updated_at) VALUES (${s.id}, ${s.senderId}, ${s.senderName}, ${s.recipientId}, ${s.recipientName}, ${s.targetListingId}, ${s.targetListingTitle}, ${s.offeredListingId}, ${s.offeredListingTitle}, ${s.message}, ${s.status}, ${s.createdAt}, ${s.updatedAt}) ON CONFLICT (id) DO NOTHING`;
      }
    }
    pgInitialized = true;
  }
  return sql;
}

export async function findMemberByEmail(email: string): Promise<Member | null> {
  const normalized = email.trim().toLowerCase();
  const sql = await getPg();
  if (sql) {
    const rows = await sql`SELECT * FROM ss_members WHERE LOWER(email) = ${normalized} LIMIT 1`;
    if (!rows[0]) return null;
    const r = rows[0];
    return { id: r.id, email: r.email, passwordHash: r.password_hash, displayName: r.display_name, bio: r.bio, createdAt: r.created_at };
  }
  return readLocalStore().members.find((m) => m.email.toLowerCase() === normalized) ?? null;
}

export async function findMemberById(id: string): Promise<PublicMember | null> {
  const sql = await getPg();
  if (sql) {
    const rows = await sql`SELECT id, display_name, bio, created_at FROM ss_members WHERE id = ${id} LIMIT 1`;
    if (!rows[0]) return null;
    return { id: rows[0].id, displayName: rows[0].display_name, bio: rows[0].bio, createdAt: rows[0].created_at };
  }
  const m = readLocalStore().members.find((item) => item.id === id);
  return m ? { id: m.id, displayName: m.displayName, bio: m.bio, createdAt: m.createdAt } : null;
}

export async function createMember(input: { email: string; password: string; displayName: string; bio?: string }): Promise<PublicMember> {
  const id = `mem-${Date.now()}`;
  const now = new Date().toISOString();
  const email = input.email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(input.password, 10);
  const displayName = input.displayName.trim().slice(0, 80);
  const bio = (input.bio ?? '').trim().slice(0, 500);
  const sql = await getPg();
  if (sql) {
    await sql`INSERT INTO ss_members (id, email, password_hash, display_name, bio, created_at) VALUES (${id}, ${email}, ${passwordHash}, ${displayName}, ${bio}, ${now})`;
    return { id, displayName, bio, createdAt: now };
  }
  const store = readLocalStore();
  store.members.push({ id, email, passwordHash, displayName, bio, createdAt: now });
  writeLocalStore(store);
  return { id, displayName, bio, createdAt: now };
}

export async function updateMemberProfile(memberId: string, updates: { displayName?: string; bio?: string }): Promise<PublicMember | null> {
  const sql = await getPg();
  if (sql) {
    const existing = await findMemberById(memberId);
    if (!existing) return null;
    const displayName = (updates.displayName ?? existing.displayName).trim().slice(0, 80);
    const bio = (updates.bio ?? existing.bio).trim().slice(0, 500);
    await sql`UPDATE ss_members SET display_name = ${displayName}, bio = ${bio} WHERE id = ${memberId}`;
    await sql`UPDATE ss_listings SET owner_name = ${displayName} WHERE owner_id = ${memberId}`;
    return { ...existing, displayName, bio };
  }
  const store = readLocalStore();
  const member = store.members.find((m) => m.id === memberId);
  if (!member) return null;
  if (updates.displayName !== undefined) member.displayName = updates.displayName.trim().slice(0, 80);
  if (updates.bio !== undefined) member.bio = updates.bio.trim().slice(0, 500);
  store.listings.forEach((l) => { if (l.ownerId === memberId) l.ownerName = member.displayName; });
  writeLocalStore(store);
  return { id: member.id, displayName: member.displayName, bio: member.bio, createdAt: member.createdAt };
}

export async function listListings(filters?: { q?: string; type?: string; category?: string; ownerId?: string; includeInactive?: boolean }): Promise<SkillListing[]> {
  let items: SkillListing[] = [];
  const sql = await getPg();
  if (sql) {
    const rows = await sql`SELECT * FROM ss_listings ORDER BY created_at DESC`;
    items = rows.map((r) => ({ id: r.id, ownerId: r.owner_id, ownerName: r.owner_name, type: r.type as ListingType, title: r.title, description: r.description, category: r.category, isActive: Boolean(r.is_active), createdAt: r.created_at, updatedAt: r.updated_at }));
  } else {
    items = [...readLocalStore().listings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return items.filter((item) => {
    if (!filters?.includeInactive && !item.isActive) return false;
    if (filters?.ownerId && item.ownerId !== filters.ownerId) return false;
    if (filters?.type && filters.type !== 'all' && item.type !== filters.type) return false;
    if (filters?.category && filters.category !== 'all' && item.category !== filters.category) return false;
    if (filters?.q) {
      const q = filters.q.toLowerCase();
      if (!item.title.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q) && !item.ownerName.toLowerCase().includes(q)) return false;
    }
    return true;
  });
}

export async function getListingById(id: string): Promise<SkillListing | null> {
  const sql = await getPg();
  if (sql) {
    const rows = await sql`SELECT * FROM ss_listings WHERE id = ${id} LIMIT 1`;
    if (!rows[0]) return null;
    const r = rows[0];
    return { id: r.id, ownerId: r.owner_id, ownerName: r.owner_name, type: r.type as ListingType, title: r.title, description: r.description, category: r.category, isActive: Boolean(r.is_active), createdAt: r.created_at, updatedAt: r.updated_at };
  }
  return readLocalStore().listings.find((l) => l.id === id) ?? null;
}

export async function createListing(input: { ownerId: string; ownerName: string; type: ListingType; title: string; description: string; category: string }): Promise<SkillListing> {
  const now = new Date().toISOString();
  const listing: SkillListing = { id: `lst-${Date.now()}`, ownerId: input.ownerId, ownerName: input.ownerName, type: input.type, title: input.title.trim().slice(0, 100), description: input.description.trim().slice(0, 2000), category: input.category.trim() || 'General', isActive: true, createdAt: now, updatedAt: now };
  const sql = await getPg();
  if (sql) {
    await sql`INSERT INTO ss_listings (id, owner_id, owner_name, type, title, description, category, is_active, created_at, updated_at) VALUES (${listing.id}, ${listing.ownerId}, ${listing.ownerName}, ${listing.type}, ${listing.title}, ${listing.description}, ${listing.category}, ${listing.isActive}, ${listing.createdAt}, ${listing.updatedAt})`;
    return listing;
  }
  const store = readLocalStore();
  store.listings.unshift(listing);
  writeLocalStore(store);
  return listing;
}

export async function updateListing(id: string, ownerId: string, updates: Partial<Pick<SkillListing, 'title' | 'description' | 'category' | 'isActive'>>): Promise<SkillListing | 'forbidden' | null> {
  const existing = await getListingById(id);
  if (!existing) return null;
  if (existing.ownerId !== ownerId) return 'forbidden';
  const updated: SkillListing = {
    ...existing,
    title: updates.title !== undefined ? updates.title.trim().slice(0, 100) : existing.title,
    description: updates.description !== undefined ? updates.description.trim().slice(0, 2000) : existing.description,
    category: updates.category !== undefined ? updates.category.trim() : existing.category,
    isActive: updates.isActive !== undefined ? updates.isActive : existing.isActive,
    updatedAt: new Date().toISOString(),
  };
  const sql = await getPg();
  if (sql) {
    await sql`UPDATE ss_listings SET title = ${updated.title}, description = ${updated.description}, category = ${updated.category}, is_active = ${updated.isActive}, updated_at = ${updated.updatedAt} WHERE id = ${id}`;
    return updated;
  }
  const store = readLocalStore();
  const idx = store.listings.findIndex((l) => l.id === id);
  if (idx !== -1) store.listings[idx] = updated;
  writeLocalStore(store);
  return updated;
}

export async function deleteListing(id: string, ownerId: string): Promise<'deleted' | 'forbidden' | 'not_found'> {
  const existing = await getListingById(id);
  if (!existing) return 'not_found';
  if (existing.ownerId !== ownerId) return 'forbidden';
  const sql = await getPg();
  if (sql) {
    await sql`DELETE FROM ss_listings WHERE id = ${id}`;
    return 'deleted';
  }
  const store = readLocalStore();
  store.listings = store.listings.filter((l) => l.id !== id);
  writeLocalStore(store);
  return 'deleted';
}

export async function listSwapsForMember(memberId: string): Promise<SwapRequest[]> {
  const sql = await getPg();
  if (sql) {
    const rows = await sql`SELECT * FROM ss_swaps WHERE sender_id = ${memberId} OR recipient_id = ${memberId} ORDER BY created_at DESC`;
    return rows.map((r) => ({ id: r.id, senderId: r.sender_id, senderName: r.sender_name, recipientId: r.recipient_id, recipientName: r.recipient_name, targetListingId: r.target_listing_id, targetListingTitle: r.target_listing_title, offeredListingId: r.offered_listing_id, offeredListingTitle: r.offered_listing_title, message: r.message, status: r.status as SwapRequest['status'], createdAt: r.created_at, updatedAt: r.updated_at }));
  }
  return readLocalStore().swaps.filter((s) => s.senderId === memberId || s.recipientId === memberId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createSwapRequest(input: { senderId: string; senderName: string; targetListingId: string; offeredListingId: string; message?: string }): Promise<SwapRequest | { error: string }> {
  const target = await getListingById(input.targetListingId);
  if (!target || !target.isActive || target.type !== 'offer') return { error: 'Target listing must be an active skill offer.' };
  if (target.ownerId === input.senderId) return { error: 'You cannot request a swap on your own listing.' };
  const offered = await getListingById(input.offeredListingId);
  if (!offered || !offered.isActive || offered.type !== 'offer' || offered.ownerId !== input.senderId) return { error: 'Select one of your own active skill offers in exchange.' };

  const now = new Date().toISOString();
  const swap: SwapRequest = { id: `swp-${Date.now()}`, senderId: input.senderId, senderName: input.senderName, recipientId: target.ownerId, recipientName: target.ownerName, targetListingId: target.id, targetListingTitle: target.title, offeredListingId: offered.id, offeredListingTitle: offered.title, message: (input.message ?? '').trim().slice(0, 1000), status: 'pending', createdAt: now, updatedAt: now };
  const sql = await getPg();
  if (sql) {
    await sql`INSERT INTO ss_swaps (id, sender_id, sender_name, recipient_id, recipient_name, target_listing_id, target_listing_title, offered_listing_id, offered_listing_title, message, status, created_at, updated_at) VALUES (${swap.id}, ${swap.senderId}, ${swap.senderName}, ${swap.recipientId}, ${swap.recipientName}, ${swap.targetListingId}, ${swap.targetListingTitle}, ${swap.offeredListingId}, ${swap.offeredListingTitle}, ${swap.message}, ${swap.status}, ${swap.createdAt}, ${swap.updatedAt})`;
    return swap;
  }
  const store = readLocalStore();
  store.swaps.unshift(swap);
  writeLocalStore(store);
  return swap;
}

export async function respondToSwap(swapId: string, recipientId: string, decision: 'accepted' | 'declined'): Promise<SwapRequest | { error: string; status: number }> {
  const sql = await getPg();
  if (sql) {
    const rows = await sql`SELECT * FROM ss_swaps WHERE id = ${swapId} LIMIT 1`;
    if (!rows[0]) return { error: 'Swap request not found.', status: 404 };
    const r = rows[0];
    if (r.recipient_id !== recipientId) return { error: 'Only the recipient can respond.', status: 403 };
    if (r.status !== 'pending') return { error: 'Already decided.', status: 400 };
    const updatedAt = new Date().toISOString();
    await sql`UPDATE ss_swaps SET status = ${decision}, updated_at = ${updatedAt} WHERE id = ${swapId}`;
    return { id: r.id, senderId: r.sender_id, senderName: r.sender_name, recipientId: r.recipient_id, recipientName: r.recipient_name, targetListingId: r.target_listing_id, targetListingTitle: r.target_listing_title, offeredListingId: r.offered_listing_id, offeredListingTitle: r.offered_listing_title, message: r.message, status: decision, createdAt: r.created_at, updatedAt };
  }
  const store = readLocalStore();
  const swap = store.swaps.find((s) => s.id === swapId);
  if (!swap) return { error: 'Swap request not found.', status: 404 };
  if (swap.recipientId !== recipientId) return { error: 'Only the recipient can respond.', status: 403 };
  if (swap.status !== 'pending') return { error: 'Already decided.', status: 400 };
  swap.status = decision;
  swap.updatedAt = new Date().toISOString();
  writeLocalStore(store);
  return swap;
}
