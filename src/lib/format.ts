import type { Chapter } from '../types';

/** Turns "8 of 12" into 67. Only a finished course reaches 100. */
export function toPercent(completed: number, total: number): number {
  if (!Number.isFinite(completed) || !Number.isFinite(total) || total <= 0) return 0;
  if (completed >= total) return 100;
  return Math.min(99, Math.max(0, Math.round((completed / total) * 100)));
}

/** Formats minutes for reading: 95 becomes "1h 35m". */
export function formatDuration(mins: number): string {
  if (!Number.isFinite(mins) || mins <= 0) return '0m';
  const rounded = Math.round(mins);
  const hours = Math.floor(rounded / 60);
  const rest = rounded % 60;
  if (hours === 0) return `${rest}m`;
  if (rest === 0) return `${hours}h`;
  return `${hours}h ${rest}m`;
}

/** "1 lesson", "4 lessons" */
export function pluralize(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** Adds up lessons across chapters. */
export function sumLessons(chapters: Chapter[]): { completed: number; total: number } {
  return {
    completed: chapters.reduce((sum, chapter) => sum + chapter.completedLessons, 0),
    total: chapters.reduce((sum, chapter) => sum + chapter.totalLessons, 0),
  };
}
