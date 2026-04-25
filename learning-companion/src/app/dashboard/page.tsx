'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

interface DashboardData {
  totalTopics: number;
  completedTopics: number;
  averageScore: number;
  streak: { currentStreak: number; longestStreak: number };
  recentProgress: Array<{ id: string; topic: string; score: number; status: string; updatedAt: string }>;
  weakTopics: string[];
  recommendations: string[];
  quizHistory: Array<{ id: string; topic: string; score: number; difficulty: string; createdAt: string }>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/progress')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const timeOfDay = new Date().getHours();
  const greeting = timeOfDay < 12 ? 'Good morning' : timeOfDay < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="fade-in">
        <h1 className="text-3xl font-bold text-[--text-primary]">
          {greeting}, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-[--text-secondary] mt-1">Here's your learning overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Topics Explored',
            value: loading ? null : data?.totalTopics ?? 0,
            icon: '📚',
            color: 'var(--brand-500)',
            bg: 'rgba(99,102,241,0.12)',
          },
          {
            label: 'Completed',
            value: loading ? null : data?.completedTopics ?? 0,
            icon: '✅',
            color: 'var(--accent-400)',
            bg: 'rgba(16,185,129,0.12)',
          },
          {
            label: 'Avg. Quiz Score',
            value: loading ? null : `${data?.averageScore ?? 0}%`,
            icon: '🎯',
            color: 'var(--warn-400)',
            bg: 'rgba(251,146,60,0.12)',
          },
          {
            label: 'Day Streak 🔥',
            value: loading ? null : data?.streak?.currentStreak ?? 0,
            icon: '🔥',
            color: '#ef4444',
            bg: 'rgba(239,68,68,0.12)',
          },
        ].map((stat) => (
          <div key={stat.label} className="glass-card p-5 slide-up">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3" style={{ background: stat.bg }} aria-hidden="true">
              {stat.icon}
            </div>
            {stat.value === null ? (
              <div className="skeleton h-8 w-16 mb-1 rounded" />
            ) : (
              <p className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
            )}
            <p className="text-xs text-[--text-secondary] mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="text-lg font-semibold text-[--text-primary] mb-4">Recent Activity</h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton h-12 rounded-xl" />)}
            </div>
          ) : data?.recentProgress?.length ? (
            <div className="space-y-3">
              {data.recentProgress.map((p) => (
                <div key={p.id} className="flex items-center gap-4 p-3 rounded-xl" style={{ background: 'var(--bg-elevated)' }}>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg" style={{ background: 'rgba(99,102,241,0.15)' }}>
                    📖
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[--text-primary] truncate">{p.topic}</p>
                    <p className="text-xs text-[--text-muted]">{p.status.replace('_', ' ')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold" style={{ color: p.score >= 70 ? 'var(--accent-400)' : 'var(--warn-400)' }}>{Math.round(p.score)}%</p>
                    <div className="progress-bar w-20 mt-1">
                      <div className="progress-fill" style={{ width: `${p.score}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-4xl mb-3">🚀</p>
              <p className="text-[--text-secondary]">No activity yet. Start learning!</p>
              <Link href="/dashboard/learn" className="btn-primary mt-4 inline-block text-sm px-6 py-2">
                Start Learning
              </Link>
            </div>
          )}
        </div>

        {/* Recommendations */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-[--text-primary] mb-4">
            <span className="gradient-text-accent">AI Recommendations</span>
          </h2>
          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-10 rounded-xl" />)}</div>
          ) : (
            <ul className="space-y-2" aria-label="Recommended topics">
              {(data?.recommendations ?? []).slice(0, 5).map((r, i) => (
                <li key={i}>
                  <Link
                    href={`/dashboard/learn?topic=${encodeURIComponent(r)}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[--bg-elevated] transition-colors text-sm text-[--text-secondary] hover:text-[--text-primary] group"
                  >
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: 'rgba(99,102,241,0.2)', color: 'var(--brand-300)' }}>{i + 1}</span>
                    <span className="flex-1 truncate">{r}</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true">
                      <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Quiz History */}
      {data?.quizHistory && data.quizHistory.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-[--text-primary] mb-4">Recent Quizzes</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.quizHistory.slice(0, 4).map((q) => (
              <div key={q.id} className="p-4 rounded-xl" style={{ background: 'var(--bg-elevated)' }}>
                <p className="text-xs text-[--text-muted] capitalize">{q.difficulty}</p>
                <p className="text-sm font-medium text-[--text-primary] mt-1 truncate">{q.topic}</p>
                <p className="text-2xl font-bold mt-2" style={{ color: q.score >= 70 ? 'var(--accent-400)' : 'var(--warn-400)' }}>{Math.round(q.score)}%</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-3 gap-4 pb-4">
        {[
          { href: '/dashboard/learn', label: 'Start a Lesson', icon: '🧠', desc: 'Chat with AI tutor', color: 'var(--gradient-brand)' },
          { href: '/dashboard/quiz', label: 'Take a Quiz', icon: '📝', desc: 'Test your knowledge', color: 'var(--gradient-accent)' },
          { href: '/dashboard/progress', label: 'View Progress', icon: '📊', desc: 'Track your journey', color: 'var(--gradient-warm)' },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="glass-card p-5 flex items-center gap-4 hover:scale-105 transition-transform duration-200 group"
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: action.color }}>
              {action.icon}
            </div>
            <div>
              <p className="font-semibold text-[--text-primary] text-sm">{action.label}</p>
              <p className="text-xs text-[--text-secondary]">{action.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
