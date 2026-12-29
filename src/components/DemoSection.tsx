import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { DemoState } from '../types';
import { EmptyState } from './ui/EmptyState';
import { ErrorState } from './ui/ErrorState';
import { Skeleton } from './ui/Skeleton';

interface DemoSectionProps {
  id: string;
  /** Phones show one section at a time, like tabs in an app. Wider screens show all of them. */
  isActive: boolean;
  title: string;
  description: string;
  skeleton: 'courses' | 'progress' | 'quiz' | 'tutor';
  empty: { title: string; description: string; actionLabel: string };
  error: { title: string; message: string };
  children: ReactNode;
}

const STATES: { value: DemoState; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'loading', label: 'Loading' },
  { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Error' },
];

/** Demo page only: shows one component and lets a reviewer switch between its four states. */
export function DemoSection({ id, isActive, title, description, skeleton, empty, error, children }: DemoSectionProps) {
  const [state, setState] = useState<DemoState>('normal');
  const reloadTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Stop a pending reload when the section goes away.
  useEffect(() => () => clearTimeout(reloadTimer.current), []);

  // Acts like a real request: loading first, then the content. A second press starts the wait again.
  function reload() {
    clearTimeout(reloadTimer.current);
    setState('loading');
    reloadTimer.current = setTimeout(() => setState((current) => (current === 'loading' ? 'normal' : current)), 900);
  }

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`min-w-0 max-md:scroll-mt-20 md:scroll-mt-6 ${isActive ? '' : 'max-md:hidden'}`}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 md:mb-5">
        <div className="max-w-xl">
          <h2 id={`${id}-title`} className="text-2xl font-semibold text-slate-900">
            {title}
          </h2>
          <p className="mt-1 text-slate-600 max-md:hidden">{description}</p>
        </div>
        <div role="group" aria-label={`${title} state`} className="grid grid-cols-4 rounded-lg border border-slate-300 max-md:w-full">
          {STATES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={state === value}
              onClick={() => setState(value)}
              className={`min-h-11 rounded-md px-3 text-sm md:min-h-9 ${
                state === value ? 'bg-slate-800 font-semibold text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="steady-bold" data-text={label}>
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {state === 'loading' && <Skeleton variant={skeleton} />}
      {state === 'empty' && <EmptyState {...empty} onAction={reload} />}
      {state === 'error' && <ErrorState {...error} onRetry={reload} />}
      {/* Hidden instead of removed, so a half-finished quiz survives a look at another state. */}
      <div hidden={state !== 'normal'}>{children}</div>
    </section>
  );
}
