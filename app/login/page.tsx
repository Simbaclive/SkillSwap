'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('clive@skillswap.edu');
  const [password, setPassword] = useState('Student123!');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'register') {
        const regRes = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, displayName, bio }),
        });
        const regData = await regRes.json();
        if (!regRes.ok) {
          setError(regData.error || 'Registration failed.');
          setLoading(false);
          return;
        }
      }

      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError('Invalid email or password.');
        setLoading(false);
        return;
      }

      router.push('/topics');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  return (
    <section className="max-w-md mx-auto space-y-6">
      <div className="text-center space-y-2">
        <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-[#FFC72C]/30 text-neutral-900 rounded-full">
          Member Access
        </span>
        <h1 className="text-3xl font-bold text-neutral-900">
          {mode === 'login' ? 'Sign In to Skill-Swap' : 'Create Student Account'}
        </h1>
        <p className="text-sm text-neutral-700">
          {mode === 'login'
            ? 'Post skill offers, request tutoring, and manage swap proposals.'
            : 'Join the peer mentorship network in under a minute.'}
        </p>
      </div>

      <div className="flex rounded-lg border border-neutral-300 p-1 bg-neutral-100">
        <button
          type="button"
          onClick={() => { setMode('login'); setError(''); }}
          className={`flex-1 py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
            mode === 'login' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-700'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => { setMode('register'); setEmail(''); setPassword(''); setError(''); }}
          className={`flex-1 py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
            mode === 'register' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-700'
          }`}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 rounded-xl border border-neutral-300 bg-white shadow-sm space-y-4">
        {error && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-300 text-sm text-red-900 font-medium">
            {error}
          </div>
        )}

        {mode === 'register' && (
          <div>
            <label htmlFor="displayName" className="block text-sm font-semibold text-neutral-900 mb-1">
              Display Name
            </label>
            <input
              id="displayName"
              type="text"
              required
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., Jordan Lee"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-400 text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC72C]"
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-neutral-900 mb-1">
            Student Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@skillswap.edu"
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-400 text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC72C]"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-semibold text-neutral-900 mb-1">
            Password (min 8 characters)
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="********"
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-400 text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC72C]"
          />
        </div>

        {mode === 'register' && (
          <div>
            <label htmlFor="bio" className="block text-sm font-semibold text-neutral-900 mb-1">
              Short Bio (optional)
            </label>
            <textarea
              id="bio"
              rows={2}
              maxLength={500}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Courses you enjoy or skills you want to learn..."
              className="w-full px-3.5 py-2 rounded-lg border border-neutral-400 text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC72C]"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-lg bg-[#FFC72C] hover:bg-[#E5B020] text-neutral-900 font-bold text-sm transition-colors disabled:opacity-60 cursor-pointer"
        >
          {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account & Sign In'}
        </button>

        {mode === 'login' && (
          <div className="pt-3 border-t border-neutral-200 text-xs text-neutral-700 space-y-1.5">
            <p className="font-semibold text-neutral-900">Quick Demo Accounts (Password: Student123!):</p>
            <div className="flex flex-wrap gap-2">
              {['clive@skillswap.edu', 'henrique@skillswap.edu', 'malcom@skillswap.edu'].map((demo) => (
                <button
                  key={demo}
                  type="button"
                  onClick={() => { setEmail(demo); setPassword('Student123!'); }}
                  className="px-2.5 py-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-medium border border-neutral-300 cursor-pointer"
                >
                  {demo.split('@')[0]}
                </button>
              ))}
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
