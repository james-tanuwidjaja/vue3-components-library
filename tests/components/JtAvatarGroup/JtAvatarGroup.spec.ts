import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtAvatar from '@/components/JtAvatar/JtAvatar.vue';
import JtAvatarGroup from '@/components/JtAvatarGroup/JtAvatarGroup.vue';
import type { JtAvatarItem } from '@/types';

const people: JtAvatarItem[] = [
  { name: 'Ada Lovelace' },
  { name: 'Grace Hopper', src: '/grace.png' },
  { name: 'Alan Turing' },
  { name: 'Linus Torvalds' },
  { name: 'Margaret Hamilton' },
];

const overflow = (wrapper: ReturnType<typeof mount>) => wrapper.find('.jt-avatar-group__overflow');

describe('JtAvatarGroup', () => {
  it('shows everyone by default, in order, with their names as tooltips', () => {
    const wrapper = mount(JtAvatarGroup, { props: { items: people, label: 'Assignees' } });
    expect(wrapper.attributes('role')).toBe('group');
    expect(wrapper.attributes('aria-label')).toBe('Assignees');
    const avatars = wrapper.findAllComponents(JtAvatar);
    expect(avatars).toHaveLength(5);
    expect(avatars.map((avatar) => avatar.attributes('title'))).toEqual(
      people.map((person) => person.name),
    );
    expect(overflow(wrapper).exists()).toBe(false);
  });

  it('counts the +N avatar in max', () => {
    const wrapper = mount(JtAvatarGroup, { props: { items: people, max: 3 } });
    expect(wrapper.findAll('.jt-avatar:not(.jt-avatar-group__overflow)')).toHaveLength(2);
    expect(overflow(wrapper).text()).toBe('+3');
    expect(overflow(wrapper).attributes('aria-label')).toBe('3 more');
    expect(overflow(wrapper).attributes('title')).toBe(
      'Alan Turing, Linus Torvalds, Margaret Hamilton',
    );
  });

  it('shows everyone when they fit in max', () => {
    const wrapper = mount(JtAvatarGroup, { props: { items: people, max: 5 } });
    expect(overflow(wrapper).exists()).toBe(false);
    expect(wrapper.findAll('.jt-avatar')).toHaveLength(5);
  });

  it('counts people beyond items with total', () => {
    const wrapper = mount(JtAvatarGroup, { props: { items: people.slice(0, 2), total: 40 } });
    expect(wrapper.findAll('.jt-avatar:not(.jt-avatar-group__overflow)')).toHaveLength(2);
    expect(overflow(wrapper).text()).toBe('+38');

    const capped = mount(JtAvatarGroup, { props: { items: people, total: 40, max: 4 } });
    expect(capped.findAll('.jt-avatar:not(.jt-avatar-group__overflow)')).toHaveLength(3);
    expect(overflow(capped).text()).toBe('+37');
  });

  it('passes size and shape to every avatar', () => {
    const wrapper = mount(JtAvatarGroup, {
      props: { items: people, max: 2, size: 'sm', shape: 'rounded' },
    });
    wrapper.findAll('.jt-avatar').forEach((avatar) => {
      expect(avatar.classes()).toEqual(
        expect.arrayContaining(['jt-avatar--sm', 'jt-avatar--rounded']),
      );
    });
  });

  it('replaces the +N text with the overflow slot', () => {
    const wrapper = mount(JtAvatarGroup, {
      props: { items: people, max: 2 },
      slots: {
        overflow: `<template #overflow="{ count, items }"><b>{{ count }}:{{ items.length }}</b></template>`,
      },
    });
    expect(overflow(wrapper).find('b').text()).toBe('4:4');
  });
});
