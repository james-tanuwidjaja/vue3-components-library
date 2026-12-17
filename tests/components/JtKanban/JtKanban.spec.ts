import { describe, it, expect, afterEach } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';

import JtKanban from '@/components/JtKanban/JtKanban.vue';
import type { JtKanbanColumn } from '@/types';

const columns: JtKanbanColumn[] = [
  { value: 'todo', title: 'To do' },
  { value: 'doing', title: 'In progress', limit: 1 },
  { value: 'done', title: 'Done', color: 'success' },
];

const tasks = () => [
  { id: 1, title: 'Write specs', status: 'todo' },
  { id: 2, title: 'Fix picker', status: 'doing' },
  { id: 3, title: 'Docs page', status: 'todo' },
  { id: 4, title: 'Upgrade Vite', status: 'doing' },
];

let wrapper: VueWrapper | undefined;
afterEach(() => wrapper?.unmount());

const columnTitles = (w: VueWrapper, n: number) =>
  w
    .findAll('.jt-kanban__column')
    [n].findAll('.jt-kanban__card')
    .map((c) => c.text());

const ids = (list: { id: number }[]) => list.map((t) => t.id);

describe('JtKanban', () => {
  it('puts each item in the column its status names, in array order', () => {
    wrapper = mount(JtKanban, { props: { modelValue: tasks(), columns } });
    expect(wrapper.findAll('.jt-kanban__title').map((t) => t.text())).toEqual([
      'To do',
      'In progress',
      'Done',
    ]);
    expect(columnTitles(wrapper, 0)).toEqual(['Write specs', 'Docs page']);
    expect(columnTitles(wrapper, 1)).toEqual(['Fix picker', 'Upgrade Vite']);
    expect(wrapper.findAll('.jt-kanban__count').map((c) => c.text())).toEqual(['2', '2', '0']);
  });

  it('marks a column over its limit and shows the empty text', () => {
    wrapper = mount(JtKanban, {
      props: { modelValue: tasks(), columns, emptyText: 'Nothing here' },
    });
    const limit = wrapper.find('.jt-kanban__limit');
    expect(limit.text()).toBe('2/1');
    expect(limit.classes()).toContain('jt-kanban__limit--over');
    expect(wrapper.findAll('.jt-kanban__column')[2].find('.jt-kanban__empty').text()).toBe(
      'Nothing here',
    );
    expect(wrapper.findAll('.jt-kanban__dot')[2].attributes('style')).toContain(
      'var(--color-jt-success)',
    );
  });

  it('renders the card, column-header and column-footer slots', () => {
    wrapper = mount(JtKanban, {
      props: { modelValue: tasks(), columns },
      slots: {
        card: `<template #card="{ item, column }">#{{ item.id }} in {{ column.title }}</template>`,
        'column-header': `<template #column-header="{ column, count }">{{ column.title }} ({{ count }})</template>`,
        'column-footer': `<template #column-footer="{ column }"><button>Add to {{ column.title }}</button></template>`,
      },
    });
    expect(columnTitles(wrapper, 0)[0]).toBe('#1 in To do');
    expect(wrapper.find('.jt-kanban__header').text()).toBe('To do (2)');
    expect(wrapper.findAll('.jt-kanban__footer button')[2].text()).toBe('Add to Done');
  });

  it('moves a card to the next column with the keyboard and emits once on drop', async () => {
    wrapper = mount(JtKanban, { props: { modelValue: tasks(), columns }, attachTo: document.body });
    const card = wrapper.find('.jt-kanban__card');
    await card.trigger('keydown', { key: ' ' });
    expect(wrapper.find('.jt-kanban__card--lifted').exists()).toBe(true);
    await card.trigger('keydown', { key: 'ArrowRight' });
    await nextTick();
    expect(columnTitles(wrapper, 1)).toEqual(['Write specs', 'Fix picker', 'Upgrade Vite']);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    const moved = wrapper.findAll('.jt-kanban__column')[1].find('.jt-kanban__card');
    expect(document.activeElement).toBe(moved.element);
    await moved.trigger('keydown', { key: 'Enter' });
    const emitted = wrapper.emitted('update:modelValue')![0][0] as ReturnType<typeof tasks>;
    expect(emitted.find((t) => t.id === 1)!.status).toBe('doing');
    expect(ids(emitted)).toEqual([1, 2, 3, 4]);
    expect(wrapper.emitted('move')).toEqual([
      [
        {
          item: { id: 1, title: 'Write specs', status: 'doing' },
          from: 'todo',
          to: 'doing',
          index: 0,
        },
      ],
    ]);
  });

  it('moves a card down inside its column', async () => {
    wrapper = mount(JtKanban, { props: { modelValue: tasks(), columns } });
    const card = wrapper.find('.jt-kanban__card');
    await card.trigger('keydown', { key: ' ' });
    await card.trigger('keydown', { key: 'ArrowDown' });
    await wrapper.findAll('.jt-kanban__card')[1].trigger('keydown', { key: ' ' });
    expect(ids(wrapper.emitted('update:modelValue')![0][0] as { id: number }[])).toEqual([
      2, 3, 1, 4,
    ]);
    expect(wrapper.emitted('move')![0][0]).toMatchObject({ from: 'todo', to: 'todo', index: 1 });
  });

  it('moving into an empty column keeps the array grouped by column order', async () => {
    wrapper = mount(JtKanban, { props: { modelValue: tasks(), columns } });
    const fix = wrapper.findAll('.jt-kanban__column')[1].find('.jt-kanban__card');
    await fix.trigger('keydown', { key: ' ' });
    await fix.trigger('keydown', { key: 'ArrowRight' });
    await wrapper
      .findAll('.jt-kanban__column')[2]
      .find('.jt-kanban__card')
      .trigger('keydown', { key: ' ' });
    const emitted = wrapper.emitted('update:modelValue')![0][0] as ReturnType<typeof tasks>;
    expect(ids(emitted)).toEqual([1, 3, 4, 2]);
    expect(wrapper.emitted('move')![0][0]).toMatchObject({ from: 'doing', to: 'done', index: 0 });
  });

  it('skips columns can-move rules out, and Escape cancels', async () => {
    wrapper = mount(JtKanban, {
      props: {
        modelValue: tasks(),
        columns,
        canMove: (_item: unknown, _from: unknown, to: unknown) => to !== 'doing',
      },
    });
    const card = wrapper.find('.jt-kanban__card');
    await card.trigger('keydown', { key: ' ' });
    await card.trigger('keydown', { key: 'ArrowRight' });
    expect(columnTitles(wrapper, 2)).toEqual(['Write specs']);
    await wrapper
      .findAll('.jt-kanban__column')[2]
      .find('.jt-kanban__card')
      .trigger('keydown', { key: 'Escape' });
    expect(columnTitles(wrapper, 0)).toEqual(['Write specs', 'Docs page']);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('drags a card into another column with the pointer', async () => {
    wrapper = mount(JtKanban, { props: { modelValue: tasks(), columns } });
    // Columns are 200 px wide side by side; cards are 50 px tall.
    wrapper.findAll('.jt-kanban__cards').forEach((el, n) => {
      (el.element as HTMLElement).getBoundingClientRect = () =>
        ({
          left: n * 220,
          right: n * 220 + 200,
          top: 0,
          bottom: 500,
          width: 200,
          height: 500,
        }) as DOMRect;
    });
    wrapper.findAll('.jt-kanban__column').forEach((col) => {
      col.findAll('.jt-kanban__card').forEach((card, i) => {
        (card.element as HTMLElement).getBoundingClientRect = () =>
          ({
            left: 0,
            right: 200,
            top: i * 60,
            bottom: i * 60 + 50,
            width: 200,
            height: 50,
          }) as DOMRect;
      });
    });
    const board = wrapper.find('.jt-kanban');
    await wrapper
      .find('.jt-kanban__card')
      .trigger('pointerdown', { button: 0, pointerId: 7, clientX: 50, clientY: 20 });
    // Over "In progress", below the middle of its first card.
    await board.trigger('pointermove', { pointerId: 7, clientX: 300, clientY: 40 });
    expect(wrapper.find('.jt-kanban__card--dragging').attributes('style')).toContain(
      'translate(250px, 20px)',
    );
    expect(wrapper.findAll('.jt-kanban__column')[1].classes()).toContain('jt-kanban__column--over');
    expect(wrapper.findAll('.jt-kanban__column')[1].find('.jt-kanban__marker').exists()).toBe(true);
    await board.trigger('pointerup', { pointerId: 7 });
    expect(wrapper.emitted('move')).toEqual([
      [
        {
          item: { id: 1, title: 'Write specs', status: 'doing' },
          from: 'todo',
          to: 'doing',
          index: 1,
        },
      ],
    ]);
    expect(ids(wrapper.emitted('update:modelValue')![0][0] as { id: number }[])).toEqual([
      2, 3, 1, 4,
    ]);
  });

  it('a short press is a click, not a drag', async () => {
    wrapper = mount(JtKanban, { props: { modelValue: tasks(), columns } });
    const board = wrapper.find('.jt-kanban');
    await wrapper
      .find('.jt-kanban__card')
      .trigger('pointerdown', { button: 0, pointerId: 1, clientX: 10, clientY: 10 });
    await board.trigger('pointermove', { pointerId: 1, clientX: 12, clientY: 11 });
    await board.trigger('pointerup', { pointerId: 1 });
    expect(wrapper.find('.jt-kanban__card--dragging').exists()).toBe(false);
    expect(wrapper.emitted('move')).toBeUndefined();
  });

  it('disabled cards cannot be picked up', async () => {
    wrapper = mount(JtKanban, { props: { modelValue: tasks(), columns, disabled: true } });
    const card = wrapper.find('.jt-kanban__card');
    expect(card.attributes('tabindex')).toBeUndefined();
    await card.trigger('keydown', { key: ' ' });
    expect(wrapper.find('.jt-kanban__card--lifted').exists()).toBe(false);
  });
});
