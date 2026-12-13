import { describe, it, expect } from 'vitest';

import {
  filterMenuTree,
  flattenMenuLeaves,
  flattenMenuMatches,
  splitHighlight,
} from '@/utils/menu.util';
import type { JtMenuItem } from '@/types';

const users: JtMenuItem = { key: 'users', label: 'Users', to: '/admin/users' };
const roles: JtMenuItem = { key: 'roles', label: 'Roles', to: '/admin/roles' };
const admin: JtMenuItem = { key: 'admin', label: 'Administration', children: [users, roles] };
const reports: JtMenuItem = {
  key: 'reports',
  label: 'Reports',
  children: [{ key: 'user-report', label: 'User activity', to: '/reports/users' }],
};

const menu: JtMenuItem[] = [
  { type: 'title', label: 'Main' },
  { key: 'home', label: 'Home', to: '/' },
  { type: 'divider', label: '' },
  { type: 'title', label: 'System' },
  admin,
  reports,
];

const labels = (items: JtMenuItem[]): string[] => items.map((item) => item.label);

describe('filterMenuTree', () => {
  it('keeps matches with their parent groups and opens those groups', () => {
    const result = filterMenuTree(menu, 'user');
    expect(labels(result.items)).toEqual(['System', 'Administration', 'Reports']);
    expect(labels(result.items[1]!.children!)).toEqual(['Users']);
    expect(result.expanded.has(result.items[1]!)).toBe(true);
    expect(result.matches).toBe(2);
  });

  it('returns matching leaves as the original objects', () => {
    const result = filterMenuTree(menu, 'roles');
    expect(result.items[1]!.children![0]).toBe(roles);
  });

  it('keeps every child of a group that matches itself', () => {
    const result = filterMenuTree(menu, 'admin');
    expect(result.items[1]).toBe(admin);
    expect(labels(result.items[1]!.children!)).toEqual(['Users', 'Roles']);
  });

  it('drops section titles without matches and all dividers', () => {
    const result = filterMenuTree(menu, 'home');
    expect(labels(result.items)).toEqual(['Main', 'Home']);
  });

  it("matches only top-level items with scope 'top'", () => {
    expect(filterMenuTree(menu, 'user', { scope: 'top' }).items).toEqual([]);
    expect(labels(filterMenuTree(menu, 'reports', { scope: 'top' }).items)).toEqual([
      'System',
      'Reports',
    ]);
  });

  it("matches only items inside groups with scope 'children'", () => {
    expect(filterMenuTree(menu, 'home', { scope: 'children' }).items).toEqual([]);
    expect(filterMenuTree(menu, 'admin', { scope: 'children' }).items).toEqual([]);
    expect(filterMenuTree(menu, 'roles', { scope: 'children' }).matches).toBe(1);
  });

  it('skips items with searchable: false but still searches their children', () => {
    const items: JtMenuItem[] = [{ ...admin, searchable: false }];
    expect(filterMenuTree(items, 'admin').items).toEqual([]);
    expect(filterMenuTree(items, 'users').matches).toBe(1);
  });

  it('uses a custom filter', () => {
    const items: JtMenuItem[] = [{ label: 'Billing', keywords: ['invoice'] }, { label: 'Home' }];
    const filter = (item: JtMenuItem, query: string) =>
      ((item.keywords as string[] | undefined) ?? []).some((word) => word.includes(query));
    expect(labels(filterMenuTree(items, 'invoice', { filter }).items)).toEqual(['Billing']);
  });

  it('skips items the user cannot access', () => {
    const canAccess = (item: JtMenuItem) => item.key !== 'admin';
    expect(labels(filterMenuTree(menu, 'user', { canAccess }).items)).toEqual([
      'System',
      'Reports',
    ]);
  });
});

describe('flattenMenuMatches', () => {
  it('lists matching destinations with their parent path', () => {
    const hits = flattenMenuMatches(menu, 'user');
    expect(hits.map((hit) => hit.item.label)).toEqual(['Users', 'User activity']);
    expect(hits[0]!.path).toEqual(['Administration']);
    expect(hits[0]!.item).toBe(users);
  });

  it('lists every destination of a matching group once', () => {
    const hits = flattenMenuMatches(menu, 'r');
    const keys = hits.map((hit) => hit.item.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain('users');
  });

  it('never lists groups themselves', () => {
    const hits = flattenMenuMatches(menu, 'admin');
    expect(hits.map((hit) => hit.item.label)).toEqual(['Users', 'Roles']);
  });
});

describe('flattenMenuLeaves', () => {
  it('returns every destination with its path', () => {
    const hits = flattenMenuLeaves([admin]);
    expect(hits).toEqual([
      { item: users, path: ['Administration'] },
      { item: roles, path: ['Administration'] },
    ]);
  });
});

describe('splitHighlight', () => {
  it('marks each case-insensitive occurrence', () => {
    expect(splitHighlight('User Users', 'user')).toEqual([
      { text: 'User', match: true },
      { text: ' ', match: false },
      { text: 'User', match: true },
      { text: 's', match: false },
    ]);
  });

  it('returns the whole text when there is no query', () => {
    expect(splitHighlight('Home', '  ')).toEqual([{ text: 'Home', match: false }]);
  });
});
