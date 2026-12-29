import { formatDuration, pluralize, sumLessons, toPercent } from '../lib/format';
import type { ProgressData } from '../types';
import { Button } from './ui/Button';

interface ProgressTrackerProps {
  data: ProgressData;
  onContinue?: () => void;
}

const CHART_HEIGHT = 144; // px

export function ProgressTracker({ data, onContinue }: ProgressTrackerProps) {
  const { chapters, lastSevenDays, dailyGoalMins, streakDays } = data;

  const { completed, total } = sumLessons(chapters);
  const percent = toPercent(completed, total);

  // The next milestone is simply the first chapter that is not finished.
  const currentChapter = chapters.find((c) => c.completedLessons < c.totalLessons);

  const weekMinutes = lastSevenDays.reduce((sum, day) => sum + day.minutes, 0);
  const todayMinutes = lastSevenDays[lastSevenDays.length - 1]?.minutes ?? 0;
  const minutesLeft = Math.max(0, dailyGoalMins - todayMinutes);

  // The tallest thing in the chart is the longest day or the goal line, and never 0.
  const chartMax = Math.max(...lastSevenDays.map((day) => day.minutes), dailyGoalMins, 1);

  return (
    <div className="grid gap-10 rounded-xl border border-slate-200 bg-white p-5 sm:p-8 lg:grid-cols-2 lg:gap-14">
      <div className="flex flex-col">
        <p className="text-slate-600">{data.courseTitle}</p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
          <span className="text-5xl font-semibold text-slate-900">{percent}%</span>
          <span className="text-slate-600">
            {completed} of {pluralize(total, 'lesson')} done
          </span>
        </p>

        {/* One bar per chapter. A longer chapter gets a wider bar. */}
        <div
          role="progressbar"
          aria-label={`Progress in ${data.courseTitle}`}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-4 flex gap-1"
        >
          {chapters.map((chapter, i) => (
            <div
              key={i}
              className="h-3 overflow-hidden rounded-sm bg-slate-200"
              style={{ flexGrow: chapter.totalLessons, flexBasis: 0 }}
            >
              <div
                className="grow-x h-full bg-pen-600"
                style={{ width: `${toPercent(chapter.completedLessons, chapter.totalLessons)}%` }}
              />
            </div>
          ))}
        </div>

        <ol className="mt-4 divide-y divide-slate-100">
          {chapters.map((chapter, i) => {
            const isCurrent = chapter === currentChapter;
            return (
              <li
                key={i} // chapter titles are not guaranteed unique
                aria-current={isCurrent ? 'step' : undefined}
                className={`flex justify-between gap-4 py-2 ${isCurrent ? 'font-semibold text-slate-900' : 'text-slate-600'}`}
              >
                <span>{chapter.title}</span>
                <span className="shrink-0 tabular-nums">
                  {chapter.completedLessons} / {chapter.totalLessons}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-6">
          <p className="text-slate-900">
            {currentChapter
              ? `${pluralize(currentChapter.totalLessons - currentChapter.completedLessons, 'lesson')} left to finish ${currentChapter.title}`
              : total > 0
                ? 'Every chapter is finished.'
                : 'No chapters yet.'}
          </p>
          {currentChapter && onContinue && <Button onClick={onContinue}>Continue</Button>}
        </div>
      </div>

      <div className="flex flex-col border-t border-slate-200 pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-14">
        <p className="text-slate-600">Study time, last 7 days</p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
          <span className="text-5xl font-semibold text-slate-900">{formatDuration(weekMinutes)}</span>
          <span className="text-slate-600">{pluralize(streakDays, 'day')} in a row</span>
        </p>

        <div className="relative mt-8">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 border-t border-dashed border-slate-400"
            style={{ top: 24 + CHART_HEIGHT * (1 - dailyGoalMins / chartMax) }}
          />
          <ul className="relative flex justify-between gap-2">
            {lastSevenDays.map((day, index) => {
              const isToday = index === lastSevenDays.length - 1;
              return (
                <li key={day.day} className="flex flex-1 flex-col items-center">
                  <div className="flex w-full flex-col items-center justify-end" style={{ height: CHART_HEIGHT + 24 }}>
                    {/* The white backing keeps the number readable where the goal line crosses it. */}
                    <span className="h-6 bg-white px-1 text-sm text-slate-600 tabular-nums">
                      {day.minutes}
                      <span className="sr-only"> minutes on</span>
                    </span>
                    <div
                      className={`grow-y w-full max-w-8 rounded-t ${isToday ? 'bg-pen-600' : 'bg-pen-200'}`}
                      style={{ height: (day.minutes / chartMax) * CHART_HEIGHT }}
                    />
                  </div>
                  <span
                    className={`w-full border-t border-slate-300 pt-2 text-center text-sm ${isToday ? 'font-semibold text-slate-900' : 'text-slate-600'}`}
                  >
                    {isToday ? 'Today' : day.day}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="mt-auto pt-6 text-slate-900">
          {minutesLeft > 0
            ? `${pluralize(minutesLeft, 'more minute')} today reaches your ${dailyGoalMins}-minute goal.`
            : `You reached your ${dailyGoalMins}-minute goal today.`}
          <span className="block text-sm text-slate-600">Bars show minutes. The dashed line is your goal.</span>
        </p>
      </div>
    </div>
  );
}
