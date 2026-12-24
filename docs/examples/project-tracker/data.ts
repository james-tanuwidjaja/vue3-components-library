// Mock data for the project tracker example. Everything is fictional and deterministic: dates
// are fixed offsets from TODAY.
import type { JtKanbanColumn, JtTimelineItem } from '@james-tanuwidjaja/vue3-components';

export const TODAY = '2026-12-16';

const DAY_MS = 86_400_000;
const BASE = Date.parse(`${TODAY}T00:00:00Z`);

/** ISO date `offset` days from TODAY (negative is the past). */
export function day(offset: number): string {
  return new Date(BASE + offset * DAY_MS).toISOString().slice(0, 10);
}

/** Stands in for network latency, so loading states show. */
export function delay(ms = 400): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---- People -----------------------------------------------------------------------------------

export interface Person {
  id: number;
  name: string;
  role: string;
}

export const people: Person[] = [
  { id: 1, name: 'Ana Lima', role: 'Design' },
  { id: 2, name: 'Mei Kato', role: 'Frontend' },
  { id: 3, name: 'Ravi Shah', role: 'Backend' },
  { id: 4, name: 'Dana Novak', role: 'QA' },
  { id: 5, name: 'Owen Thale', role: 'Product' },
  { id: 6, name: 'Lucia Ferrand', role: 'Frontend' },
  { id: 7, name: 'Tomas Quill', role: 'Support' },
];

/** The signed-in user. */
export const ME = people[4];

// ---- Tasks ------------------------------------------------------------------------------------

export type TaskStatus = 'todo' | 'doing' | 'review' | 'done';
export type TaskType = 'Feature' | 'Bug' | 'Chore';

export interface Task {
  id: number;
  key: string;
  title: string;
  status: TaskStatus;
  type: TaskType;
  owner: string;
  start: string;
  due: string;
  points: number;
}

export const COLUMNS: JtKanbanColumn[] = [
  { value: 'todo', title: 'To do', color: 'secondary' },
  { value: 'doing', title: 'In progress', color: 'primary', limit: 3 },
  { value: 'review', title: 'Review', color: 'warning', limit: 2 },
  { value: 'done', title: 'Done', color: 'success' },
];

export const statusLabel = (status: string | number): string =>
  COLUMNS.find((c) => c.value === status)?.title ?? String(status);

export const statusColor = (status: TaskStatus): string =>
  COLUMNS.find((c) => c.value === status)?.color ?? 'neutral';

export const TASK_TYPES: TaskType[] = ['Feature', 'Bug', 'Chore'];
export const TYPE_COLORS: Record<TaskType, string> = {
  Feature: 'info',
  Bug: 'danger',
  Chore: 'neutral',
};

export const isLate = (task: Task): boolean => task.status !== 'done' && task.due < TODAY;

type Row = [string, TaskStatus, TaskType, number, number, number, number];

// Title, status, type, owner (index in people), start and due (days from TODAY), points.
const ROWS: Row[] = [
  ['Checkout remembers the address', 'todo', 'Feature', 1, 2, 7, 5],
  ['Gift cards in the cart', 'todo', 'Feature', 5, 5, 12, 8],
  ['Totals round wrongly in yen', 'todo', 'Bug', 2, 0, 2, 2],
  ['Order emails in dark mode', 'todo', 'Bug', 0, 8, 10, 3],
  ['Remove the old coupon service', 'todo', 'Chore', 2, 13, 16, 5],
  ['Search suggests categories', 'todo', 'Feature', 1, 14, 22, 8],
  ['Upgrade the payment SDK', 'todo', 'Chore', 2, 19, 21, 3],
  ['Express delivery option', 'doing', 'Feature', 1, -4, 1, 5],
  ['Address form jumps on phones', 'doing', 'Bug', 5, -3, -1, 2],
  ['Stock check before paying', 'doing', 'Feature', 2, -2, 3, 5],
  ['Order summary redesign', 'review', 'Feature', 0, -9, 0, 3],
  ['Refund without a reason fails', 'review', 'Bug', 3, -5, -2, 2],
  ['Pay by bank transfer', 'done', 'Feature', 2, -16, -6, 8],
  ['Faster product images', 'done', 'Chore', 1, -14, -8, 3],
  ['Cart badge shows the wrong count', 'done', 'Bug', 5, -8, -5, 1],
];

export function createTasks(): Task[] {
  return ROWS.map(([title, status, type, owner, start, due, points], i) => ({
    id: i + 1,
    key: `WEB-${201 + i}`,
    title,
    status,
    type,
    owner: people[owner].name,
    start: day(start),
    due: day(due),
    points,
  }));
}

/**
 * Puts a changed part of a list back: `next` holds the rows of `shown` in a new order or with new
 * values, and the rows that weren't shown keep their places.
 */
export function mergeShown(all: Task[], shown: Task[], next: Task[]): Task[] {
  const ids = new Set(shown.map((task) => task.id));
  let n = 0;
  return all.map((task) => (ids.has(task.id) ? next[n++] : task));
}

export const MILESTONES = [
  { id: 'm1', title: 'Sprint 24 ends', start: day(2), color: '#7c3aed' },
  { id: 'm2', title: 'Code freeze', start: day(7), end: day(17), color: 'danger' },
  { id: 'm3', title: 'Checkout 2.0 launch', start: day(27), color: '#7c3aed' },
];

// ---- Overview ---------------------------------------------------------------------------------

/** Points left in the sprint, per working day; the days still to come are empty. */
export const BURNDOWN = {
  days: [
    'Dec 7',
    'Dec 8',
    'Dec 9',
    'Dec 10',
    'Dec 11',
    'Dec 14',
    'Dec 15',
    'Dec 16',
    'Dec 17',
    'Dec 18',
  ],
  ideal: [36, 32, 28, 24, 20, 16, 12, 8, 4, 0],
  left: [36, 36, 33, 25, 24, 21, 19, 17],
};

/** Points finished in each of the last sprints. */
export const VELOCITY = [22, 27, 24, 31, 29, 34];

export function createActivity(): JtTimelineItem[] {
  return [
    { id: 4, title: 'Ana moved WEB-211 to Review', date: `${TODAY}T10:20`, color: 'warning' },
    {
      id: 3,
      title: 'Dana reported WEB-212',
      description: 'Refund without a reason fails',
      date: `${TODAY}T08:45`,
      color: 'danger',
    },
    { id: 2, title: 'Lucia finished WEB-215', date: `${day(-1)}T16:10`, color: 'success' },
    { id: 1, title: 'Owen planned the sprint', date: `${day(-9)}T09:00` },
  ];
}
