'use client';

import { useEffect, useState } from 'react';

interface ProgressData {
  totalTopics: number;
  completedTopics: number;
  averageScore: number;
  streak: { currentStreak: number; longestStreak: number };
  recentProgress: Array<{ id: string; topic: string; score: number; status: string; interactions: number; updatedAt: string }>;
  weakTopics: string[];
  quizHistory: Array<{ id: string; topic: string; score: number; difficulty: string; totalQ: number; correctQ: number; timeTaken: number; createdAt: string }>;
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 80 ? 'var(--accent-400)' : score >= 60 ? 'var(--brand-400)' : 'var(--warn-400)';
  return (
    <div className="progress-bar flex-1" style={{ height: '8px' }}>
      <div className="progress-fill" style={{ width: `${score}%`, background: color }} />
    </div>
  );
}

export default function ProgressPage() {
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'overview' | 'topics' | 'quizzes'>('overview');

  useEffect(() => {
    fetch('/api/progress')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="skeleton h-10 w-48 rounded-xl" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
        </div>
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  const completionRate = data?.totalTopics ? (data.completedTopics / data.totalTopics) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[--text-primary]">📊 Learning Progress</h1>
        <p className="text-[--text-secondary] text-sm mt-1">Track your journey and see how far you've come</p>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {/* Streak */}
        <div className="glass-card p-5 text-center">
          <div className="text-4xl mb-2" aria-hidden="true">🔥</div>
          <p className="text-3xl font-extrabold" style={{ color: '#ef4444' }}>{data?.streak?.currentStreak ?? 0}</p>
          <p className="text-sm text-[--text-secondary] mt-1">Day Streak</p>
          <p className="text-xs text-[--text-muted] mt-1">Best: {data?.streak?.longestStreak ?? 0} days</p>
        </div>

        {/* Completion */}
        <div className="glass-card p-5 text-center">
          <div className="text-4xl mb-2" aria-hidden="true">✅</div>
          <p className="text-3xl font-extrabold gradient-text">{data?.completedTopics ?? 0}<span className="text-xl text-[--text-muted]">/{data?.totalTopics ?? 0}</span></p>
          <p className="text-sm text-[--text-secondary] mt-1">Topics Completed</p>
          <div className="progress-bar mt-2">
            <div className="progress-fill" style={{ width: `${completionRate}%` }} />
          </div>
        </div>

        {/* Average Score */}
        <div className="glass-card p-5 text-center">
          <div className="text-4xl mb-2" aria-hidden="true">🎯</div>
          <p className="text-3xl font-extrabold" style={{ color: 'var(--accent-400)' }}>{data?.averageScore ?? 0}%</p>
          <p className="text-sm text-[--text-secondary] mt-1">Average Quiz Score</p>
          <p className="text-xs text-[--text-muted] mt-1">{data?.quizHistory?.length ?? 0} quizzes taken</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="glass-card overflow-hidden">
        <div className="flex border-b border-[--bg-border]" role="tablist" aria-label="Progress sections">
          {(['overview', 'topics', 'quizzes'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              id={`tab-${t}`}
              onClick={() => setTab(t)}
              className="flex-1 py-4 text-sm font-medium capitalize transition-all"
              style={{
                color: tab === t ? 'var(--brand-300)' : 'var(--text-secondary)',
                borderBottom: tab === t ? '2px solid var(--brand-500)' : '2px solid transparent',
                background: tab === t ? 'rgba(99,102,241,0.05)' : 'transparent',
              }}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="p-6" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {/* Overview */}
          {tab === 'overview' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[--text-primary]">Weak Areas to Focus On</h2>
              {data?.weakTopics?.length ? (
                <ul className="space-y-2">
                  {data.weakTopics.map((topic, i) => (
                    <li key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--bg-elevated)' }}>
                      <span className="text-[--warn-400]" aria-hidden="true">⚠️</span>
                      <span className="text-sm text-[--text-primary]">{topic}</span>
                      <a
                        href={`/dashboard/learn?topic=${encodeURIComponent(topic)}`}
                        className="ml-auto text-xs text-[--brand-400] hover:text-[--brand-300] underline"
                      >
                        Review
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[--text-secondary] text-sm py-4">
                  {data?.totalTopics ? '🎉 No weak areas — great job!' : '📚 Start learning to see your progress here'}
                </p>
              )}
            </div>
          )}

          {/* Topics */}
          {tab === 'topics' && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-[--text-primary] mb-4">All Topics</h2>
              {data?.recentProgress?.length ? (
                data.recentProgress.map((p) => (
                  <div key={p.id} className="flex items-center gap-4 p-4 rounded-xl" style={{ background: 'var(--bg-elevated)' }}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium text-[--text-primary] truncate">{p.topic}</p>
                        <span className={`badge ${p.status === 'completed' ? 'badge-beginner' : p.status === 'in_progress' ? 'badge-intermediate' : 'badge-advanced'} text-[9px]`}>
                          {p.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <ScoreBar score={p.score} />
                        <span className="text-xs text-[--text-muted] w-10 text-right">{Math.round(p.score)}%</span>
                      </div>
                    </div>
                    <div className="text-right text-xs text-[--text-muted]">
                      <p>{p.interactions} interactions</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[--text-secondary] text-sm py-4">No topics yet. Start learning!</p>
              )}
            </div>
          )}

          {/* Quizzes */}
          {tab === 'quizzes' && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-[--text-primary] mb-4">Quiz History</h2>
              {data?.quizHistory?.length ? (
                data.quizHistory.map((q) => (
                  <div key={q.id} className="flex items-center gap-4 p-4 rounded-xl" style={{ background: 'var(--bg-elevated)' }}>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                      style={{
                        background: q.score >= 80 ? 'rgba(16,185,129,0.15)' : q.score >= 60 ? 'rgba(99,102,241,0.15)' : 'rgba(251,146,60,0.15)',
                        color: q.score >= 80 ? 'var(--accent-400)' : q.score >= 60 ? 'var(--brand-300)' : 'var(--warn-400)',
                      }}>
                      {Math.round(q.score)}%
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[--text-primary] truncate">{q.topic}</p>
                      <p className="text-xs text-[--text-muted] mt-0.5">
                        {q.correctQ}/{q.totalQ} correct · {q.timeTaken}s · <span className="capitalize">{q.difficulty}</span>
                      </p>
                    </div>
                    <p className="text-xs text-[--text-muted]">{new Date(q.createdAt).toLocaleDateString()}</p>
                  </div>
                ))
              ) : (
                <p className="text-[--text-secondary] text-sm py-4">No quizzes taken yet. <a href="/dashboard/quiz" className="text-[--brand-400] underline">Take a quiz!</a></p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
