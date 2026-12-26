import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import type { ProgressData } from '../types';
import { ProgressTracker } from './ProgressTracker';

afterEach(cleanup);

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
