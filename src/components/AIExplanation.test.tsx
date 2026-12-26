import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import type { ChatMessage } from '../types';
import { AIExplanation } from './AIExplanation';

// jsdom has no screen size, so act like a laptop.
window.matchMedia = vi.fn().mockReturnValue({ matches: false });

afterEach(cleanup);

const messages: ChatMessage[] = [
  { id: 'q', role: 'user', text: 'Why?' },
  { id: 'a', role: 'ai', answer: { source: 'Lesson 1', standard: ['<img src=x>'], simpler: ['Easy.'], bangla: ['সহজ।'] } },
];

test('HTML in an answer is shown as text, never as an element', () => {
  const { container } = render(<AIExplanation topic="Vectors" messages={messages} status="idle" onSend={vi.fn()} />);
  expect(screen.getByText('<img src=x>')).toBeTruthy();
  expect(container.querySelector('img')).toBeNull();
});

test('"Not yet" switches to the simpler version', async () => {
  render(<AIExplanation topic="Vectors" messages={messages} status="idle" onSend={vi.fn()} />);
  await userEvent.click(screen.getByRole('button', { name: 'Not yet' }));
  expect(screen.getByText('Easy.')).toBeTruthy();
});
