import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import type { QuizQuestion } from '../types';
import { QuizMCQ } from './QuizMCQ';

// jsdom has no layout, so it does not provide scrolling.
Element.prototype.scrollIntoView = vi.fn();

afterEach(cleanup);

const questions: QuizQuestion[] = [
  {
    id: 'q1',
    question: '2 + 2?',
    options: [{ text: 'three', mistake: 'One short.' }, { text: 'four' }, { text: 'five', mistake: 'One too many.' }],
    correctIndex: 1,
    explanation: 'Two and two make four.',
    tutorPrompt: 'Why is it four?',
  },
  {
    id: 'q2',
    question: '3 + 3?',
    options: [{ text: 'six' }, { text: 'nine', mistake: 'You multiplied.' }],
    correctIndex: 0,
    explanation: 'Three and three make six.',
    tutorPrompt: 'Why is it six?',
  },
];

const click = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));

test('a wrong answer explains the mistake, then allows one retry without giving the answer away', async () => {
  render(<QuizMCQ questions={questions} />);
  expect(screen.getByRole('button', { name: 'Check answer' })).toHaveProperty('disabled', true);

  await click(/three/);
  await click('Check answer');
  expect(screen.getByText('One short.')).toBeTruthy();
  expect(screen.queryByText('Two and two make four.')).toBeNull();

  await click(/four/);
  await click('Check answer');
  expect(screen.getByText('Correct, you fixed it.')).toBeTruthy();
});

test('two wrong answers reveal the solution and the tutor gets that question', async () => {
  const onAskTutor = vi.fn();
  render(<QuizMCQ questions={questions} onAskTutor={onAskTutor} />);
  await click(/three/);
  await click('Check answer');
  await click(/five/);
  await click('Check answer');
  expect(screen.getByText('The answer is four.')).toBeTruthy();

  await click('Ask the tutor why');
  expect(onAskTutor).toHaveBeenCalledWith(questions[0]);
});

test('the result counts first tries, and practice repeats only the missed question', async () => {
  render(<QuizMCQ questions={questions} />);
  await click(/three/);
  await click('Check answer');
  await click('Show answer');
  await click('Next question');
  await click(/six/);
  await click('Check answer');
  await click('See result');
  expect(screen.getByText('1 of 2')).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Quiz result' }));

  await click('Practise 1 question');
  expect(screen.getByText('Question 1 of 1')).toBeTruthy();
  expect(screen.getByRole('heading', { name: '2 + 2?' })).toBeTruthy();
});

test('questions that load later replace the empty message', () => {
  const { rerender } = render(<QuizMCQ questions={[]} />);
  rerender(<QuizMCQ questions={questions} />);
  expect(screen.getByRole('heading', { name: '2 + 2?' })).toBeTruthy();
});

test('no questions shows a message instead of a blank box', () => {
  render(<QuizMCQ questions={[]} />);
  expect(screen.getByText('No questions yet')).toBeTruthy();
});
