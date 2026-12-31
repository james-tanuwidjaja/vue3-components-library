import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent } from 'vue';

import JtSidebar from '@/components/JtSidebar/JtSidebar.vue';
import type { JtMenuItem } from '@/types';

const items: JtMenuItem[] = [
  { key: 'home', label: 'Home', href: '/home' },
  { key: 'users', label: 'Users', to: '/users', roles: ['admin'] },
  { key: 'settings', label: 'Settings', children: [{ label: 'Profile', href: '/profile' }] },
];

describe('JtSidebar', () => {
  it('renders a link per top-level item', () => {
    const wrapper = mount(JtSidebar, { props: { items } });
    expect(wrapper.findAll('.jt-menu__link').length).toBe(3);
    expect(wrapper.text()).toContain('Home');
  });

  it('gives links that would run a script no href', () => {
    const url = 'javascript:alert(1)';
    const wrapper = mount(JtSidebar, {
      props: {
        items: [
          { label: 'A', href: url },
          { label: 'B', to: url },
          { label: 'C', href: '/c' },
        ],
      },
    });
    const hrefs = wrapper.findAll('.jt-menu__link').map((link) => link.attributes('href'));
    expect(hrefs).toEqual([undefined, undefined, '/c']);
  });

  it('filters items with canAccess (e.g. by role)', () => {
    const wrapper = mount(JtSidebar, {
      props: {
        items,
        canAccess: (i: JtMenuItem) => !i.roles || (i.roles as string[]).includes('viewer'),
      },
    });
    expect(wrapper.text()).toContain('Home');
    expect(wrapper.text()).not.toContain('Users');
  });

  it('emits select when a leaf item is clicked', async () => {
    const wrapper = mount(JtSidebar, { props: { items } });
    const home = wrapper.findAll('.jt-menu__link').find((l) => l.text().includes('Home'));
    await home!.trigger('click');
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ key: 'home' });
  });

  it('renders an anchor with href for href items', () => {
    const wrapper = mount(JtSidebar, { props: { items } });
    const anchors = wrapper.findAll('a.jt-menu__link');
    expect(anchors.some((a) => a.attributes('href') === '/home')).toBe(true);
  });

  it('uses the provided linkComponent for items with `to`', () => {
    const RouterLinkStub = defineComponent({
      props: { to: { type: [String, Object], default: '' } },
      template: '<a class="router-link" :data-to="to"><slot /></a>',
    });
    const wrapper = mount(JtSidebar, { props: { items, linkComponent: RouterLinkStub } });
    const link = wrapper.find('.router-link');
    expect(link.exists()).toBe(true);
    expect(link.attributes('data-to')).toBe('/users');
  });

  it('expands a parent group on click to reveal children', async () => {
    const wrapper = mount(JtSidebar, { props: { items } });
    expect(wrapper.text()).not.toContain('Profile');
    const settings = wrapper.findAll('.jt-menu__link').find((l) => l.text().includes('Settings'));
    await settings!.trigger('click');
    expect(wrapper.text()).toContain('Profile');
  });

  it('applies the rail class when collapsed', () => {
    const wrapper = mount(JtSidebar, { props: { items, collapsed: true } });
    expect(wrapper.find('.jt-sidebar').classes()).toContain('jt-sidebar--rail');
  });

  it('expands the rail on mouse hover but not on a tap', async () => {
    const wrapper = mount(JtSidebar, { props: { items, collapsed: true, expandOnHover: true } });
    const sidebar = wrapper.find('.jt-sidebar');

    await sidebar.trigger('pointerenter', { pointerType: 'touch' });
    expect(sidebar.classes()).not.toContain('jt-sidebar--hovered');

    await sidebar.trigger('pointerenter', { pointerType: 'mouse' });
    expect(sidebar.classes()).toContain('jt-sidebar--hovered');

    await sidebar.trigger('pointerleave', { pointerType: 'mouse' });
    expect(sidebar.classes()).not.toContain('jt-sidebar--hovered');
  });

  it('marks the active item from currentPath', () => {
    const wrapper = mount(JtSidebar, { props: { items, currentPath: '/home' } });
    const active = wrapper.find('.jt-menu__link--active');
    expect(active.exists()).toBe(true);
    expect(active.text()).toContain('Home');
  });

  it('renders a non-clickable title and a divider', async () => {
    const withSections: JtMenuItem[] = [
      { type: 'title', label: 'Main' },
      { key: 'home', label: 'Home', href: '/home' },
      { type: 'divider', label: '' },
      { type: 'title', label: 'System' },
      { key: 'settings', label: 'Settings', href: '/settings' },
    ];
    const wrapper = mount(JtSidebar, { props: { items: withSections } });

    const titles = wrapper.findAll('.jt-menu__title');
    expect(titles.map((t) => t.text())).toEqual(['Main', 'System']);
    expect(wrapper.find('.jt-menu__divider').exists()).toBe(true);
    // Titles/dividers are not links.
    expect(wrapper.findAll('.jt-menu__link')).toHaveLength(2);

    // Clicking a title emits nothing.
    await wrapper.find('.jt-menu__title').trigger('click');
    expect(wrapper.emitted('select')).toBeFalsy();
  });
});

describe('JtSidebar remote menu', () => {
  it('shows a skeleton while loading, then the loaded items', async () => {
    let resolve!: (value: JtMenuItem[]) => void;
    const load = vi.fn(() => new Promise<JtMenuItem[]>((r) => (resolve = r)));
    const wrapper = mount(JtSidebar, { props: { load } });

    await flushPromises();
    expect(wrapper.find('.jt-sidebar__placeholder').exists()).toBe(true);
    expect(load).toHaveBeenCalledWith({ signal: expect.any(AbortSignal) });

    resolve(items);
    await flushPromises();
    expect(wrapper.find('.jt-sidebar__placeholder').exists()).toBe(false);
    expect(wrapper.findAll('.jt-menu__link')).toHaveLength(3);
    expect(wrapper.emitted('loaded')?.[0]?.[0]).toEqual(items);
  });

  it('keeps showing `items` while the load is pending', async () => {
    const load = () => new Promise<JtMenuItem[]>(() => {});
    const wrapper = mount(JtSidebar, { props: { load, items } });
    await flushPromises();
    expect(wrapper.find('.jt-sidebar__placeholder').exists()).toBe(false);
    expect(wrapper.text()).toContain('Home');
  });

  it('shows an error with a retry button when the load fails', async () => {
    const load = vi
      .fn<() => Promise<JtMenuItem[]>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(items);
    const wrapper = mount(JtSidebar, { props: { load } });
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain("Couldn't load the menu.");
    expect(wrapper.emitted('error')?.[0]).toEqual([new Error('offline'), 'load']);

    await wrapper.find('.jt-sidebar__retry').trigger('click');
    await flushPromises();
    expect(load).toHaveBeenCalledTimes(2);
    expect(wrapper.text()).toContain('Home');
  });

  it('aborts a pending load when unmounted', async () => {
    let signal!: AbortSignal;
    const load = ({ signal: s }: { signal: AbortSignal }) => {
      signal = s;
      return new Promise<JtMenuItem[]>(() => {});
    };
    const wrapper = mount(JtSidebar, { props: { load } });
    await flushPromises();
    wrapper.unmount();
    expect(signal.aborted).toBe(true);
  });

  it('reload() runs the loader again', async () => {
    const load = vi.fn(async () => items);
    const wrapper = mount(JtSidebar, { props: { load } });
    await flushPromises();
    await (wrapper.vm as unknown as { reload: () => Promise<void> }).reload();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('opens the branch with the active item once the items arrive', async () => {
    const wrapper = mount(JtSidebar, {
      props: { load: async () => items, currentPath: '/profile' },
    });
    await flushPromises();
    expect(wrapper.text()).toContain('Profile');
  });
});

describe('JtSidebar search', () => {
  const nested: JtMenuItem[] = [
    { key: 'home', label: 'Home', href: '/home' },
    {
      key: 'admin',
      label: 'Administration',
      children: [
        { key: 'users', label: 'Users', href: '/admin/users' },
        { key: 'roles', label: 'Roles', href: '/admin/roles' },
      ],
    },
  ];

  it('has no search bar unless searchable is set', () => {
    expect(mount(JtSidebar, { props: { items } }).find('input').exists()).toBe(false);
    const wrapper = mount(JtSidebar, { props: { items, searchable: true } });
    expect(wrapper.find('input[type="search"]').attributes('placeholder')).toBe('Search menu');
  });

  it('filters the tree, opens the parent group and marks the match', async () => {
    const wrapper = mount(JtSidebar, { props: { items: nested, searchable: true } });
    await wrapper.find('input').setValue('rol');

    const results = wrapper.find('.jt-sidebar__results');
    expect(results.text()).toContain('Administration');
    expect(results.text()).toContain('Roles');
    expect(results.text()).not.toContain('Users');
    expect(results.text()).not.toContain('Home');
    expect(results.find('.jt-menu__mark').text()).toBe('Rol');
    expect(wrapper.emitted('update:search')?.at(-1)).toEqual(['rol']);
  });

  it('emits select with the original item from the results', async () => {
    const wrapper = mount(JtSidebar, { props: { items: nested, searchable: true } });
    await wrapper.find('input').setValue('roles');
    await wrapper.find('.jt-sidebar__results a.jt-menu__link').trigger('click');
    expect(wrapper.emitted('select')?.[0]?.[0]).toBe(nested[1]!.children![1]);
  });

  it('lists results flat with the parent path', async () => {
    const wrapper = mount(JtSidebar, {
      props: { items: nested, searchable: true, searchView: 'flat' },
    });
    await wrapper.find('input').setValue('admin');
    const links = wrapper.findAll('.jt-sidebar__results .jt-menu__link');
    expect(links.map((link) => link.find('.jt-menu__hint').text())).toEqual([
      'Administration',
      'Administration',
    ]);
  });

  it('respects searchScope and a custom searchFilter', async () => {
    const wrapper = mount(JtSidebar, {
      props: { items: nested, searchable: true, searchScope: 'top' },
    });
    await wrapper.find('input').setValue('users');
    expect(wrapper.find('.jt-sidebar__state').text()).toBe('No results');

    await wrapper.setProps({
      searchScope: 'all',
      searchFilter: (item: JtMenuItem, query: string) => item.key === query,
    });
    await wrapper.find('input').setValue('roles');
    expect(wrapper.find('.jt-sidebar__results').text()).toContain('Roles');
  });

  it('clears the query on Escape and shows the full menu again', async () => {
    const wrapper = mount(JtSidebar, { props: { items: nested, searchable: true } });
    const input = wrapper.find('input');
    await input.setValue('roles');
    await input.trigger('keydown', { key: 'Escape' });
    expect((input.element as HTMLInputElement).value).toBe('');
    expect(wrapper.find('.jt-sidebar__results').exists()).toBe(false);
    expect(wrapper.text()).toContain('Home');
  });

  it('filters from v-model:search without the built-in bar', () => {
    const wrapper = mount(JtSidebar, { props: { items: nested, search: 'home' } });
    expect(wrapper.find('input').exists()).toBe(false);
    expect(wrapper.find('.jt-sidebar__results').text()).toContain('Home');
  });

  it('waits for searchMinLength characters', async () => {
    const wrapper = mount(JtSidebar, {
      props: { items: nested, searchable: true, searchMinLength: 3 },
    });
    await wrapper.find('input').setValue('ro');
    expect(wrapper.find('.jt-sidebar__results').exists()).toBe(false);
    await wrapper.find('input').setValue('rol');
    expect(wrapper.find('.jt-sidebar__results').exists()).toBe(true);
  });

  it('asks the parent to expand the rail from the search button', async () => {
    const wrapper = mount(JtSidebar, { props: { items, searchable: true, collapsed: true } });
    await wrapper.find('.jt-sidebar__search-toggle').trigger('click');
    expect(wrapper.emitted('update:collapsed')?.[0]).toEqual([false]);
  });
});

describe('JtSidebar server search', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }));
  afterEach(() => vi.useRealTimers());

  it('calls searchFn after the debounce and shows its results', async () => {
    const searchFn = vi.fn(async () => [{ key: 'orders', label: 'Orders', href: '/orders' }]);
    const wrapper = mount(JtSidebar, {
      props: { items, searchable: true, searchFn, searchScope: 'children' },
    });

    await wrapper.find('input').setValue('ord');
    expect(searchFn).not.toHaveBeenCalled();
    expect(wrapper.find('.jt-sidebar__placeholder').exists()).toBe(true);

    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    expect(searchFn).toHaveBeenCalledWith('ord', {
      signal: expect.any(AbortSignal),
      scope: 'children',
    });
    expect(wrapper.find('.jt-sidebar__results').text()).toContain('Orders');
  });

  it('only searches once typing pauses and aborts stale requests', async () => {
    const signals: AbortSignal[] = [];
    const searchFn = vi.fn((_query: string, { signal }: { signal: AbortSignal }) => {
      signals.push(signal);
      return new Promise<JtMenuItem[]>(() => {});
    });
    const wrapper = mount(JtSidebar, {
      props: { items, searchable: true, searchFn, searchDebounce: 200 },
    });
    const input = wrapper.find('input');

    await input.setValue('o');
    await vi.advanceTimersByTimeAsync(100);
    await input.setValue('or');
    await vi.advanceTimersByTimeAsync(200);
    expect(searchFn).toHaveBeenCalledTimes(1);
    expect(searchFn.mock.calls[0]![0]).toBe('or');

    await input.setValue('ord');
    expect(signals[0]!.aborted).toBe(true);
  });

  it('shows the error state and emits error when searchFn fails', async () => {
    const searchFn = vi.fn(async () => {
      throw new Error('500');
    });
    const wrapper = mount(JtSidebar, { props: { items, searchable: true, searchFn } });
    await wrapper.find('input').setValue('x');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain('Search failed.');
    expect(wrapper.emitted('error')?.[0]).toEqual([new Error('500'), 'search']);
  });

  it('shows the empty state when the server finds nothing', async () => {
    const wrapper = mount(JtSidebar, {
      props: { items, searchable: true, searchFn: async () => [], noResultsText: 'Nothing' },
    });
    await wrapper.find('input').setValue('zzz');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    expect(wrapper.find('.jt-sidebar__state').text()).toBe('Nothing');
  });
});
