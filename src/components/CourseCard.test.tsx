import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import type { Course } from '../types';
import { CourseCard } from './CourseCard';

const base: Course = {
  id: 'vectors',
  title: 'Vectors',
  subject: 'Physics',
  batch: 'HSC 2027',
  level: 'Intermediate',
  coverImage: '/images/cover-vectors.svg',
  totalLessons: 12,
  completedLessons: 0,
  durationMins: 95,
  nextLesson: { title: 'Crossing a river', durationMins: 9 },
};

const course = (overrides: Partial<Course>): Course => ({ ...base, ...overrides });

test('a course not started offers to start, with the first lesson and no progress bar', () => {
  render(<CourseCard course={base} />);
  expect(screen.getByRole('button', { name: 'Start course: Vectors' })).toBeTruthy();
  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(screen.getByText(/^First lesson, 9m/)).toBeTruthy();
  expect(screen.getByText('Crossing a river')).toBeTruthy();
});

test('a course in progress offers to continue and shows rounded progress and the next lesson', () => {
  render(<CourseCard course={course({ completedLessons: 8 })} />);
  expect(screen.getByRole('button', { name: 'Continue: Vectors' })).toBeTruthy();
  expect(screen.getByRole('progressbar', { name: 'Progress in Vectors' }).getAttribute('aria-valuenow')).toBe('67');
  expect(screen.getByText('8 of 12 lessons done')).toBeTruthy();
  expect(screen.getByText(/^Next, 9m/)).toBeTruthy();
});

test('a finished course offers a review, shows 100% and hides the next lesson', () => {
  render(<CourseCard course={course({ completedLessons: 12 })} />);
  expect(screen.getByRole('button', { name: 'Review: Vectors' })).toBeTruthy();
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100');
  expect(screen.getByText('All 12 lessons done')).toBeTruthy();
  expect(screen.queryByText('Crossing a river')).toBeNull();
});

test('the button reports which course to open', async () => {
  const onOpen = vi.fn();
  render(<CourseCard course={base} onOpen={onOpen} />);
  await userEvent.click(screen.getByRole('button'));
  expect(onOpen).toHaveBeenCalledWith('vectors');
});

test('a cover that fails to load is replaced by the subject', () => {
  const { container } = render(<CourseCard course={base} />);
  const image = container.querySelector('img');
  expect(image?.getAttribute('src')).toBe('/images/cover-vectors.svg');
  expect(screen.getAllByText('Physics', { exact: false })).toHaveLength(1);

  fireEvent.error(image!);
  expect(container.querySelector('img')).toBeNull();
  // Once in the fallback cover and once in the "batch · subject" line.
  expect(screen.getAllByText('Physics', { exact: false })).toHaveLength(2);
});

test('optional details appear only when given', () => {
  const { rerender } = render(<CourseCard course={base} />);
  expect(screen.queryByText('Rated')).toBeNull();

  rerender(<CourseCard course={course({ rating: 4.8, instructor: 'Rafiqul Islam' })} />);
  expect(screen.getByText('Rated')).toBeTruthy();
  expect(screen.getByText('4.8', { exact: false })).toBeTruthy();
  expect(screen.getByText('Rafiqul Islam')).toBeTruthy();
});

test('one lesson is singular', () => {
  render(<CourseCard course={course({ totalLessons: 1, completedLessons: 1 })} />);
  expect(screen.getByText('All 1 lesson done')).toBeTruthy();
});
