'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';

interface NavLinksProps {
  user: { id: string; name: string } | null;
}

export default function NavLinks({ user }: NavLinksProps) {
  const pathname = usePathname();

  const links = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Topics', href: '/topics' },
    ...(user ? [{ label: 'Dashboard', href: `/dashboard/${user.id}` }] : []),
  ];

  return (
    <nav aria-label="Main navigation" className="flex items-center gap-4 sm:gap-6">
      {links.map((link) => {
        const isActive =
          pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`text-sm font-medium transition-colors pb-1 border-b-2 ${
              isActive
                ? 'border-[#FFC72C] text-neutral-900 font-semibold'
                : 'border-transparent text-neutral-700 hover:text-neutral-900 hover:border-[#FFC72C]/60'
            }`}
          >
            {link.label}
          </Link>
        );
      })}

      {user ? (
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: '/' })}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-neutral-900 text-white hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          Sign Out
        </button>
      ) : (
        <Link
          href="/login"
          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 transition-colors"
        >
          Sign In
        </Link>
      )}
    </nav>
  );
}
