// \u00a0 is a space that never breaks across lines. It keeps "80 m" together on a phone.
import type { ChatMessage, Course, ProgressData, QuizQuestion, TutorAnswer } from '../types';

/**
 * Demo data for a student in Bangladesh. Names and ratings are made up.
 * With a real API, only this folder changes. The components stay the same.
 */
export const MOCK_COURSES: Course[] = [
  {
    id: 'hsc-physics-vectors',
    title: 'Vectors: resolution and relative motion',
    subject: 'Physics 1st Paper',
    batch: 'HSC 2027',
    level: 'Intermediate',
    instructor: 'Rafiqul Islam',
    rating: 4.8,
    coverImage: '/images/cover-vectors.svg',
    totalLessons: 12,
    completedLessons: 8,
    durationMins: 110,
    nextLesson: { title: 'Crossing a river with a current', durationMins: 9 },
  },
  {
    id: 'english-conditionals',
    title: 'Conditional sentences, one rule at a time',
    subject: 'English 2nd Paper',
    batch: 'HSC 2027',
    level: 'Beginner',
    instructor: 'Nusrat Jahan',
    rating: 4.9,
    coverImage: '/images/cover-conditionals.svg',
    totalLessons: 8,
    completedLessons: 0,
    durationMins: 60,
    nextLesson: { title: 'What "if" really promises', durationMins: 6 },
  },
  {
    id: 'ssc-math-quadratics',
    title: 'Quadratic equations and their graphs',
    subject: 'Higher Math',
    batch: 'SSC 2027',
    level: 'Advanced',
    instructor: 'Tanvir Ahmed',
    rating: 4.7,
    coverImage: '/images/cover-quadratics.svg',
    totalLessons: 10,
    completedLessons: 10,
    durationMins: 95,
  },
];

export const MOCK_PROGRESS: ProgressData = {
  courseTitle: 'HSC Physics 1st Paper',
  chapters: [
    { title: 'Physical World and Measurement', completedLessons: 6, totalLessons: 6 },
    { title: 'Vectors', completedLessons: 8, totalLessons: 12 },
    { title: 'Dynamics', completedLessons: 0, totalLessons: 10 },
    { title: 'Newtonian Mechanics', completedLessons: 0, totalLessons: 12 },
  ],
  streakDays: 6,
  dailyGoalMins: 30,
  lastSevenDays: [
    { day: 'Sun', minutes: 0 },
    { day: 'Mon', minutes: 25 },
    { day: 'Tue', minutes: 40 },
    { day: 'Wed', minutes: 32 },
    { day: 'Thu', minutes: 50 },
    { day: 'Fri', minutes: 35 },
    { day: 'Sat', minutes: 12 },
  ],
};

export const MOCK_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'perpendicular-forces',
    question: 'Forces of 3 N and 4 N act on a point at right angles. What is their resultant?',
    options: [
      { text: '1 N', mistake: 'You subtracted. That works only when the forces pull in opposite directions.' },
      { text: '5 N' },
      { text: '7 N', mistake: 'You added them. That works only when the forces pull in the same direction.' },
      { text: '12 N', mistake: 'You multiplied. A resultant can never be larger than the two forces added together.' },
    ],
    correctIndex: 1,
    explanation: 'At right angles the two forces form the sides of a right triangle, and the resultant is its longest side: √(3² + 4²) = √25 = 5 N.',
    tutorPrompt: 'Why do 3 N and 4 N at right angles give 5 N and not 7 N?',
  },
  {
    id: 'horizontal-component',
    question: 'A 10 N force pulls a box at 60° above the ground. How much of it pulls the box forward?',
    figure: {
      src: '/images/quiz-force.svg',
      alt: 'A box on the ground with a 10 newton force pulling up and to the right, 60 degrees above the horizontal.',
    },
    options: [
      { text: '8.7 N', mistake: 'That is 10 sin 60°, the part that lifts the box. Forward is the side touching the angle.' },
      { text: '10 N', mistake: 'That is the whole force. Some of it is lifting the box, so less is left to pull forward.' },
      { text: '5 N' },
      { text: '20 N', mistake: 'You divided by cos 60°. A part of a force can never be bigger than the force itself.' },
    ],
    correctIndex: 2,
    explanation: 'The forward part sits next to the angle, so it uses cosine: 10 × cos 60° = 10 × 0.5 = 5 N.',
    tutorPrompt: 'How do I know when to use sin and when to use cos for a component?',
  },
  {
    id: 'river-crossing',
    question: 'A boat points straight across an 80\u00a0m river at 4 m/s. The current flows at 3 m/s. How long does the crossing take?',
    figure: {
      src: '/images/quiz-river.svg',
      alt: 'A river 80 metres wide. The boat heads straight across at 4 metres per second while the current flows sideways at 3 metres per second.',
    },
    options: [
      { text: '16 s', mistake: 'You used the combined speed, 5 m/s. The boat also travels a longer slanted path, so 80 m is the wrong distance for that speed.' },
      { text: '20 s' },
      { text: '26.7 s', mistake: 'You divided by the current. The current only pushes the boat sideways, not across.' },
      { text: '11.4 s', mistake: 'You added the speeds to get 7 m/s. They point in different directions, so they do not simply add.' },
    ],
    correctIndex: 1,
    explanation: 'Only the speed pointing across the river gets the boat across: 80 ÷ 4 = 20 s. During that time the current carries it 60 m downstream.',
    tutorPrompt: 'Why does the current not change how long it takes to cross the river?',
  },
  {
    id: 'dot-product-zero',
    question: 'Two vectors are not zero, but A · B = 0. What is the angle between them?',
    options: [
      { text: '0°', mistake: 'At 0° the vectors point the same way, and the dot product is at its largest.' },
      { text: '45°', mistake: 'cos 45° is about 0.71, so the dot product would still be more than zero.' },
      { text: '180°', mistake: 'cos 180° is −1, so the dot product would be negative, not zero.' },
      { text: '90°' },
    ],
    correctIndex: 3,
    explanation: 'A · B = AB cos θ. If A and B are not zero, then cos θ must be zero, which means θ = 90°.',
    tutorPrompt: 'What does it mean when a dot product is zero?',
  },
];

const FIRST_QUESTION = 'Why do we split a vector into x and y parts?';

export const MOCK_SUGGESTIONS: string[] = [
  'How do I know when to use sin and when to use cos for a component?',
  'What does it mean when a dot product is zero?',
];

const TUTOR_ANSWERS: Record<string, TutorAnswer> = {
  [FIRST_QUESTION]: {
    source: 'Vectors, lesson 6: Resolving a vector',
    standard: [
      'Two slanted arrows are hard to add. Two numbers are easy to add.',
      'So we rewrite each slanted vector as a sideways part and an upward part. All the sideways parts add as plain numbers, and so do the upward parts.',
      'At the end, Pythagoras joins the two totals back into one vector.',
    ],
    simpler: [
      'Say your friend’s house is diagonally across a field. You could tell someone "300 steps east, then 400 steps north".',
      'You split one slanted walk into two straight ones. That is all resolving a vector is.',
    ],
    bangla: [
      'দুটি তির্যক তীর সরাসরি যোগ করা কঠিন, কিন্তু দুটি সংখ্যা যোগ করা সহজ।',
      'তাই প্রতিটি ভেক্টরকে আমরা অনুভূমিক (x) ও উল্লম্ব (y) অংশে ভাগ করি। এরপর সব x অংশ আলাদা এবং সব y অংশ আলাদা যোগ করি।',
      'শেষে পিথাগোরাসের সূত্র দিয়ে দুটি যোগফল মিলিয়ে লব্ধি ভেক্টর পাই।',
    ],
  },
  'Why do 3 N and 4 N at right angles give 5 N and not 7 N?': {
    source: 'Vectors, lesson 4: Adding vectors',
    standard: [
      'You get 7 N only when both forces pull the same way, because then all of each force helps the other.',
      'At right angles, neither force helps the other. Draw 3 N to the right, then 4 N up from its tip. The resultant is the straight line from start to finish.',
      'That line is the longest side of a right triangle: √(3² + 4²) = 5 N.',
    ],
    simpler: [
      'Walk 3 steps right, then 4 steps up. You walked 7 steps, but you are only 5 steps from where you started.',
      'The resultant is how far you ended up, not how much you walked.',
    ],
    bangla: [
      'দুটি বল একই দিকে কাজ করলেই কেবল লব্ধি ৭ N হয়।',
      'এখানে বল দুটি পরস্পর লম্ব, তাই এরা একটি সমকোণী ত্রিভুজের দুই বাহু তৈরি করে। লব্ধি হলো সেই ত্রিভুজের অতিভুজ।',
      'তাই লব্ধি = √(৩² + ৪²) = √২৫ = ৫ N।',
    ],
  },
  'How do I know when to use sin and when to use cos for a component?': {
    source: 'Vectors, lesson 7: Components with angles',
    standard: [
      'Look at where the angle is drawn. The part that touches the angle uses cos. The part across from the angle uses sin.',
      'When the angle is measured from the ground, the ground part touches it, so horizontal is F\u00a0cos\u00a0θ and vertical is F\u00a0sin\u00a0θ.',
      'If the angle is measured from the vertical instead, the two swap. So check the drawing before you write anything.',
    ],
    simpler: [
      'Put your finger on the angle and close the gap to one side. The side you close onto is cos.',
      'The other side is sin.',
    ],
    bangla: [
      'কোণটি কোথা থেকে মাপা হয়েছে, আগে সেটি দেখো। যে অংশ কোণের সাথে লেগে থাকে সেটি cos, আর বিপরীত অংশটি sin।',
      'কোণ যদি ভূমির সাথে হয়, তাহলে অনুভূমিক অংশ F\u00a0cos\u00a0θ এবং উল্লম্ব অংশ F\u00a0sin\u00a0θ।',
      'কোণ যদি উল্লম্বের সাথে মাপা হয়, তাহলে দুটি অদলবদল হয়ে যায়।',
    ],
  },
  'Why does the current not change how long it takes to cross the river?': {
    source: 'Vectors, lesson 9: Crossing a river with a current',
    standard: [
      'The two motions happen at the same time but in different directions. The boat’s engine moves it across. The current moves it sideways.',
      'A sideways push brings you no closer to the other bank, so the crossing time depends only on the speed across: 80 ÷ 4 = 20 s.',
      'The current does change where you land. In 20 s it carries you 3 × 20 = 60 m downstream.',
    ],
    simpler: [
      'Imagine walking across a moving train carriage from one window to the other. The train is moving forward, but you still need the same number of steps to reach the other window.',
    ],
    bangla: [
      'নৌকার বেগ নৌকাকে ওপারে নিয়ে যায়, আর স্রোত নৌকাকে পাশে সরিয়ে দেয়। দুটি বেগ পরস্পর লম্ব, তাই একটি অন্যটিকে বদলায় না।',
      'নদী পার হতে সময় লাগে ৮০ ÷ ৪ = ২০ সেকেন্ড।',
      'এই ২০ সেকেন্ডে স্রোত নৌকাকে ৩ × ২০ = ৬০ মিটার ভাটির দিকে নিয়ে যায়।',
    ],
  },
  'What does it mean when a dot product is zero?': {
    source: 'Vectors, lesson 11: Dot product',
    standard: [
      'The dot product measures how much one vector points along another.',
      'If neither vector is zero and the answer is still zero, then neither one points along the other at all. They are at right angles.',
      'In the formula A · B = AB cos θ, only cos θ is left to be zero, so θ = 90°.',
    ],
    simpler: [
      'Shine a torch straight down on a standing pencil. Its shadow on the floor has almost no length.',
      'A dot product of zero says the same thing: one arrow leaves no shadow along the other.',
    ],
    bangla: [
      'একটি ভেক্টর অন্য ভেক্টরের দিকে কতটা কাজ করে, ডট গুণফল সেটিই মাপে।',
      'কোনো ভেক্টর শূন্য না হয়েও A · B = 0 হলে বুঝতে হবে, একটি অন্যটির দিকে একটুও কাজ করছে না।',
      'A · B = AB cos θ, তাই cos θ = 0, অর্থাৎ θ = ৯০°। ভেক্টর দুটি পরস্পর লম্ব।',
    ],
  },
};

const NOT_PREPARED: TutorAnswer = {
  source: 'Demo tutor, no lesson matched',
  standard: [
    'I don’t have an answer to that one. This demo has no live AI behind it, only prepared answers for the Vectors chapter.',
    'Try one of the suggested questions below.',
  ],
  simpler: ['This is a demo. Pick one of the suggested questions and I can explain it.'],
  bangla: ['এটি একটি ডেমো। এখানে শুধু ভেক্টর অধ্যায়ের কিছু প্রশ্নের উত্তর তৈরি করা আছে। নিচের প্রশ্নগুলোর একটি বেছে নাও।'],
};

export const MOCK_CHAT_MESSAGES: ChatMessage[] = [
  { id: 'first-question', role: 'user', text: FIRST_QUESTION },
  { id: 'first-answer', role: 'ai', answer: TUTOR_ANSWERS[FIRST_QUESTION] },
];

/** Stands in for a backend call. Replace the body with fetch() to go live. */
export async function askMockTutor(question: string): Promise<TutorAnswer> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  // hasOwn, because words like "constructor" exist on every object.
  return Object.hasOwn(TUTOR_ANSWERS, question) ? TUTOR_ANSWERS[question] : NOT_PREPARED;
}
