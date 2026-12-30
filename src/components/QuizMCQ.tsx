import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { pluralize } from '../lib/format';
import type { QuizOutcome, QuizQuestion } from '../types';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';

interface QuizMCQProps {
  questions: QuizQuestion[];
  /** When given, a student who got stuck can send the question to a tutor. */
  onAskTutor?: (question: QuizQuestion) => void;
  /** True while the tutor is answering, so a second question cannot get lost. */
  isTutorBusy?: boolean;
}

const MAX_TRIES = 2;
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const OUTCOME_BAR: Record<QuizOutcome, string> = {
  'first-try': 'bg-emerald-600',
  'second-try': 'bg-amber-500',
  missed: 'bg-rose-500',
};

const OUTCOME_TEXT: Record<QuizOutcome, string> = {
  'first-try': 'Right first time',
  'second-try': 'Right on the second try',
  missed: 'Not solved yet',
};

export function QuizMCQ({ questions, onAskTutor, isTutorBusy = false }: QuizMCQProps) {
  // Only set while practising missed questions. Otherwise the round is whatever the parent passes.
  const [practice, setPractice] = useState<QuizQuestion[] | null>(null);
  const round = practice ?? questions;
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [isRevealed, setIsRevealed] = useState(false);
  const [outcomes, setOutcomes] = useState<Record<string, QuizOutcome>>({});

  const cardRef = useRef<HTMLElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  // On a phone the feedback can open below the screen, so bring it into view.
  useEffect(() => {
    if (wrongPicks.length > 0 || isRevealed) {
      feedbackRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [wrongPicks, isRevealed]);

  // A new question starts at its first line, but the page only moves if that line is off screen.
  useEffect(() => {
    const card = cardRef.current;
    if (index > 0 && card && card.getBoundingClientRect().top < 0) card.scrollIntoView();
  }, [index]);

  function startRound(nextPractice: QuizQuestion[] | null) {
    setPractice(nextPractice);
    setIndex(0);
    setSelected(null);
    setWrongPicks([]);
    setIsRevealed(false);
    setOutcomes({});
  }

  if (round.length === 0) {
    return (
      <EmptyState title="No questions yet" description="Practice questions for this lesson will appear here." />
    );
  }

  // Past the last question there is nothing left to show except the result.
  const question = round[index];
  if (!question) {
    return <QuizResult round={round} outcomes={outcomes} onStart={startRound} />;
  }

  function finishQuestion(outcome: QuizOutcome) {
    setOutcomes((prev) => ({ ...prev, [question.id]: outcome }));
    setIsRevealed(true);
  }

  function checkAnswer() {
    if (selected === null) return;
    if (selected === question.correctIndex) {
      finishQuestion(wrongPicks.length === 0 ? 'first-try' : 'second-try');
      return;
    }
    const picks = [...wrongPicks, selected];
    setWrongPicks(picks);
    setSelected(null);
    if (picks.length >= MAX_TRIES) finishQuestion('missed');
  }

  function goNext() {
    setIndex((prev) => prev + 1);
    setSelected(null);
    setWrongPicks([]);
    setIsRevealed(false);
  }

  const outcome = outcomes[question.id];
  const lastWrongPick = wrongPicks[wrongPicks.length - 1];
  const lastMistake = lastWrongPick === undefined ? undefined : question.options[lastWrongPick]?.mistake;
  const isLast = index === round.length - 1;

  return (
    <section ref={cardRef} aria-label="Practice quiz" className="scroll-mt-18 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      {/* One bar per question, coloured by how it went. The text beside it says the same in words. */}
      <div className="flex items-center gap-4">
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {round.map((item, i) => {
            const itemOutcome = outcomes[item.id];
            const color = itemOutcome ? OUTCOME_BAR[itemOutcome] : i === index ? 'bg-slate-500' : 'bg-slate-200';
            return <span key={item.id} className={`h-1.5 flex-1 rounded-full transition-colors ${color}`} />;
          })}
        </div>
        <p className="text-sm text-slate-600 tabular-nums">
          Question {index + 1} of {round.length}
        </p>
      </div>

      <h3 className="mt-5 text-xl leading-snug font-semibold text-slate-900">{question.question}</h3>

      {question.figure && (
        <img src={question.figure.src} alt={question.figure.alt} className="mx-auto mt-4 h-40 w-full object-contain" />
      )}

      <div className="mt-5 space-y-2" role="group" aria-label="Answers">
        {question.options.map((option, i) => {
          const isWrong = wrongPicks.includes(i);
          const isRight = isRevealed && i === question.correctIndex;
          const isSelected = selected === i;

          let look = 'border-slate-300 bg-white hover:border-slate-500';
          let letterLook = 'border-slate-400 text-slate-600';
          if (isRight) {
            look = 'border-emerald-600 bg-emerald-50';
            letterLook = 'border-emerald-700 bg-emerald-700 text-white';
          } else if (isWrong) {
            look = 'border-rose-300 bg-rose-50 text-slate-600';
            letterLook = 'border-rose-700 text-rose-700';
          } else if (isRevealed) {
            look = 'border-slate-200 bg-white text-slate-500';
            letterLook = 'border-slate-300 text-slate-500';
          } else if (isSelected) {
            look = 'border-pen-600 bg-pen-50';
            letterLook = 'border-pen-600 bg-pen-600 text-white';
          }

          return (
            <button
              // Index, not text: two options may read the same. The id remounts the buttons per question.
              key={`${question.id}-${i}`}
              type="button"
              disabled={isRevealed || isWrong}
              aria-pressed={isSelected}
              onClick={() => setSelected(i)}
              className={`flex min-h-13 w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-lg transition-colors ${look}`}
            >
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded border text-sm font-semibold transition-colors ${letterLook}`}
                aria-hidden="true"
              >
                {LETTERS[i]}
              </span>
              <span className="flex-1">{option.text}</span>
              {isRight && <Check className="size-5 text-emerald-700" aria-label="Correct answer" />}
              {isWrong && <X className="size-5 text-rose-700" aria-label="Your wrong answer" />}
            </button>
          );
        })}
      </div>

      {/* Screen readers announce whatever appears in here. */}
      <div ref={feedbackRef} aria-live="polite" className="scroll-mt-18 max-md:scroll-mb-[calc(var(--tab-bar,0px)+9rem)]">
        {(lastMistake || isRevealed) && (
          <div className="mt-5 space-y-2 text-slate-800">
            <p className="text-lg font-semibold text-slate-900">
              {!isRevealed && 'Not quite. You have one more try.'}
              {isRevealed && outcome === 'first-try' && 'Correct.'}
              {isRevealed && outcome === 'second-try' && 'Correct, you fixed it.'}
              {isRevealed && outcome === 'missed' && `The answer is ${question.options[question.correctIndex]?.text}.`}
            </p>
            {lastMistake && outcome !== 'second-try' && <p>{lastMistake}</p>}
            {isRevealed && <p>{question.explanation}</p>}
          </div>
        )}
      </div>

      {/* On phones the buttons stick above the tab bar, always within reach of a thumb. */}
      <div className="mt-6 flex flex-wrap gap-3 max-md:sticky max-md:bottom-[var(--tab-bar,0px)] max-md:-mx-5 max-md:-mb-5 max-md:rounded-b-xl max-md:border-t max-md:border-slate-200 max-md:bg-white max-md:px-5 max-md:py-3">
        {/* One button whose job changes, so keyboard focus stays in place between steps. */}
        <Button className="max-md:grow md:min-w-40" disabled={!isRevealed && selected === null} onClick={isRevealed ? goNext : checkAnswer}>
          {!isRevealed ? 'Check answer' : isLast ? 'See result' : 'Next question'}
        </Button>
        {!isRevealed && wrongPicks.length > 0 && (
          <Button variant="secondary" className="max-md:grow" onClick={() => finishQuestion('missed')}>
            Show answer
          </Button>
        )}
        {isRevealed && outcome !== 'first-try' && onAskTutor && (
          <Button variant="secondary" className="max-md:grow" disabled={isTutorBusy} onClick={() => onAskTutor(question)}>
            Ask the tutor why
          </Button>
        )}
      </div>
    </section>
  );
}

interface QuizResultProps {
  round: QuizQuestion[];
  outcomes: Record<string, QuizOutcome>;
  /** Practise these questions, or null to start over with all of them. */
  onStart: (practice: QuizQuestion[] | null) => void;
}

function QuizResult({ round, outcomes, onStart }: QuizResultProps) {
  // The button that was just pressed is gone, so move focus here. Screen readers then read the result.
  const resultRef = useRef<HTMLElement>(null);
  useEffect(() => resultRef.current?.focus(), []);

  const toPractise = round.filter((question) => outcomes[question.id] !== 'first-try');
  const firstTryCount = round.length - toPractise.length;

  return (
    <section ref={resultRef} tabIndex={-1} aria-label="Quiz result" className="scroll-mt-18 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <p className="text-slate-600">Right first time</p>
      <p className="mt-1 text-5xl font-semibold text-slate-900 tabular-nums">
        {firstTryCount} of {round.length}
      </p>
      <p className="mt-3 text-slate-800">
        {toPractise.length === 0
          ? 'You know this one. Move on to the next lesson.'
          : `Go over ${pluralize(toPractise.length, 'question')} once more while the explanation is fresh.`}
      </p>

      <ol className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
        {round.map((question) => {
          const outcome = outcomes[question.id] ?? 'missed';
          return (
            <li key={question.id} className="py-3">
              <p className="text-slate-900">{question.question}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">
                <span className={`size-2.5 rounded-full ${OUTCOME_BAR[outcome]}`} aria-hidden="true" />
                {OUTCOME_TEXT[outcome]}. Answer: {question.options[question.correctIndex]?.text}
              </p>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-wrap gap-3">
        {toPractise.length > 0 && (
          <Button onClick={() => onStart(toPractise)}>Practise {pluralize(toPractise.length, 'question')}</Button>
        )}
        <Button variant={toPractise.length > 0 ? 'secondary' : 'primary'} onClick={() => onStart(null)}>
          Start over
        </Button>
      </div>
    </section>
  );
}
