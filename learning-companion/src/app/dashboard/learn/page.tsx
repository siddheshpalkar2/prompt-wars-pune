'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useChat } from '@/hooks/useChat';
import ReactMarkdown from 'react-markdown';
import type { LearningLevel } from '@/types';

const SUGGESTED_TOPICS = [
  'JavaScript Promises', 'React Hooks', 'Database Indexing',
  'Machine Learning Basics', 'REST API Design', 'CSS Grid Layout',
  'Python Decorators', 'System Design', 'TypeScript Generics',
];

function LearnContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [topic, setTopic] = useState(searchParams.get('topic') ?? '');
  const [inputTopic, setInputTopic] = useState(topic);
  const [inputMessage, setInputMessage] = useState('');
  const [sessionTopic, setSessionTopic] = useState(topic);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, loading, error, sendMessage, clearMessages } = useChat(
    sessionTopic || 'General Learning',
    (user?.learningLevel ?? 'beginner') as LearningLevel
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function startTopic(t: string) {
    clearMessages();
    setSessionTopic(t);
    setInputTopic(t);
    setTopic(t);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!inputMessage.trim() || loading) return;
    const msg = inputMessage;
    setInputMessage('');
    await sendMessage(msg);
  }

  async function handleSuggestedStart(t: string) {
    startTopic(t);
    setTimeout(() => sendMessage(`Explain ${t} to me`), 100);
  }

  return (
    <div className="max-w-5xl mx-auto h-full flex flex-col gap-6">
      {/* Header */}
      <div className="fade-in">
        <h1 className="text-2xl font-bold text-[--text-primary]">🧠 AI Learning Chat</h1>
        <p className="text-[--text-secondary] text-sm mt-1">
          Adaptive explanations tailored to your <span className={`badge badge-${user?.learningLevel} text-[10px] align-middle`}>{user?.learningLevel}</span> level
        </p>
      </div>

      {/* Topic Input */}
      <div className="glass-card p-4">
        <form onSubmit={(e) => { e.preventDefault(); startTopic(inputTopic); }} className="flex gap-3">
          <label htmlFor="topic-input" className="sr-only">Learning topic</label>
          <input
            id="topic-input"
            type="text"
            className="input-field flex-1"
            placeholder="What do you want to learn? (e.g., React Hooks)"
            value={inputTopic}
            onChange={(e) => setInputTopic(e.target.value)}
          />
          <button type="submit" className="btn-primary px-5 whitespace-nowrap">Set Topic</button>
        </form>
        {/* Suggestions */}
        <div className="flex flex-wrap gap-2 mt-3">
          {SUGGESTED_TOPICS.map((t) => (
            <button
              key={t}
              onClick={() => handleSuggestedStart(t)}
              className="text-xs px-3 py-1.5 rounded-full border transition-all hover:border-[--brand-500] hover:text-[--brand-300]"
              style={{ background: 'var(--bg-elevated)', borderColor: 'var(--bg-border)', color: 'var(--text-secondary)' }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="glass-card flex-1 flex flex-col" style={{ minHeight: '60vh' }}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6" aria-live="polite" aria-label="Conversation">
          {messages.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4" aria-hidden="true">🎓</div>
              <p className="text-[--text-secondary] font-medium">
                {sessionTopic ? `Ready to explore "${sessionTopic}"` : 'Set a topic above to begin learning'}
              </p>
              <p className="text-[--text-muted] text-sm mt-2">Ask anything — I'll explain at your level</p>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className={`flex gap-4 fade-in ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {/* Avatar */}
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5"
                  style={{
                    background: msg.role === 'assistant' ? 'var(--gradient-brand)' : 'var(--bg-elevated)',
                    color: msg.role === 'assistant' ? 'white' : 'var(--text-secondary)',
                    border: msg.role === 'user' ? '1px solid var(--bg-border)' : 'none',
                  }}
                  aria-hidden="true"
                >
                  {msg.role === 'assistant' ? '🤖' : (user?.name?.charAt(0) ?? 'U')}
                </div>

                {/* Bubble */}
                <div
                  className={`max-w-[75%] rounded-2xl px-5 py-4 ${msg.role === 'user' ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}
                  style={{
                    background: msg.role === 'user' ? 'rgba(99,102,241,0.15)' : 'var(--bg-elevated)',
                    border: `1px solid ${msg.role === 'user' ? 'rgba(99,102,241,0.3)' : 'var(--bg-border)'}`,
                  }}
                >
                  {msg.role === 'assistant' ? (
                    <div className="markdown-content text-sm">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-sm text-[--text-primary]">{msg.content}</p>
                  )}
                </div>
              </div>
            ))
          )}

          {/* Loading indicator */}
          {loading && (
            <div className="flex gap-4 fade-in">
              <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--gradient-brand)' }} aria-hidden="true">🤖</div>
              <div className="px-5 py-4 rounded-2xl rounded-tl-sm" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--bg-border)' }}>
                <div className="flex gap-1.5 items-center" aria-label="AI is thinking">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-[--brand-400]" style={{ animation: `pulse-ring 1s ease-in-out ${i * 0.2}s infinite` }} aria-hidden="true" />
                  ))}
                </div>
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="text-center text-sm py-3 px-4 rounded-xl" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-[--bg-border] p-4">
          <form onSubmit={handleSend} className="flex gap-3">
            <label htmlFor="message-input" className="sr-only">Your message</label>
            <input
              id="message-input"
              type="text"
              className="input-field flex-1"
              placeholder={sessionTopic ? `Ask about ${sessionTopic}…` : 'Set a topic first, then ask questions…'}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={!sessionTopic || loading}
              aria-label="Type your question"
            />
            <button
              id="send-message-btn"
              type="submit"
              className="btn-primary px-5"
              disabled={!inputMessage.trim() || !sessionTopic || loading}
              aria-label="Send message"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </form>
          <p className="text-xs text-[--text-muted] mt-2">Explanations are adapted to your {user?.learningLevel} level</p>
        </div>
      </div>
    </div>
  );
}

export default function LearnPage() {
  return (
    <Suspense fallback={<div className="skeleton h-96 rounded-2xl" />}>
      <LearnContent />
    </Suspense>
  );
}
