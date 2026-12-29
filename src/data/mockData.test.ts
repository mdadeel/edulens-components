import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { askMockTutor, MOCK_QUIZ_QUESTIONS, MOCK_SUGGESTIONS } from './mockData';

// askMockTutor waits 900 ms like a real request; fake timers skip the wait.
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

async function ask(question: string) {
  const pending = askMockTutor(question);
  await vi.runAllTimersAsync();
  return pending;
}

test('a word that exists on every JavaScript object still gets a normal answer', async () => {
  const answer = await ask('constructor');
  expect(answer.source).toBe('Demo tutor, no lesson matched');
});

test('every suggestion and quiz question has a prepared answer', async () => {
  const questions = [...MOCK_SUGGESTIONS, ...MOCK_QUIZ_QUESTIONS.map((question) => question.tutorPrompt)];
  const pending = Promise.all(questions.map(askMockTutor));
  await vi.runAllTimersAsync();
  const answers = await pending;
  answers.forEach((answer) => expect(answer.source).toMatch(/^Vectors, lesson/));
});

test('every quiz question has 2 to 6 options, a valid correct answer, and a reason for each wrong one', () => {
  expect(MOCK_QUIZ_QUESTIONS.length).toBeGreaterThan(0);
  for (const question of MOCK_QUIZ_QUESTIONS) {
    // QuizMCQ has letters A to F, so more than six options would show a blank letter.
    expect(question.options.length).toBeGreaterThanOrEqual(2);
    expect(question.options.length).toBeLessThanOrEqual(6);
    expect(Number.isInteger(question.correctIndex)).toBe(true);
    expect(question.options[question.correctIndex]).toBeDefined();
    question.options.forEach((option, i) => {
      if (i !== question.correctIndex) expect(option.mistake, `${question.id} option ${i}`).toBeTruthy();
    });
  }
});

test('quiz question ids are unique', () => {
  const ids = MOCK_QUIZ_QUESTIONS.map((question) => question.id);
  expect(new Set(ids).size).toBe(ids.length);
});
