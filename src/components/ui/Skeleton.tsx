interface SkeletonProps {
  /** Which component is loading. Each shape matches the real one, so nothing jumps. */
  variant: 'courses' | 'progress' | 'quiz' | 'tutor';
}

function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />;
}

const CARD = 'rounded-xl border border-slate-200 bg-white';

const SHAPES = {
  courses: (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((card) => (
        <div key={card} className={`${CARD} p-2`}>
          <Block className="aspect-video w-full rounded-lg" />
          <div className="space-y-3 p-3 pt-4">
            <Block className="h-4 w-2/3" />
            <Block className="h-6 w-full" />
            <Block className="h-4 w-4/5" />
            <Block className="mt-6 h-16 w-full" />
            <Block className="h-11 w-full rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  ),
  progress: (
    <div className={`${CARD} grid gap-10 p-5 sm:p-8 lg:grid-cols-2`}>
      <div className="space-y-4">
        <Block className="h-10 w-1/2" />
        <Block className="h-3 w-full" />
        <Block className="h-36 w-full" />
      </div>
      <Block className="h-56 w-full" />
    </div>
  ),
  quiz: (
    <div className={`${CARD} space-y-4 p-5 sm:p-6`}>
      <Block className="h-2 w-full" />
      <Block className="h-14 w-full" />
      {[1, 2, 3, 4].map((option) => (
        <Block key={option} className="h-13 w-full rounded-lg" />
      ))}
      <Block className="h-11 w-32 rounded-lg" />
    </div>
  ),
  tutor: (
    <div className={`${CARD} h-[var(--chat-height,40rem)] overflow-hidden space-y-5 p-5 sm:p-6`}>
      <Block className="ml-auto h-12 w-3/4 rounded-xl" />
      <Block className="h-5 w-full" />
      <Block className="h-5 w-11/12" />
      <Block className="h-5 w-2/3" />
      <Block className="mt-64 h-12 w-full rounded-lg" />
    </div>
  ),
};

export function Skeleton({ variant }: SkeletonProps) {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      {SHAPES[variant]}
    </div>
  );
}
