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
