import { useState } from 'react';
import { formatDuration, pluralize, toPercent } from '../lib/format';
import type { Course, CourseLevel } from '../types';
import { Button } from './ui/Button';

interface CourseCardProps {
  course: Course;
  onOpen?: (courseId: string) => void;
}

const LEVEL_STEPS: Record<CourseLevel, number> = { Beginner: 1, Intermediate: 2, Advanced: 3 };

/** Three small bars, like a signal meter. The word beside it carries the meaning. */
function LevelMeter({ level }: { level: CourseLevel }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={`w-1 rounded-sm ${step <= LEVEL_STEPS[level] ? 'bg-slate-700' : 'bg-slate-300'}`}
            style={{ height: 3 + step * 3 }}
          />
        ))}
      </span>
      {level}
    </span>
  );
}

export function CourseCard({ course, onOpen }: CourseCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  // Everything below is worked out from the lesson counts, so it can never disagree with them.
  const percent = toPercent(course.completedLessons, course.totalLessons);
  const isStarted = course.completedLessons > 0;
  const isFinished = course.totalLessons > 0 && course.completedLessons >= course.totalLessons;
  const isInProgress = isStarted && !isFinished;
  const buttonLabel = isFinished ? 'Review' : isStarted ? 'Continue' : 'Start course';

  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-2">
      {course.coverImage && !imageFailed ? (
        <img
          src={course.coverImage}
          alt=""
          width={640}
          height={360}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="aspect-video w-full rounded-lg object-cover"
        />
      ) : (
        <div className="flex aspect-video w-full items-end rounded-lg bg-pen-900 p-5 text-2xl font-semibold text-white">
          {course.subject}
        </div>
      )}

      <div className="flex flex-1 flex-col p-3 pt-4">
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">{course.batch}</span> · {course.subject}
        </p>
        <h3 className="mt-1 line-clamp-2 text-xl leading-snug font-semibold text-slate-900">
          {course.title}
        </h3>
        {course.instructor && <p className="mt-1 text-slate-600">{course.instructor}</p>}

        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
          <LevelMeter level={course.level} />
          <span>{pluralize(course.totalLessons, 'lesson')}</span>
          <span>{formatDuration(course.durationMins)}</span>
          {course.rating !== undefined && (
            <span>
              <span aria-hidden="true">★</span>
              <span className="sr-only">Rated</span> {course.rating.toFixed(1)}
            </span>
          )}
        </p>

        {/* mt-auto pins this block to the bottom, so buttons line up across a row of cards. */}
        <div className="mt-auto pt-5">
          {isStarted && (
            <div className="mb-4">
              <div
                role="progressbar"
                aria-label={`Progress in ${course.title}`}
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1.5 overflow-hidden rounded-full bg-slate-200"
              >
                <div
                  className={`grow-x h-full rounded-full ${isFinished ? 'bg-emerald-600' : 'bg-pen-600'}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {isFinished
                  ? `All ${pluralize(course.totalLessons, 'lesson')} done`
                  : `${course.completedLessons} of ${pluralize(course.totalLessons, 'lesson')} done`}
              </p>
            </div>
          )}

          {!isFinished && course.nextLesson && (
            <p className="mb-4 text-sm text-slate-600">
              {isStarted ? 'Next' : 'First lesson'}, {formatDuration(course.nextLesson.durationMins)}
              <span className="block text-base font-medium text-slate-900">{course.nextLesson.title}</span>
            </p>
          )}

          {/* Only a course in progress gets the solid button, so one card clearly says "go here". */}
          <Button
            variant={isInProgress ? 'primary' : 'secondary'}
            onClick={() => onOpen?.(course.id)}
            aria-label={`${buttonLabel}: ${course.title}`}
            className="w-full"
          >
            {buttonLabel}
          </Button>
        </div>
      </div>
    </article>
  );
}
