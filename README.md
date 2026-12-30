# EduLens learning components

Four reusable React components for a student who is stuck, on a phone, the night before an exam. Built for the EduLens Frontend Engineer Intern assessment.

![Desktop view of all four components](docs/screenshots/desktop.png)

On a phone it works like an app, with a tab bar and one screen per tab:

| Courses | Quiz | Tutor in Bangla |
| :---: | :---: | :---: |
| ![Course card on a phone](docs/screenshots/courses-mobile.jpg) | ![A wrong answer with the reason behind it](docs/screenshots/quiz-mobile.jpg) | ![The same tutor answer in Bangla](docs/screenshots/tutor-bangla-mobile.jpg) |

## Try this first

1. Get a quiz question wrong. The quiz explains the mistake behind *that* option and gives one more try.
2. Press **Show answer**, then **Ask the tutor why**. The question goes to the tutor.
3. Under the answer, press **Not yet**, or switch to **বাংলা**.
4. Use the Normal / Loading / Empty / Error switch above any component.

## Setup

Needs Node 22.22.2, 24.15 or newer (`nvm use` reads `.nvmrc`).

```bash
npm install
npm run dev        # start the demo
npm test           # run the tests
npm run lint       # ESLint
npm run typecheck  # TypeScript, no output files
npm run build      # type-check and build
```

## Components

| Component | Props | What it does |
| :--- | :--- | :--- |
| `CourseCard` | `course`, `onOpen?` | Exam batch, cover, level, progress and the name of the next lesson. The button reads Start course, Continue or Review. |
| `ProgressTracker` | `data`, `onContinue?` | A bar split by chapter, the next milestone, and seven days of study against a daily goal. |
| `QuizMCQ` | `questions`, `onAskTutor?`, `isTutorBusy?` | Feedback written for each wrong option, one retry, a result list, and practice for missed questions only. |
| `AIExplanation` | `topic`, `messages`, `status`, `suggestions?`, `onSend`, `onRetry?` | A chat where each answer comes in standard, simpler and Bangla versions. |

Shared pieces in `src/components/ui`: `Button`, `Skeleton`, `EmptyState`, `ErrorState`.

## Folder structure

```text
src/
├── App.tsx                 Demo page. Connects the quiz to the tutor.
├── types.ts                The shape of all data
├── test-setup.ts           Shared test stubs for jsdom (scrolling, screen size)
├── data/mockData.ts        Sample data and a stand-in for the tutor API
├── lib/
│   ├── format.ts           Percent, duration and plural helpers
│   ├── isPhone.ts          Is the screen below 768px?
│   └── useTutorChat.ts     Holds one conversation: messages, status, send, retry
└── components/
    ├── CourseCard.tsx
    ├── ProgressTracker.tsx
    ├── QuizMCQ.tsx
    ├── AIExplanation.tsx
    ├── DemoSection.tsx     Demo page only: the state switch
    └── ui/
```

## Development

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Vite dev server with hot reload |
| `npm test` | Vitest once, in jsdom. `npx vitest` watches instead. |
| `npm run lint` | ESLint: TypeScript rules and the React Hooks rules |
| `npm run typecheck` | `tsc --noEmit` over `src` and `vite.config.ts` |
| `npm run build` | Type check, then a production build in `dist/` |
| `npm run preview` | Serve the built `dist/` |

Tests sit next to the code they test (`CourseCard.test.tsx` beside `CourseCard.tsx`) and check behaviour a student would notice, not markup. Shared jsdom stubs live in `src/test-setup.ts`.

GitHub Actions runs lint, type check, tests and build on Node 22 and 24 for every push and pull request to `main` (`.github/workflows/ci.yml`). Dependabot proposes dependency updates. See [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

The project reads no environment variables, so there is no `.env` file to set up.

## Where the patterns come from

The content is for students in Bangladesh. The interface follows patterns from learning products used worldwide, checked in December 2026.

| Pattern in this project | Seen in |
| :--- | :--- |
| Cover image with nothing on top of it, inset in the card. Details in small plain text with a ★ rating. | [Coursera catalogue](https://www.coursera.org/courses?query=physics) |
| Option letter in a box that fills when you select it. The main button stays in one place while its job changes. | [Khan Academy exercise](https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:quadratic-functions-equations/x2f8bb11595b61c86:intro-parabolas/e/interpret-quadratic-graph) |
| A wrong answer says "not quite" and invites another try instead of revealing the answer. | Same Khan Academy exercise |
| Course progress shown as a total and then unit by unit. | [Khan Academy help center](https://support.khanacademy.org/hc/en-us/articles/48487691680653-Update-See-your-course-progress-at-a-glance-in-Khan-Academy-Reimagined) |
| The streak and the daily goal are separate, so a short study day still counts. | [Duolingo blog](https://blog.duolingo.com/improving-the-streak/) |
| A drawing for each topic instead of stock photos. | [Brilliant topics](https://brilliant.org/courses/) |

My own additions: a written reason for each wrong option, a limit of two tries, practising only missed questions, sending a missed question to the tutor, and one answer in three versions.

## Design decisions

**Why these four.** They cover showing data, showing progress, taking input, and AI help, which is the centre of EduLens. I skipped the roadmap and resource list to give these four more care.

**One retry before the answer.** Showing the answer straight away ends the thinking. Khan Academy handles it the same way. I stop at two tries so nobody guesses through all four options.

**Feedback for each wrong option.** Choosing 7 N for "3 N and 4 N at right angles" means the student added them. Saying so helps more than a general explanation.

**Bangla on every answer.** Many students here learn physics in Bangla but meet the terms in English. Reading both side by side helps.

**A short day keeps the streak.** Duolingo used to require the full daily goal for a streak. After separating the two, it reported over 40% more learners on streaks of 7 days or longer.

**Counts, not percentages.** Data holds "8 of 12 lessons" and the percentage is calculated. Stored separately, the two could disagree.

**Below 768px it behaves like an app.** The menu becomes a bottom tab bar, each tab is its own screen, and the quiz button and chat box stay above it. The open tab is kept in the address (`#quiz`), so the Back button works without a router.

**Bold text never moves anything.** Selected labels turn bold, and bold letters are wider. An invisible bold copy keeps that space reserved from the start.

**One solid button per list.** Only the course in progress gets it, so the next step is obvious.

**Covers are diagrams from the lesson.** They are SVG files of about 1 KB each, which matters on a slow connection.

**Loading, empty and error are separate.** Each needs a different response from the student: wait, start something, or try again.

**Accessibility.** Real buttons, visible focus, 44px touch targets on phones, results announced to screen readers, reduced motion respected, and no meaning carried by colour alone.

**Safety.** Tutor answers are rendered as plain text, so they cannot inject HTML. There are no keys or secrets in the project.

## Assumptions

- Courses, teachers, ratings, progress and tutor answers are sample data.
- There is no live AI. The tutor has prepared answers for the Vectors chapter and says so when asked anything else.
- The logo is a placeholder, not the official EduLens mark.
- The quiz checks answers in the browser. A graded quiz would check them on the server.

## What I would do next

- Replace `askMockTutor` and the mock data with real API calls.
- Stream tutor answers as they are written.
- Save quiz results, and bring missed questions back a few days later.
- Translate the whole interface to Bangla, not only the answers.

## Built with

React 19, TypeScript, Tailwind CSS 4, Vite, Vitest, ESLint. I used AI tools while building this.
