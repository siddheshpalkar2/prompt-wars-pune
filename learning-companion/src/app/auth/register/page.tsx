'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

const LEVELS = [
  { value: 'beginner', label: 'Beginner', desc: 'New to the topic' },
  { value: 'intermediate', label: 'Intermediate', desc: 'Some prior knowledge' },
  { value: 'advanced', label: 'Advanced', desc: 'Looking for depth' },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', level: 'beginner' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.level);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen animated-bg flex items-center justify-center p-6">
      <div className="absolute top-1/3 right-1/3 w-64 h-64 rounded-full opacity-10 blur-3xl pointer-events-none" style={{ background: '#8b5cf6' }} aria-hidden="true" />

      <div className="glass-card p-8 w-full max-w-md relative fade-in">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6" aria-label="Go to home page">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--gradient-brand)' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
              </svg>
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-[--text-primary]">Create your account</h1>
          <p className="text-[--text-secondary] mt-1">Start your personalized learning journey</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[--text-secondary] mb-1.5">Full name</label>
              <input id="name" type="text" className="input-field" placeholder="Alex Johnson" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required autoComplete="name" aria-required="true" />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-[--text-secondary] mb-1.5">Email address</label>
              <input id="reg-email" type="email" className="input-field" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" aria-required="true" />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-[--text-secondary] mb-1.5">Password <span className="text-[--text-muted] font-normal">(min 8 chars)</span></label>
              <input id="reg-password" type="password" className="input-field" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required autoComplete="new-password" aria-required="true" minLength={8} />
            </div>

            <div>
              <label className="block text-sm font-medium text-[--text-secondary] mb-2">Your learning level</label>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Learning level">
                {LEVELS.map((l) => (
                  <button
                    key={l.value}
                    type="button"
                    id={`level-${l.value}`}
                    role="radio"
                    aria-checked={form.level === l.value}
                    onClick={() => setForm({ ...form, level: l.value })}
                    className="p-3 rounded-xl border text-left transition-all duration-200"
                    style={{
                      background: form.level === l.value ? 'rgba(99,102,241,0.15)' : 'var(--bg-elevated)',
                      borderColor: form.level === l.value ? 'var(--brand-500)' : 'var(--bg-border)',
                    }}
                  >
                    <div className="text-xs font-semibold text-[--text-primary]">{l.label}</div>
                    <div className="text-[10px] text-[--text-muted] mt-0.5">{l.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div role="alert" className="flex items-center gap-2 p-3 rounded-lg text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            <button id="register-submit-btn" type="submit" className="btn-primary w-full py-3" disabled={loading} aria-busy={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </div>
        </form>

        <p className="text-center text-sm text-[--text-secondary] mt-6">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-[--brand-400] hover:text-[--brand-300] font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
