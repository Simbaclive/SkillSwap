import Link from 'next/link';
import { auth } from '@/auth';
import NavLinks from './navLinks';

export default async function Header() {
  const session = await auth();

  return (
    <header className="w-full bg-white border-b border-neutral-200 sticky top-0 z-50">
      <div className="h-1.5 w-full bg-[#FFC72C]" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded bg-[#FFC72C] flex items-center justify-center font-bold text-neutral-900 text-sm transition-transform group-hover:scale-105">
            SW
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-neutral-900 leading-none tracking-tight">
              Skill-Swap
            </span>
            <span className="text-[11px] font-semibold text-neutral-700 uppercase tracking-wider mt-0.5">
              Student Initiative
            </span>
          </div>
        </Link>

        <NavLinks
          user={
            session?.user?.id
              ? { id: session.user.id, name: session.user.name || 'Dashboard' }
              : null
          }
        />
      </div>
    </header>
  );
}
