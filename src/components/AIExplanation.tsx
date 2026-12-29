import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp } from 'lucide-react';
import { isPhone } from '../lib/isPhone';
import type { AnswerVersion, ChatMessage, ChatStatus, TutorAnswer } from '../types';
import { Button } from './ui/Button';

interface AIExplanationProps {
  topic: string;
  messages: ChatMessage[];
  status: ChatStatus;
  suggestions?: string[];
  onSend: (question: string) => void;
  onRetry?: () => void;
}

const VERSIONS: { value: AnswerVersion; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'simpler', label: 'Simpler' },
  { value: 'bangla', label: 'বাংলা' },
];

export function AIExplanation({ topic, messages, status, suggestions = [], onSend, onRetry }: AIExplanationProps) {
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const isThinking = status === 'thinking';

  // Bring the newest question to the top, so a long answer is read from its first line.
  // On a phone the page itself scrolls. On wider screens only the message list does.
  useEffect(() => {
    const list = listRef.current;
    const questions = list?.querySelectorAll<HTMLElement>('[data-role="user"]');
    const latest = questions?.[questions.length - 1];
    if (!list || !latest) return;
    if (isPhone()) latest.scrollIntoView();
    else list.scrollTop = latest.offsetTop - 20;
  }, [messages, status]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (input.trim() === '' || isThinking) return;
    onSend(input);
    setInput('');
  }

  // Do not suggest something the student already asked.
  const asked = messages.flatMap((message) => (message.role === 'user' ? [message.text] : []));
  const openSuggestions = suggestions.filter((suggestion) => !asked.includes(suggestion));

  return (
    <section aria-label="Tutor" className="flex h-[var(--chat-height,40rem)] flex-col rounded-xl max-md:h-auto max-md:min-h-[var(--chat-height,40rem)] border border-slate-200 bg-white">
      <header className="border-b border-slate-200 px-4 py-2 sm:px-6 sm:py-3">
        <h3 className="font-semibold text-slate-900">Tutor</h3>
        <p className="text-sm text-slate-600">{topic}</p>
      </header>

      <div
        ref={listRef}
        tabIndex={0}
        role="log"
        aria-label="Conversation"
        className="relative flex-1 space-y-6 [scrollbar-width:thin] md:overflow-y-auto px-4 py-4 -outline-offset-2 sm:px-6"
      >
        {messages.length === 0 && (
          <p className="text-slate-600">Ask about anything in this chapter that did not make sense.</p>
        )}

        {messages.map((message) =>
          message.role === 'user' ? (
            <p
              key={message.id}
              data-role="user"
              className="ml-auto w-fit max-md:scroll-mt-16 max-w-[85%] rounded-xl bg-pen-100 px-4 py-2.5 break-words whitespace-pre-wrap text-slate-900"
            >
              <span className="sr-only">You asked: </span>
              {message.text}
            </p>
          ) : (
            <Answer key={message.id} answer={message.answer} />
          ),
        )}

        {isThinking && (
          <p className="flex h-6 items-center gap-1.5">
            <span className="sr-only">The tutor is writing an answer</span>
            <span className="typing-dot size-2 rounded-full bg-slate-500" />
            <span className="typing-dot size-2 rounded-full bg-slate-500" />
            <span className="typing-dot size-2 rounded-full bg-slate-500" />
          </p>
        )}

        {status === 'error' && (
          <div role="alert">
            <p className="text-slate-900">The answer did not arrive. Your question is still here.</p>
            {onRetry && (
              <Button variant="secondary" onClick={onRetry} className="mt-3">
                Try again
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="rounded-b-xl border-t border-slate-200 bg-white px-4 py-3 max-md:sticky max-md:bottom-[var(--tab-bar,0px)] sm:px-6 sm:py-4">
        {openSuggestions.length > 0 && (
          <ul className="mb-3 max-md:-mx-4 max-md:flex max-md:gap-2 max-md:overflow-x-auto max-md:px-4 max-md:[scrollbar-width:none]">
            {openSuggestions.map((suggestion) => (
              <li key={suggestion} className="max-md:shrink-0">
                <button
                  type="button"
                  disabled={isThinking}
                  onClick={() => onSend(suggestion)}
                  className="min-h-11 w-full rounded py-1.5 text-left leading-snug text-pen-700 underline-offset-4 hover:underline disabled:text-slate-500 max-md:rounded-lg max-md:border max-md:border-slate-300 max-md:px-3 max-md:active:bg-pen-50"
                >
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-label="Your question"
            placeholder="Type your question"
            maxLength={240}
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-400 px-3.5 text-base text-slate-900 placeholder:text-slate-500"
          />
          <Button
            type="submit"
            aria-label="Send question"
            disabled={input.trim() === '' || isThinking}
            className="w-11 shrink-0 px-0!"
          >
            <ArrowUp className="size-5" aria-hidden="true" />
          </Button>
        </form>
        <p className="mt-2 text-sm text-slate-600">The tutor can be wrong. Check it against your textbook.</p>
      </div>
    </section>
  );
}

/** One tutor reply. All three versions arrive together, so switching is instant and works offline. */
function Answer({ answer }: { answer: TutorAnswer }) {
  const [version, setVersion] = useState<AnswerVersion>('standard');
  const [feedback, setFeedback] = useState<'yes' | 'not-yet' | null>(null);

  function handleNotYet() {
    setFeedback('not-yet');
    setVersion('simpler');
  }

  return (
    <div>
      <div role="group" aria-label="How to explain it" className="flex gap-5 border-b border-slate-200">
        {VERSIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={version === value}
            onClick={() => setVersion(value)}
            className={`-mb-px min-h-11 min-w-11 border-b-2 ${
              version === value
                ? 'border-pen-600 font-semibold text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="steady-bold" data-text={label}>
              {label}
            </span>
          </button>
        ))}
      </div>

      {/* Plain text only. React escapes it, so an answer can never inject HTML into the page. */}
      <div lang={version === 'bangla' ? 'bn' : 'en'} className="mt-3 space-y-3 leading-relaxed text-slate-900">
        {answer[version].map((paragraph, i) => (
          // Index, not text: two paragraphs may read the same.
          <p key={`${version}-${i}`}>{paragraph}</p>
        ))}
      </div>

      <p className="mt-3 text-sm text-slate-600">From {answer.source}</p>

      <div className="mt-1 flex min-h-11 flex-wrap items-center gap-x-4 text-sm text-slate-600" aria-live="polite">
        {feedback === null && (
          <>
            <span>Did this make sense?</span>
            <button type="button" onClick={() => setFeedback('yes')} className="min-h-11 min-w-11 px-1 font-semibold text-pen-700 hover:underline">
              Yes
            </button>
            <button type="button" onClick={handleNotYet} className="min-h-11 min-w-11 px-1 font-semibold text-pen-700 hover:underline">
              Not yet
            </button>
          </>
        )}
        {feedback === 'yes' && 'Good. Try a practice question while it is fresh.'}
        {feedback === 'not-yet' && 'Here is a simpler version. You can also read it in Bangla.'}
      </div>
    </div>
  );
}
