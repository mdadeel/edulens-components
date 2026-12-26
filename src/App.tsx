import { useEffect, useState } from 'react';
import { BookOpen, ChartColumn, ListChecks, MessageCircle } from 'lucide-react';
import { AIExplanation } from './components/AIExplanation';
import { CourseCard } from './components/CourseCard';
import { DemoSection } from './components/DemoSection';
import { ProgressTracker } from './components/ProgressTracker';
import { QuizMCQ } from './components/QuizMCQ';
import {
  askMockTutor,
  MOCK_CHAT_MESSAGES,
  MOCK_COURSES,
  MOCK_PROGRESS,
  MOCK_QUIZ_QUESTIONS,
  MOCK_SUGGESTIONS,
} from './data/mockData';
import { isPhone } from './lib/isPhone';
import { useTutorChat } from './lib/useTutorChat';
import type { QuizQuestion } from './types';

const TABS = [
  { id: 'courses', label: 'Courses', Icon: BookOpen },
  { id: 'progress', label: 'Progress', Icon: ChartColumn },
  { id: 'quiz', label: 'Quiz', Icon: ListChecks },
  { id: 'tutor', label: 'Tutor', Icon: MessageCircle },
] as const;

type TabId = (typeof TABS)[number]['id'];

/** The open tab is the part after # in the address, so links and the Back button work. */
function readTab(): TabId {
  return TABS.find((tab) => `#${tab.id}` === window.location.hash)?.id ?? 'courses';
}

export default function App() {
  // The chat lives here, not inside AIExplanation, because the quiz also sends questions to it.
  const chat = useTutorChat(askMockTutor, MOCK_CHAT_MESSAGES);
  const [notice, setNotice] = useState('');
  const [tab, setTab] = useState(readTab);

  useEffect(() => {
    const handleHashChange = () => setTab(readTab());
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // On a phone each tab is its own screen, so it opens at the top. Wider screens are one long page.
  useEffect(() => {
    if (isPhone()) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [tab]);

  function goTo(id: TabId) {
    window.location.hash = id;
    document.getElementById(id)?.scrollIntoView();
  }

  function openCourse(courseId: string) {
    const course = MOCK_COURSES.find((item) => item.id === courseId);
    if (course) setNotice(`"${course.title}" would open here. Lessons are not part of this demo.`);
  }

  function askTutorAbout(question: QuizQuestion) {
    chat.send(question.tutorPrompt);
    goTo('tutor');
  }

  return (
    <>
      <header className="z-10 border-b border-slate-200 bg-white max-md:sticky max-md:top-0">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 sm:px-6 md:py-2">
          <p className="flex min-h-11 items-center gap-2 text-xl font-semibold text-slate-900">
            <img src="/edulens-logo.svg" alt="" className="size-6" />
            EduLens
          </p>
          {/* One nav, two shapes: links in the header, or a tab bar at the bottom of a phone. */}
          <nav
            aria-label="Components"
            className="flex max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:h-(--tab-bar) max-md:border-t max-md:border-slate-200 max-md:bg-white max-md:pb-[env(safe-area-inset-bottom)]"
          >
            {TABS.map(({ id, label, Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={tab === id ? 'true' : undefined}
                className={`flex min-h-11 items-center text-slate-600 hover:text-slate-900 max-md:flex-1 max-md:flex-col max-md:justify-center max-md:gap-1 max-md:text-xs md:px-3 ${
                  tab === id ? 'max-md:font-semibold max-md:text-pen-700' : ''
                }`}
              >
                <Icon className="size-6 md:hidden" aria-hidden="true" />
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-4 sm:px-6 md:space-y-20 md:pt-14 md:pb-20">
        <div className={`max-w-2xl max-md:mb-8 ${tab === 'courses' ? '' : 'max-md:hidden'}`}>
          <h1 className="text-2xl leading-tight font-semibold text-balance text-slate-900 md:text-4xl">
            For a student who is stuck, on a phone, the night before an exam
          </h1>
          <p className="mt-2 text-slate-600 md:mt-3 md:text-lg">
            Four learning components built around one HSC physics chapter. Get a quiz question wrong and send it to the
            tutor to see them work together.
          </p>
        </div>

        <DemoSection
          id="courses"
          isActive={tab === 'courses'}
          title="Course card"
          description="Shows which course to open and what is waiting inside it."
          skeleton="courses"
          empty={{
            title: 'You have not joined a course yet',
            description: 'Pick one for your exam batch and your next lesson will show up here.',
            actionLabel: 'Browse courses',
          }}
          error={{
            title: 'Your courses did not load',
            message: 'Your progress is safe. Check your connection and try again.',
          }}
        >
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {MOCK_COURSES.map((course) => (
              <CourseCard key={course.id} course={course} onOpen={openCourse} />
            ))}
          </div>
          <p
            role="status"
            className="mt-4 min-h-6 text-slate-600 not-empty:max-md:sticky not-empty:max-md:bottom-[calc(var(--tab-bar)+0.75rem)] not-empty:max-md:rounded-lg not-empty:max-md:bg-slate-800 not-empty:max-md:px-4 not-empty:max-md:py-3 not-empty:max-md:text-white"
          >
            {notice}
          </p>
        </DemoSection>

        <DemoSection
          id="progress"
          isActive={tab === 'progress'}
          title="Progress tracker"
          description="How far through the course, how steady the week was, and what comes next."
          skeleton="progress"
          empty={{
            title: 'Nothing to track yet',
            description: 'Finish your first lesson and your chapters and study days will fill in.',
            actionLabel: 'Start first lesson',
          }}
          error={{
            title: 'Your progress did not load',
            message: 'Nothing is lost. We just could not fetch it this time.',
          }}
        >
          <ProgressTracker data={MOCK_PROGRESS} onContinue={() => goTo('quiz')} />
        </DemoSection>

        <div className="grid gap-x-8 gap-y-20 lg:grid-cols-2">
          <DemoSection
            id="quiz"
            isActive={tab === 'quiz'}
            title="Quiz"
            description="Explains the mistake behind a wrong answer, then gives one more try."
            skeleton="quiz"
            empty={{
              title: 'No questions for this lesson yet',
              description: 'Practise with another lesson while these are being written.',
              actionLabel: 'Practise Vectors',
            }}
            error={{
              title: 'The questions did not load',
              message: 'Check your connection and try again.',
            }}
          >
            <QuizMCQ questions={MOCK_QUIZ_QUESTIONS} onAskTutor={askTutorAbout} isTutorBusy={chat.status === 'thinking'} />
          </DemoSection>

          <DemoSection
            id="tutor"
            isActive={tab === 'tutor'}
            title="AI explanation"
            description="One answer, three ways to read it: standard, simpler, or in Bangla."
            skeleton="tutor"
            empty={{
              title: 'No conversation yet',
              description: 'Ask about the part of the lesson that did not make sense.',
              actionLabel: 'Ask a question',
            }}
            error={{
              title: 'The tutor is not reachable',
              message: 'Your earlier questions are saved. Try again in a moment.',
            }}
          >
            <AIExplanation
              topic="Physics 1st Paper, Vectors"
              messages={chat.messages}
              status={chat.status}
              suggestions={MOCK_SUGGESTIONS}
              onSend={chat.send}
              onRetry={chat.retry}
            />
          </DemoSection>
        </div>
      </main>

      <footer className={`border-t border-slate-200 ${tab === 'courses' ? '' : 'max-md:hidden'}`}>
        <p className="mx-auto max-w-6xl px-4 py-6 text-slate-600 sm:px-6">
          Demo for the EduLens frontend internship assessment. Courses, names, ratings and tutor answers are sample data.
        </p>
      </footer>
    </>
  );
}
