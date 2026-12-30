import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import type { ChatMessage } from '../types';
import { AIExplanation } from './AIExplanation';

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

test('two identical paragraphs are both shown', () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  const repeated: ChatMessage[] = [
    { id: 'a', role: 'ai', answer: { source: 'Lesson 1', standard: ['Same.', 'Same.'], simpler: ['Easy.'], bangla: ['সহজ।'] } },
  ];
  render(<AIExplanation topic="Vectors" messages={repeated} status="idle" onSend={vi.fn()} />);
  expect(screen.getAllByText('Same.')).toHaveLength(2);
  expect(errors.mock.calls.flat().join(' ')).not.toMatch(/same key/);
  errors.mockRestore();
});
