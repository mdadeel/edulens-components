import { useRef, useState } from 'react';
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
  // `status` comes from the last render, so two calls in the same tick (a double tap) would both
  // see 'idle'. A ref changes at once, so only one request can be in flight.
  const isAsking = useRef(false);

  async function requestAnswer(question: string) {
    isAsking.current = true;
    setStatus('thinking');
    try {
      const answer = await askTutor(question);
      setMessages((prev) => [...prev, { id: `message-${prev.length}`, role: 'ai', answer }]);
      setStatus('idle');
    } catch {
      setStatus('error'); // the student's question stays on screen, so retry can reuse it
    } finally {
      isAsking.current = false;
    }
  }

  function send(text: string) {
    const question = text.trim();
    if (question === '' || isAsking.current) return;
    setMessages((prev) => [...prev, { id: `message-${prev.length}`, role: 'user', text: question }]);
    void requestAnswer(question);
  }

  function retry() {
    const last = messages[messages.length - 1];
    if (status === 'error' && !isAsking.current && last?.role === 'user') void requestAnswer(last.text);
  }

  return { messages, status, send, retry };
}
