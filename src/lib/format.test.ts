import { expect, test } from 'vitest';
import { formatDuration, sumLessons, toPercent } from './format';

test('toPercent never returns NaN or leaves 0 to 100', () => {
  expect(toPercent(8, 12)).toBe(67);
  expect(toPercent(3, 0)).toBe(0);
  expect(toPercent(15, 12)).toBe(100);
  expect(toPercent(199, 200)).toBe(99); // not finished yet
  expect(toPercent(200, 200)).toBe(100);
  expect(toPercent(-2, 12)).toBe(0);
});

test('formatDuration drops the empty part', () => {
  expect(formatDuration(45)).toBe('45m');
  expect(formatDuration(60)).toBe('1h');
  expect(formatDuration(95)).toBe('1h 35m');
  expect(formatDuration(-5)).toBe('0m');
});

test('sumLessons adds chapters and handles none', () => {
  expect(sumLessons([])).toEqual({ completed: 0, total: 0 });
  expect(
    sumLessons([
      { title: 'A', completedLessons: 6, totalLessons: 6 },
      { title: 'B', completedLessons: 8, totalLessons: 12 },
    ]),
  ).toEqual({ completed: 14, total: 18 });
});
