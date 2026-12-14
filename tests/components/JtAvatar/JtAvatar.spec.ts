import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import JtAvatar from '@/components/JtAvatar/JtAvatar.vue';
import { createJt } from '@/plugin';
import { getAvatarHue } from '@/utils/avatar.util';

describe('JtAvatar', () => {
  it('shows initials in a color picked from the name, md and round by default', () => {
    const wrapper = mount(JtAvatar, { props: { name: 'Ada Lovelace' } });
    expect(wrapper.text()).toBe('AL');
    expect(wrapper.attributes('role')).toBe('img');
    expect(wrapper.attributes('aria-label')).toBe('Ada Lovelace');
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'jt-avatar--md',
        'jt-avatar--circle',
        `jt-avatar--hue-${getAvatarHue('Ada Lovelace')}`,
      ]),
    );
  });

  it('gives the same person the same color', () => {
    const hue = (name: string) =>
      mount(JtAvatar, { props: { name } })
        .classes()
        .find((name) => name.startsWith('jt-avatar--hue-'));
    expect(hue('Grace Hopper')).toBe(hue('Grace Hopper'));
  });

  it('shows the picture, and falls back to the initials when it fails to load', async () => {
    const wrapper = mount(JtAvatar, { props: { name: 'Ada Lovelace', src: '/ada.png' } });
    const img = wrapper.find('img');
    expect(img.attributes('src')).toBe('/ada.png');
    expect(img.attributes('alt')).toBe('');
    expect(wrapper.classes()).toContain('jt-avatar--image');

    await img.trigger('error');
    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).toBe('AL');

    // A new picture gets a new chance.
    await wrapper.setProps({ src: '/ada-2.png' });
    expect(wrapper.find('img').attributes('src')).toBe('/ada-2.png');
  });

  it('takes a built-in color name or any CSS color', () => {
    const named = mount(JtAvatar, { props: { name: 'Ada', color: 'success' } });
    expect(named.classes()).toContain('jt-avatar--success');
    expect(named.classes().some((name) => name.startsWith('jt-avatar--hue-'))).toBe(false);

    const custom = mount(JtAvatar, { props: { name: 'Ada', color: '#123456' } });
    expect(custom.attributes('style')).toContain('--_avatar-bg: #123456');
  });

  it('takes named and pixel sizes, and the rounded shape', () => {
    expect(mount(JtAvatar, { props: { size: 'xl' } }).classes()).toContain('jt-avatar--xl');
    const px = mount(JtAvatar, { props: { size: 56, shape: 'rounded' } });
    expect(px.attributes('style')).toContain('--_avatar-size: 56px');
    expect(px.classes()).toContain('jt-avatar--rounded');
  });

  it('shows a grey person icon with no name, hidden from screen readers', () => {
    const wrapper = mount(JtAvatar);
    expect(wrapper.find('svg').exists()).toBe(true);
    expect(wrapper.classes()).toContain('jt-avatar--neutral');
    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.attributes('aria-label')).toBeUndefined();
  });

  it('uses alt over the name for screen readers, and the slot over the initials', () => {
    const wrapper = mount(JtAvatar, {
      props: { name: 'Ada Lovelace', alt: 'Ada, account owner' },
      slots: { default: '<i class="icon" />' },
    });
    expect(wrapper.attributes('aria-label')).toBe('Ada, account owner');
    expect(wrapper.find('.icon').exists()).toBe(true);
    expect(wrapper.text()).toBe('');
  });

  it('reads size and shape from createJt defaults', () => {
    const wrapper = mount(JtAvatar, {
      props: { name: 'Ada' },
      global: { plugins: [createJt({ defaults: { JtAvatar: { size: 'sm', shape: 'rounded' } } })] },
    });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['jt-avatar--sm', 'jt-avatar--rounded']),
    );
  });
});
