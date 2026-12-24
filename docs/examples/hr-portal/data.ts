// Mock data for the HR portal example. Everything is fictional and deterministic: dates are
// fixed offsets from TODAY, and "random" spreads come from index arithmetic, not Math.random().
import { formatMoney } from '@james-tanuwidjaja/vue3-components';
import type { JtTimelineItem } from '@james-tanuwidjaja/vue3-components';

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

export const MONEY = { symbol: '$', thousands: ',', decimal: '.', precision: 2 };

/** `1234.5` -> `'$1,234.50'`. */
export const usd = (value: number): string => `$${formatMoney(value, MONEY)}`;

/** The signed-in HR manager. */
export const ME = { name: 'Alex Moreau', title: 'HR manager' };

// ---- Employees --------------------------------------------------------------------------------

export const DEPARTMENTS = ['Engineering', 'Finance', 'Operations', 'People', 'Sales', 'Support'];

export type EmployeeStatus = 'active' | 'leave' | 'onboarding';

export const STATUS_META: Record<EmployeeStatus, { label: string; color: string }> = {
  active: { label: 'Active', color: 'success' },
  leave: { label: 'On leave', color: 'warning' },
  onboarding: { label: 'Onboarding', color: 'info' },
};

export interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string;
  department: string;
  title: string;
  manager: string;
  location: string;
  type: string;
  startDate: string;
  status: EmployeeStatus;
  salary: number;
}

const NAMES = [
  'Mara Ellison',
  'Tobias Wren',
  'Leila Varga',
  'Sam Okafor',
  'Iris Calder',
  'Dev Rennick',
  'Clara Moss',
  'Hugo Brandt',
  'Nia Fairley',
  'Oscar Lund',
  'Elena Prato',
  'Kofi Ames',
  'Rosa Kettle',
  'Ivan Marsh',
  'June Holloway',
  'Arjun Sefton',
  'Freya Dunmore',
  'Luca Benning',
  'Maya Thorn',
  'Ezra Quayle',
];

const TITLES: Record<string, string[]> = {
  Engineering: ['Software engineer', 'Senior engineer', 'QA analyst'],
  Finance: ['Accountant', 'Payroll specialist'],
  Operations: ['Operations lead', 'Office coordinator'],
  People: ['Recruiter', 'HR generalist'],
  Sales: ['Account executive', 'Sales manager'],
  Support: ['Support agent', 'Support lead'],
};

const LOCATIONS = ['Head office', 'North branch', 'Remote'];

export function createEmployees(): Employee[] {
  return NAMES.map((name, i) => {
    const department = DEPARTMENTS[i % DEPARTMENTS.length];
    const titles = TITLES[department];
    const status: EmployeeStatus =
      i === 3 || i === 11 ? 'leave' : i >= 18 ? 'onboarding' : 'active';
    return {
      id: i + 1,
      name,
      email: `${name.split(' ')[0].toLowerCase()}@example.com`,
      phone: `555-01${String(10 + i)}`,
      department,
      title: titles[i % titles.length],
      manager: NAMES[(i + 6) % NAMES.length],
      location: LOCATIONS[i % LOCATIONS.length],
      type: i % 5 === 4 ? 'Part time' : 'Full time',
      startDate: day(i >= 18 ? 5 + i : -(120 + i * 97)),
      status,
      salary: 3200 + ((i * 37) % 11) * 250,
    };
  });
}

/** The company as a tree: departments, and the job titles in each. */
export function departmentTree(employees: Employee[]) {
  const count = (list: Employee[]) => list.length;
  return [
    {
      id: 'all',
      label: 'Company',
      count: count(employees),
      children: DEPARTMENTS.map((department) => {
        const people = employees.filter((e) => e.department === department);
        return {
          id: department,
          label: department,
          count: count(people),
          children: [...new Set(people.map((e) => e.title))].sort().map((title) => ({
            id: `${department}/${title}`,
            label: title,
            count: count(people.filter((e) => e.title === title)),
          })),
        };
      }),
    },
  ];
}

// ---- Leave ------------------------------------------------------------------------------------

export const LEAVE_TYPES = [
  { value: 'annual', label: 'Annual leave' },
  { value: 'sick', label: 'Sick leave' },
  { value: 'parental', label: 'Parental leave' },
  { value: 'unpaid', label: 'Unpaid leave' },
];

export interface LeaveRequest {
  id: number;
  name: string;
  type: string;
  start: string;
  end: string;
  note: string;
}

export function createLeaveRequests(): LeaveRequest[] {
  return [
    {
      id: 1,
      name: 'Tobias Wren',
      type: 'annual',
      start: day(8),
      end: day(12),
      note: 'Family trip',
    },
    { id: 2, name: 'Iris Calder', type: 'sick', start: day(0), end: day(1), note: '' },
    { id: 3, name: 'Hugo Brandt', type: 'annual', start: day(14), end: day(21), note: 'Holidays' },
    { id: 4, name: 'Nia Fairley', type: 'unpaid', start: day(30), end: day(34), note: 'Moving' },
  ];
}

/** Leave that is already approved, for the team calendar. */
export function createApprovedLeave(): LeaveRequest[] {
  return [
    { id: 11, name: 'Sam Okafor', type: 'parental', start: day(-12), end: day(2), note: '' },
    { id: 12, name: 'Clara Moss', type: 'annual', start: day(5), end: day(9), note: 'Skiing' },
    { id: 13, name: 'Kofi Ames', type: 'annual', start: day(8), end: day(8), note: '' },
    { id: 14, name: 'June Holloway', type: 'annual', start: day(7), end: day(12), note: '' },
  ];
}

export const LEAVE_COLORS: Record<string, string> = {
  annual: 'success',
  sick: 'danger',
  parental: 'info',
  unpaid: 'secondary',
};

/** The steps of a request; the last one is still to come until someone decides. */
export function leaveHistory(request: LeaveRequest, approved: boolean): JtTimelineItem[] {
  const sent = day(Math.round((Date.parse(request.start) - BASE) / DAY_MS) - 21);
  return [
    {
      title: `Requested by ${request.name}`,
      description: request.note,
      date: sent > TODAY ? TODAY : sent,
      icon: 'mdi mdi-send-outline',
    },
    { title: 'Checked against the leave balance', date: 'Automatic', icon: 'mdi mdi-calculator' },
    approved
      ? {
          title: `Approved by ${ME.name}`,
          date: sent > TODAY ? TODAY : sent,
          icon: 'mdi mdi-check',
          color: 'success',
        }
      : {
          title: 'Manager approval',
          date: 'Waiting',
          icon: 'mdi mdi-clock-outline',
          pending: true,
        },
  ];
}

export const leaveLabel = (type: string): string =>
  LEAVE_TYPES.find((t) => t.value === type)?.label ?? type;

/** Days in an ISO date range, both ends included. */
export function daysIn(start: string, end: string): number {
  return Math.round((Date.parse(end) - Date.parse(start)) / DAY_MS) + 1;
}

// ---- Onboarding -------------------------------------------------------------------------------

export const EQUIPMENT = [
  { value: 'laptop', label: 'Laptop' },
  { value: 'monitor', label: 'Monitor' },
  { value: 'headset', label: 'Headset' },
  { value: 'phone', label: 'Mobile phone' },
  { value: 'badge', label: 'Building badge' },
];

/** Systems a new hire can get access to. Email comes with every account. */
export const SYSTEMS = [
  { value: 'email', label: 'Email and calendar', disabled: true },
  { value: 'chat', label: 'Team chat' },
  { value: 'wiki', label: 'Company wiki' },
  { value: 'crm', label: 'CRM' },
  { value: 'helpdesk', label: 'Help desk' },
  { value: 'code', label: 'Code repositories' },
  { value: 'finance', label: 'Accounting' },
  { value: 'payroll', label: 'Payroll' },
];

// ---- Timesheets -------------------------------------------------------------------------------

export interface TimeEntry {
  id: number;
  date: string;
  clockIn: string;
  clockOut: string;
  breakMinutes: number;
}

/** Minutes between two `HH:mm` times. */
export function minutesBetween(from: string, to: string): number {
  const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  return toMinutes(to) - toMinutes(from);
}

export function createTimeEntries(): TimeEntry[] {
  return [
    { id: 1, date: day(-2), clockIn: '08:55', clockOut: '17:20', breakMinutes: 45 },
    { id: 2, date: day(-1), clockIn: '09:05', clockOut: '18:10', breakMinutes: 30 },
  ];
}

// ---- Payroll ----------------------------------------------------------------------------------

export interface PayrollRow {
  id: number;
  name: string;
  base: number;
  overtime: number;
  bonus: number;
  deductions: number;
}

export const OVERTIME_RATE = 32;

export const netPay = (row: PayrollRow): number =>
  row.base + row.overtime * OVERTIME_RATE + row.bonus - row.deductions;

export function createPayroll(employees: Employee[]): PayrollRow[] {
  return employees
    .filter((e) => e.status !== 'onboarding')
    .map((e, i) => ({
      id: e.id,
      name: e.name,
      base: e.salary,
      overtime: (i * 3) % 7,
      bonus: i % 6 === 0 ? 250 : 0,
      deductions: Math.round(e.salary * 0.12),
    }));
}

// ---- Announcements ----------------------------------------------------------------------------

export interface Post {
  id: number;
  author: string;
  date: string;
  title: string;
  body: string;
}

const TOPICS = [
  ['Office closed on the 25th', 'Both offices close for the holiday. Support keeps a rota.'],
  ['New expense policy', 'Receipts now go through the portal. The old form retires next month.'],
  ['Welcome our new joiners', 'Say hello to the people starting in Engineering and Support.'],
  ['Wellbeing week', 'Short talks every lunchtime, plus free fruit in the kitchen.'],
  ['Payroll date moves', 'This month pays on the 24th because of the holiday.'],
  ['Parking changes', 'Level 2 of the car park is closed for repairs until the end of January.'],
  ['Learning budget', 'Each team member has a yearly budget for courses and books.'],
  ['Town hall recording', 'Missed the town hall? The recording is in the shared drive.'],
];

const TOTAL_POSTS = 36;

/** Stands in for `GET /api/posts?offset=...`: newest first, `limit` at a time. */
export async function fetchPosts(offset: number, limit = 8): Promise<Post[]> {
  await delay(600);
  const count = Math.max(0, Math.min(limit, TOTAL_POSTS - offset));
  return Array.from({ length: count }, (_, i) => {
    const n = offset + i;
    const [title, body] = TOPICS[n % TOPICS.length];
    return { id: n + 1, author: NAMES[(n * 7) % NAMES.length], date: day(-n * 2), title, body };
  });
}
