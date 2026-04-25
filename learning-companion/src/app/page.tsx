'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function LandingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.push('/dashboard');
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center">
        <div className="skeleton w-12 h-12 rounded-full" />
      </div>
    );
  }

  return (
    <main className="min-h-screen animated-bg overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 backdrop-blur-md border-b border-[--bg-border]" aria-label="Main navigation">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'var(--gradient-brand)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" aria-hidden="true">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          <span className="font-bold text-lg text-[--text-primary]">Learning Companion</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="btn-secondary text-sm px-4 py-2">Sign In</Link>
          <Link href="/auth/register" className="btn-primary text-sm px-4 py-2">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 text-center relative" aria-labelledby="hero-heading">
        {/* Glow orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none" style={{ background: 'var(--brand-500)' }} aria-hidden="true" />
        <div className="absolute top-40 right-1/4 w-72 h-72 rounded-full opacity-10 blur-3xl pointer-events-none" style={{ background: '#8b5cf6' }} aria-hidden="true" />

        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-8 border" style={{ background: 'rgba(99,102,241,0.1)', borderColor: 'rgba(99,102,241,0.3)', color: 'var(--brand-300)' }}>
            <span className="w-2 h-2 rounded-full bg-[--accent-400] pulse-animate inline-block" aria-hidden="true" />
            AI-Powered Adaptive Learning
          </div>

          <h1 id="hero-heading" className="text-5xl sm:text-7xl font-extrabold leading-tight mb-6">
            <span className="text-[--text-primary]">Learn Anything,</span>
            <br />
            <span className="gradient-text">Your Way</span>
          </h1>

          <p className="text-xl text-[--text-secondary] max-w-2xl mx-auto mb-12 leading-relaxed">
            An intelligent companion that adapts to your learning pace, generates personalized quizzes,
            and tracks your progress — powered by Gemini AI.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/auth/register" className="btn-primary text-base px-8 py-3.5">
              Start Learning Free →
            </Link>
            <Link href="/auth/login" className="btn-secondary text-base px-8 py-3.5">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6" aria-labelledby="features-heading">
        <div className="max-w-5xl mx-auto">
          <h2 id="features-heading" className="text-3xl font-bold text-center text-[--text-primary] mb-4">
            Everything You Need to Learn Effectively
          </h2>
          <p className="text-center text-[--text-secondary] mb-16 text-lg">Powered by Gemini AI for intelligent, personalized education</p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="glass-card p-6 hover:border-[--brand-600] transition-all duration-300 group slide-up">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-2xl" style={{ background: f.bg }} aria-hidden="true">
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold text-[--text-primary] mb-2">{f.title}</h3>
                <p className="text-[--text-secondary] text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Learning Levels */}
      <section className="py-20 px-6 border-t border-[--bg-border]" aria-labelledby="levels-heading">
        <div className="max-w-4xl mx-auto text-center">
          <h2 id="levels-heading" className="text-3xl font-bold text-[--text-primary] mb-4">Adapts to Your Level</h2>
          <p className="text-[--text-secondary] mb-12">From absolute beginner to advanced expert — AI adjusts explanations just for you</p>
          <div className="grid sm:grid-cols-3 gap-6">
            {LEVELS.map((l) => (
              <div key={l.level} className="glass-card p-6 text-left border hover:scale-105 transition-transform duration-300" style={{ borderColor: l.color + '40' }}>
                <div className={`badge badge-${l.level} mb-4`}>{l.level}</div>
                <p className="text-[--text-secondary] text-sm">{l.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 text-center" aria-labelledby="cta-heading">
        <div className="max-w-2xl mx-auto glass-card p-12">
          <h2 id="cta-heading" className="text-3xl font-bold text-[--text-primary] mb-4">Ready to Learn Smarter?</h2>
          <p className="text-[--text-secondary] mb-8">Join and start your personalized learning journey today.</p>
          <Link href="/auth/register" className="btn-primary text-base px-10 py-4">
            Get Started — It's Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[--bg-border] py-8 px-6 text-center text-[--text-muted] text-sm">
        <p>© {new Date().getFullYear()} Learning Companion. Built with Gemini AI.</p>
      </footer>
    </main>
  );
}

const FEATURES = [
  {
    icon: '🧠',
    bg: 'rgba(99,102,241,0.15)',
    title: 'Adaptive AI Tutor',
    description: 'Get personalized explanations that adapt in real-time to your understanding level and learning pace.',
  },
  {
    icon: '📝',
    bg: 'rgba(16,185,129,0.15)',
    title: 'Smart Quiz Generator',
    description: 'AI-generated quizzes on any topic with 3 difficulty levels to test and reinforce your knowledge.',
  },
  {
    icon: '📊',
    bg: 'rgba(251,146,60,0.15)',
    title: 'Progress Tracking',
    description: 'Visual dashboards showing your learning streaks, scores, and areas that need improvement.',
  },
  {
    icon: '💡',
    bg: 'rgba(168,85,247,0.15)',
    title: 'Concept Summaries',
    description: 'Instant AI-generated summaries of any topic with key points and practical examples.',
  },
  {
    icon: '🎯',
    bg: 'rgba(239,68,68,0.15)',
    title: 'Smart Recommendations',
    description: 'AI analyzes your weak areas and suggests the most valuable topics to study next.',
  },
  {
    icon: '🔥',
    bg: 'rgba(245,158,11,0.15)',
    title: 'Learning Streaks',
    description: 'Stay motivated with daily learning streaks and achievement tracking.',
  },
];

const LEVELS = [
  {
    level: 'beginner',
    color: '#10b981',
    description: 'Simple analogies and step-by-step explanations. No jargon — just clear, approachable learning.',
  },
  {
    level: 'intermediate',
    color: '#f97316',
    description: 'Build on your foundation with technical concepts, code examples, and deeper analysis.',
  },
  {
    level: 'advanced',
    color: '#6366f1',
    description: 'Dive into edge cases, trade-offs, architecture patterns, and expert-level insights.',
  },
];
