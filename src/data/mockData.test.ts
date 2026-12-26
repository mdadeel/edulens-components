import { expect, test } from 'vitest';
import { askMockTutor, MOCK_QUIZ_QUESTIONS, MOCK_SUGGESTIONS } from './mockData';

test('a word that exists on every JavaScript object still gets a normal answer', async () => {
  const answer = await askMockTutor('constructor');
  expect(answer.source).toBe('Demo tutor, no lesson matched');
});

test('every suggestion and quiz question has a prepared answer', async () => {
  const questions = [...MOCK_SUGGESTIONS, ...MOCK_QUIZ_QUESTIONS.map((question) => question.tutorPrompt)];
  const answers = await Promise.all(questions.map(askMockTutor));
  answers.forEach((answer) => expect(answer.source).toMatch(/^Vectors, lesson/));
});
