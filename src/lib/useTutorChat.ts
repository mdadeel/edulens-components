import { useState } from 'react';
import type { ChatMessage, ChatStatus, TutorAnswer } from '../types';

/**
 * Holds one tutor conversation. It lives outside AIExplanation so that other
 * parts of the page (the quiz) can also ask a question.
 *
 * `askTutor` is any function that returns an answer later. Today it is a mock,
 * in production it would call the backend.
 */
export function useTutorChat(
  askTutor: (question: string) => Promise<TutorAnswer>,
  initialMessages: ChatMessage[] = [],
) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [status, setStatus] = useState<ChatStatus>('idle');

  async function requestAnswer(question: string) {
    setStatus('thinking');
    try {
      const answer = await askTutor(question);
      setMessages((prev) => [...prev, { id: `message-${prev.length}`, role: 'ai', answer }]);
      setStatus('idle');
    } catch {
      setStatus('error'); // the student's question stays on screen, so retry can reuse it
    }
  }

  function send(text: string) {
    const question = text.trim();
    if (question === '' || status === 'thinking') return;
    setMessages((prev) => [...prev, { id: `message-${prev.length}`, role: 'user', text: question }]);
    void requestAnswer(question);
  }

  function retry() {
    const last = messages[messages.length - 1];
    if (status === 'error' && last?.role === 'user') void requestAnswer(last.text);
  }

  return { messages, status, send, retry };
}
