import { describe, it, expect, afterEach } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';

import JtTreeView from '@/components/JtTreeView/JtTreeView.vue';

const items = () => [
  {
    id: 'fin',
    label: 'Finance',
    children: [
      { id: 'inv', label: 'Invoices' },
      { id: 'ref', label: 'Refunds' },
      { id: 'aud', label: 'Audit', disabled: true },
    ],
  },
  { id: 'ops', label: 'Operations', children: [{ id: 'fleet', label: 'Fleet' }] },
  { id: 'legal', label: 'Legal' },
];

let wrapper: VueWrapper<any>;
afterEach(() => wrapper?.unmount());

const make = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  (wrapper = mount(JtTreeView as any, {
    props: { items: items(), ...props },
    attachTo: document.body,
    ...options,
  }));
const labels = () => wrapper.findAll('[role="treeitem"]').map((n) => n.attributes('aria-label'));
const node = (label: string) => wrapper.find(`[role="treeitem"][aria-label="${label}"]`);
const last = (event: string) => wrapper.emitted(event)?.at(-1)?.[0];

describe('JtTreeView', () => {
  it('shows the top level and opens a node on click', async () => {
    make();
    expect(labels()).toEqual(['Finance', 'Operations', 'Legal']);
    expect(node('Finance').attributes('aria-expanded')).toBe('false');
    expect(node('Legal').attributes('aria-expanded')).toBeUndefined();
    await node('Finance').trigger('click');
    expect(labels()).toEqual(['Finance', 'Invoices', 'Refunds', 'Audit', 'Operations', 'Legal']);
    expect(last('update:expanded')).toEqual(['fin']);
    expect(node('Refunds').attributes()).toMatchObject({
      'aria-level': '2',
      'aria-posinset': '2',
      'aria-setsize': '3',
    });
  });

  it('follows v-model:expanded', async () => {
    make({ expanded: ['ops'] });
    expect(labels()).toContain('Fleet');
    await node('Operations').trigger('click');
    expect(last('update:expanded')).toEqual([]);
    expect(labels()).toContain('Fleet');
    await wrapper.setProps({ expanded: [] });
    expect(labels()).not.toContain('Fleet');
  });

  it('opens every node with default-expand-all, also when the items arrive later', async () => {
    make({ defaultExpandAll: true, items: [] });
    expect(wrapper.text()).toBe('Nothing to show');
    await wrapper.setProps({ items: items() });
    await nextTick();
    expect(labels()).toHaveLength(7);
  });

  it('expandAll() and collapseAll() open and close everything', async () => {
    make();
    wrapper.vm.expandAll();
    await nextTick();
    expect(labels()).toHaveLength(7);
    wrapper.vm.collapseAll();
    await nextTick();
    expect(labels()).toHaveLength(3);
  });

  it('selects one node in single mode, and the arrow opens without selecting', async () => {
    make({ selectionMode: 'single', modelValue: null });
    await node('Finance').find('.jt-tree__toggle').trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    await node('Invoices').trigger('click');
    expect(last('update:modelValue')).toBe('inv');
    await wrapper.setProps({ modelValue: 'inv' });
    expect(node('Invoices').attributes('aria-selected')).toBe('true');
    await node('Audit').trigger('click');
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1);
  });

  it('checks leaves through their parent, without disabled ones, and shows mixed parents', async () => {
    make({ selectionMode: 'multiple', modelValue: ['gone'], defaultExpandAll: true });
    await node('Finance').trigger('click');
    expect(last('update:modelValue')).toEqual(['inv', 'ref', 'gone']);
    await wrapper.setProps({ modelValue: ['inv', 'ref'] });
    expect(node('Finance').attributes('aria-checked')).toBe('mixed');
    await wrapper.setProps({ modelValue: ['inv', 'ref', 'aud'] });
    expect(node('Finance').attributes('aria-checked')).toBe('true');
    await node('Finance').trigger('click');
    expect(last('update:modelValue')).toEqual(['aud']);
  });

  it('search shows matches with their parents, and a parent checks only what is shown', async () => {
    make({ selectionMode: 'multiple', modelValue: [], search: 'refu' });
    expect(labels()).toEqual(['Finance', 'Refunds']);
    await node('Finance').trigger('click');
    expect(last('update:modelValue')).toEqual(['ref']);
    await wrapper.setProps({ search: 'zzz' });
    expect(wrapper.find('[role="tree"]').exists()).toBe(false);
  });

  it('moves with the arrow keys, Home, End and letters', async () => {
    make();
    const press = async (key: string) => {
      await wrapper.find('[role="treeitem"]:focus').trigger('keydown', { key });
      await nextTick();
      return document.activeElement?.getAttribute('aria-label');
    };
    (node('Finance').element as HTMLElement).focus();
    expect(await press('ArrowRight')).toBe('Finance');
    expect(await press('ArrowRight')).toBe('Invoices');
    expect(await press('ArrowDown')).toBe('Refunds');
    expect(await press('ArrowLeft')).toBe('Finance');
    await press('ArrowLeft');
    expect(labels()).toHaveLength(3);
    expect(await press('End')).toBe('Legal');
    expect(await press('o')).toBe('Operations');
    expect(await press('Home')).toBe('Finance');
    expect(wrapper.findAll('[tabindex="0"]')).toHaveLength(1);
  });

  it('renders the item and append slots; clicks in append leave the node alone', async () => {
    make(
      {},
      {
        slots: {
          item: `<template #item="{ label, level }">{{ level }}:{{ label }}</template>`,
          append: `<template #append="{ item }"><button>{{ item.id }}</button></template>`,
        },
      },
    );
    expect(node('Legal').find('.jt-tree__content').text()).toBe('1:Legal');
    await node('Legal').find('button').trigger('click');
    expect(wrapper.emitted('node-click')).toBeUndefined();
  });
});
