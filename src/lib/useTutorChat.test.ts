import { act, renderHook } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { useTutorChat } from './useTutorChat';

const answer = { source: 'Lesson 1', standard: ['a'], simpler: ['b'], bangla: ['c'] };

test('a failed answer keeps the question, and retry asks it again', async () => {
  const ask = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(answer);
  const { result } = renderHook(() => useTutorChat(ask));

  await act(async () => result.current.send('  Why?  '));
  expect(result.current.status).toBe('error');
  expect(result.current.messages).toHaveLength(1);

  await act(async () => result.current.retry());
  expect(ask).toHaveBeenLastCalledWith('Why?');
  expect(result.current.status).toBe('idle');
  expect(result.current.messages.map((message) => message.role)).toEqual(['user', 'ai']);
});

test('blank questions are ignored', async () => {
  const ask = vi.fn();
  const { result } = renderHook(() => useTutorChat(ask));
  await act(async () => result.current.send('   '));
  expect(ask).not.toHaveBeenCalled();
});

test('a second send before the first answer arrives is ignored, even in the same tick', async () => {
  let resolveAnswer: (value: typeof answer) => void = () => {};
  const ask = vi.fn(() => new Promise<typeof answer>((resolve) => (resolveAnswer = resolve)));
  const { result } = renderHook(() => useTutorChat(ask));

  // A double tap: both calls see the same render, before React updates `status`.
  act(() => {
    result.current.send('First');
    result.current.send('Second');
  });
  expect(ask).toHaveBeenCalledTimes(1);
  expect(result.current.status).toBe('thinking');
  expect(result.current.messages).toHaveLength(1);

  await act(async () => resolveAnswer(answer));
  expect(result.current.status).toBe('idle');
  expect(result.current.messages.map((message) => message.role)).toEqual(['user', 'ai']);

  // Once the answer is in, the next question goes through.
  await act(async () => result.current.send('Third'));
  expect(ask).toHaveBeenCalledTimes(2);
});

test('a double retry asks only once', async () => {
  const ask = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(answer);
  const { result } = renderHook(() => useTutorChat(ask));
  await act(async () => result.current.send('Why?'));
  expect(result.current.status).toBe('error');

  await act(async () => {
    result.current.retry();
    result.current.retry();
  });
  expect(ask).toHaveBeenCalledTimes(2);
  expect(result.current.messages.map((message) => message.role)).toEqual(['user', 'ai']);
});
