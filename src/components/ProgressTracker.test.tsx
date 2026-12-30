import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import type { ProgressData } from '../types';
import { ProgressTracker } from './ProgressTracker';

const data: ProgressData = {
  courseTitle: 'Physics',
  chapters: [],
  streakDays: 1,
  dailyGoalMins: 30,
  lastSevenDays: [{ day: 'Sat', minutes: 29 }],
};

test('a course without chapters is not called finished, and one minute is singular', () => {
  render(<ProgressTracker data={data} />);
  expect(screen.queryByText('Every chapter is finished.')).toBeNull();
  expect(screen.getByText(/^1 more minute today/)).toBeTruthy();
});

test('two chapters with the same title are both listed', () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  const chapters = [
    { title: 'Revision', completedLessons: 2, totalLessons: 2 },
    { title: 'Revision', completedLessons: 0, totalLessons: 3 },
  ];
  render(<ProgressTracker data={{ ...data, chapters }} />);
  expect(screen.getAllByText('Revision')).toHaveLength(2);
  expect(errors.mock.calls.flat().join(' ')).not.toMatch(/same key/);
  errors.mockRestore();
});
