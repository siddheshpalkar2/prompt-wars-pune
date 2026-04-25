'use client';

import { useState } from 'react';
import type { QuizQuestion, QuizDifficulty } from '@/types';

type QuizState = 'setup' | 'loading' | 'active' | 'results';

interface QuizSession {
  topic: string;
  difficulty: QuizDifficulty;
  questions: QuizQuestion[];
  userAnswers: (number | null)[];
  startTime: number;
}

const DIFFICULTIES: { value: QuizDifficulty; label: string; desc: string; color: string }[] = [
  { value: 'easy', label: 'Easy', desc: 'Basic concepts', color: 'var(--accent-500)' },
  { value: 'medium', label: 'Medium', desc: 'Apply & analyze', color: 'var(--warn-400)' },
  { value: 'hard', label: 'Hard', desc: 'Expert level', color: '#ef4444' },
];

export default function QuizPage() {
  const [state, setState] = useState<QuizState>('setup');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('medium');
  const [count, setCount] = useState(5);
  const [session, setSession] = useState<QuizSession | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [error, setError] = useState('');
  const [results, setResults] = useState<{ score: number; correct: number; total: number; timeTaken: number } | null>(null);

  async function startQuiz() {
    if (!topic.trim()) return;
    setState('loading');
    setError('');

    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, difficulty, count }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);

      setSession({
        topic: json.data.topic,
        difficulty,
        questions: json.data.questions,
        userAnswers: new Array(json.data.questions.length).fill(null),
        startTime: Date.now(),
      });
      setCurrentQ(0);
      setState('active');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate quiz');
      setState('setup');
    }
  }

  function answerQuestion(answerIndex: number) {
    if (!session) return;
    const newAnswers = [...session.userAnswers];
    newAnswers[currentQ] = answerIndex;
    setSession({ ...session, userAnswers: newAnswers });

    setTimeout(() => {
      if (currentQ < session.questions.length - 1) {
        setCurrentQ(currentQ + 1);
      } else {
        finishQuiz({ ...session, userAnswers: newAnswers });
      }
    }, 800);
  }

  async function finishQuiz(finalSession: QuizSession) {
    const correct = finalSession.questions.filter((q, i) => finalSession.userAnswers[i] === q.correctIndex).length;
    const score = (correct / finalSession.questions.length) * 100;
    const timeTaken = Math.floor((Date.now() - finalSession.startTime) / 1000);

    setResults({ score, correct, total: finalSession.questions.length, timeTaken });
    setState('results');

    // Save to API
    try {
      await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save',
          topic: finalSession.topic,
          difficulty: finalSession.difficulty,
          totalQ: finalSession.questions.length,
          correctQ: correct,
          score,
          timeTaken,
          questions: finalSession.questions.map((q, i) => ({
            question: q.question,
            options: q.options,
            correctIndex: q.correctIndex,
            userAnswer: finalSession.userAnswers[i] ?? undefined,
            isCorrect: finalSession.userAnswers[i] === q.correctIndex,
          })),
        }),
      });
    } catch (e) {
      console.error('Failed to save quiz result:', e);
    }
  }

  // --- SETUP ---
  if (state === 'setup') {
    return (
      <div className="max-w-2xl mx-auto space-y-6 fade-in">
        <div>
          <h1 className="text-2xl font-bold text-[--text-primary]">📝 Quiz Generator</h1>
          <p className="text-[--text-secondary] text-sm mt-1">AI-generated quizzes on any topic</p>
        </div>

        <div className="glass-card p-6 space-y-6">
          <div>
            <label htmlFor="quiz-topic" className="block text-sm font-medium text-[--text-secondary] mb-2">Topic</label>
            <input
              id="quiz-topic"
              type="text"
              className="input-field"
              placeholder="e.g., JavaScript Promises, Python OOP, System Design…"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && startQuiz()}
            />
          </div>

          <div>
            <fieldset>
              <legend className="block text-sm font-medium text-[--text-secondary] mb-2">Difficulty</legend>
              <div className="grid grid-cols-3 gap-3">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    id={`difficulty-${d.value}`}
                    onClick={() => setDifficulty(d.value)}
                    aria-pressed={difficulty === d.value}
                    className="p-4 rounded-xl border text-center transition-all duration-200"
                    style={{
                      background: difficulty === d.value ? `${d.color}18` : 'var(--bg-elevated)',
                      borderColor: difficulty === d.value ? d.color : 'var(--bg-border)',
                    }}
                  >
                    <p className="font-semibold text-sm" style={{ color: difficulty === d.value ? d.color : 'var(--text-primary)' }}>{d.label}</p>
                    <p className="text-xs text-[--text-muted] mt-0.5">{d.desc}</p>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <div>
            <label htmlFor="question-count" className="block text-sm font-medium text-[--text-secondary] mb-2">
              Number of Questions: <span className="text-[--brand-300] font-bold">{count}</span>
            </label>
            <input
              id="question-count"
              type="range"
              min="3"
              max="15"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full accent-[--brand-500]"
              aria-valuemin={3}
              aria-valuemax={15}
              aria-valuenow={count}
            />
            <div className="flex justify-between text-xs text-[--text-muted] mt-1">
              <span>3</span><span>15</span>
            </div>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </div>
          )}

          <button id="start-quiz-btn" onClick={startQuiz} disabled={!topic.trim()} className="btn-primary w-full py-3">
            Generate Quiz →
          </button>
        </div>
      </div>
    );
  }

  // --- LOADING ---
  if (state === 'loading') {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="w-16 h-16 rounded-full border-2 border-[--brand-500] border-t-transparent animate-spin mx-auto mb-4" aria-hidden="true" />
        <p className="text-[--text-primary] font-medium">Generating your quiz…</p>
        <p className="text-[--text-secondary] text-sm mt-1">AI is crafting personalized questions on "{topic}"</p>
      </div>
    );
  }

  // --- ACTIVE QUIZ ---
  if (state === 'active' && session) {
    const q = session.questions[currentQ];
    const userAnswer = session.userAnswers[currentQ];
    const progress = ((currentQ + (userAnswer !== null ? 1 : 0)) / session.questions.length) * 100;

    return (
      <div className="max-w-2xl mx-auto space-y-6 fade-in">
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[--text-secondary]">
              Question <strong className="text-[--text-primary]">{currentQ + 1}</strong> of <strong className="text-[--text-primary]">{session.questions.length}</strong>
            </p>
            <span className={`badge badge-${session.difficulty === 'easy' ? 'beginner' : session.difficulty === 'medium' ? 'intermediate' : 'advanced'}`}>{session.difficulty}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="glass-card p-8">
          <p className="text-sm text-[--text-muted] mb-3 font-medium uppercase tracking-wide">{session.topic}</p>
          <h2 className="text-lg font-semibold text-[--text-primary] mb-6 leading-relaxed">{q.question}</h2>

          <div className="space-y-3" role="group" aria-label="Answer options">
            {q.options.map((opt, i) => {
              let bg = 'var(--bg-elevated)';
              let borderColor = 'var(--bg-border)';
              let textColor = 'var(--text-secondary)';

              if (userAnswer !== null) {
                if (i === q.correctIndex) {
                  bg = 'rgba(16,185,129,0.15)';
                  borderColor = 'var(--accent-500)';
                  textColor = 'var(--accent-400)';
                } else if (i === userAnswer && userAnswer !== q.correctIndex) {
                  bg = 'rgba(239,68,68,0.15)';
                  borderColor = '#ef4444';
                  textColor = '#f87171';
                }
              }

              return (
                <button
                  key={i}
                  id={`option-${i}`}
                  onClick={() => userAnswer === null && answerQuestion(i)}
                  disabled={userAnswer !== null}
                  className="w-full text-left p-4 rounded-xl border transition-all duration-300 flex items-center gap-3"
                  style={{ background: bg, borderColor, color: textColor }}
                  aria-disabled={userAnswer !== null}
                >
                  <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: 'rgba(255,255,255,0.1)' }}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-sm font-medium">{opt}</span>
                  {userAnswer !== null && i === q.correctIndex && <span className="ml-auto text-lg" aria-hidden="true">✓</span>}
                  {userAnswer !== null && i === userAnswer && userAnswer !== q.correctIndex && <span className="ml-auto text-lg" aria-hidden="true">✗</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // --- RESULTS ---
  if (state === 'results' && results && session) {
    const grade = results.score >= 90 ? { label: 'Excellent!', emoji: '🏆', color: 'var(--accent-400)' }
      : results.score >= 70 ? { label: 'Good Job!', emoji: '🎉', color: 'var(--brand-400)' }
      : results.score >= 50 ? { label: 'Keep Practicing', emoji: '💪', color: 'var(--warn-400)' }
      : { label: 'Needs Review', emoji: '📚', color: '#ef4444' };

    return (
      <div className="max-w-2xl mx-auto space-y-6 fade-in">
        <div className="glass-card p-8 text-center">
          <div className="text-6xl mb-4" aria-hidden="true">{grade.emoji}</div>
          <h2 className="text-2xl font-bold" style={{ color: grade.color }}>{grade.label}</h2>
          <p className="text-[--text-secondary] mt-1">{session.topic} · {session.difficulty}</p>

          <div className="text-6xl font-extrabold mt-6" style={{ color: grade.color }}>{Math.round(results.score)}%</div>
          <div className="flex gap-6 justify-center mt-4 text-sm text-[--text-secondary]">
            <span>✓ {results.correct} correct</span>
            <span>✗ {results.total - results.correct} wrong</span>
            <span>⏱ {results.timeTaken}s</span>
          </div>

          <div className="flex gap-3 mt-8 justify-center">
            <button id="retry-quiz-btn" onClick={() => { setState('setup'); setResults(null); }} className="btn-secondary px-6 py-2.5">
              Try Again
            </button>
            <button id="new-quiz-btn" onClick={() => { setState('setup'); setTopic(''); setResults(null); }} className="btn-primary px-6 py-2.5">
              New Quiz
            </button>
          </div>
        </div>

        {/* Question Review */}
        <div className="glass-card p-6">
          <h3 className="font-semibold text-[--text-primary] mb-4">Answer Review</h3>
          <div className="space-y-4">
            {session.questions.map((q, i) => {
              const ua = session.userAnswers[i];
              const correct = ua === q.correctIndex;
              return (
                <div key={i} className="p-4 rounded-xl" style={{ background: 'var(--bg-elevated)', border: `1px solid ${correct ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5" aria-hidden="true">{correct ? '✅' : '❌'}</span>
                    <div>
                      <p className="text-sm font-medium text-[--text-primary]">{q.question}</p>
                      <p className="text-xs text-[--accent-400] mt-1">✓ {q.options[q.correctIndex]}</p>
                      {!correct && ua !== null && (
                        <p className="text-xs text-red-400 mt-0.5">Your answer: {q.options[ua]}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
