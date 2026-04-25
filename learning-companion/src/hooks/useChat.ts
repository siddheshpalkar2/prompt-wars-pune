'use client';

import { useState, useCallback } from 'react';
import type { ChatMessage, LearningLevel } from '@/types';

export function useChat(topic: string, level: LearningLevel) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      const userMessage: ChatMessage = {
        role: 'user',
        content,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setLoading(true);
      setError(null);

      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: content,
            topic,
            history: messages.slice(-6),
          }),
        });

        const json = await res.json();
        if (!json.success) throw new Error(json.message);

        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: json.data.response,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to get response');
        setMessages((prev) => prev.slice(0, -1)); // remove the user message on error
      } finally {
        setLoading(false);
      }
    },
    [topic, messages]
  );

  const clearMessages = useCallback(() => setMessages([]), []);

  return { messages, loading, error, sendMessage, clearMessages };
}
