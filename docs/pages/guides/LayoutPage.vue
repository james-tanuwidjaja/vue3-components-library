<template>
  <DocPage
    eyebrow="Guides"
    title="Layout"
    lead="JtLayout, JtHeader, and JtSidebar compose an app shell &mdash; this very site is built with them."
  >
    <p>
      <code>JtLayout</code>
      is a CSS-grid shell (sidebar full height on the left, header beside it, main content). It owns
      the sidebar collapsed state and shares it, so
      <code>JtHeader</code>
      can swap its brand for a submark when minimized.
    </p>
    <DocCode :code="shellCode" lang="xml" />

    <h2>Menu items</h2>
    <p>
      The sidebar menu is array-driven. Items with
      <code>to</code>
      render via your
      <code>linkComponent</code>
      (e.g.
      <code>RouterLink</code>
      );
      <code>href</code>
      renders an anchor; both emit
      <code>select</code>
      .
      <code>children</code>
      makes an expandable group, and
      <code>type: 'title'</code>
      /
      <code>'divider'</code>
      add non-clickable section captions.
    </p>
    <DocCode :code="itemsCode" lang="typescript" />
    <p>
      To load the menu from your API or add a search bar, see
      <RouterLink to="/components/sidebar">Sidebar</RouterLink>
      .
    </p>

    <h2>Permissions</h2>
    <p>
      Pass a single
      <code>canAccess(item)</code>
      predicate; it filters items and their children recursively.
    </p>
    <DocCode :code="permsCode" lang="typescript" />

    <h2>Minimize behavior</h2>
    <p>
      Collapsed shows icons only (rail); with
      <code>expand-on-hover</code>
      , hovering the rail expands it over the content to reveal labels. Try the &#x2630; button in
      the header.
    </p>

    <h2>Small screens</h2>
    <p>
      Below
      <code>mobile-breakpoint</code>
      (768px by default) the sidebar becomes a drawer: it starts hidden, the &#x2630; button slides
      it in over the content, and tapping outside it, pressing Esc or picking a page closes it. The
      rail and
      <code>expand-on-hover</code>
      apply only above the breakpoint. Set
      <code>:mobile-breakpoint="0"</code>
      to keep the desktop layout at every width.
    </p>
    <DocCode :code="mobileCode" lang="xml" />

    <DocApiTable title="JtLayout props" :rows="layoutApi" />
    <DocApiTable title="JtSidebar props" :rows="api" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocCode from '../../components/DocCode.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

const shellCode = `<!-- Pinned shell: header + sidebar stay put, only the main area scrolls. -->
<JtLayout v-model:collapsed="collapsed" :expand-on-hover="true">
  <template #header>
    <JtHeader />
  </template>

  <template #sidebar>
    <JtSidebar
      :items="items"
      :can-access="canAccess"
      :link-component="RouterLink"
      :current-path="$route.path"
    >
      <template #top>Acme</template>
      <template #bottom>v1.0.0</template>
    </JtSidebar>
  </template>

  <RouterView />

  <!-- Static by default; add \`fixed-footer\` on JtLayout to pin it. -->
  <template #footer>
    <JtFooter>\u00a9 2026 Acme \u00b7 MIT</JtFooter>
  </template>
</JtLayout>`;

const mobileCode = `<!-- Switch to the drawer below 1024px instead of 768px. -->
<JtLayout :mobile-breakpoint="1024">
  \u2026
</JtLayout>`;

const itemsCode = `const items: JtMenuItem[] = [
  { type: 'title', label: 'Main' },
  { label: 'Dashboard', to: '/dashboard', icon: 'mdi mdi-home' },
  { label: 'Orders', to: '/orders' },
  { type: 'divider', label: '' },
  {
    label: 'Administration',
    roles: ['admin'],
    children: [
      { label: 'Users', to: '/admin/users' },
      { label: 'Roles', to: '/admin/roles' },
    ],
  },
];`;

const permsCode = `const userRoles = ['admin'];
const canAccess = (item: JtMenuItem) =>
  !item.roles || (item.roles as string[]).some((r) => userRoles.includes(r));`;

const layoutApi: ApiRow[] = [
  {
    name: 'collapsed',
    type: 'boolean',
    description: 'Sidebar rail state. Supports `v-model:collapsed`; uncontrolled if omitted.',
  },
  {
    name: 'expandOnHover',
    type: 'boolean',
    default: 'false',
    description: 'When collapsed, expand the rail on mouse hover to reveal labels.',
  },
  {
    name: 'fixedFooter',
    type: 'boolean',
    default: 'false',
    description: 'Pin the `#footer` slot below the scrolling main area.',
  },
  {
    name: 'mobileBreakpoint',
    type: 'number',
    default: '768',
    description:
      'Viewport width (px) below which the sidebar is a drawer. `0` keeps the desktop layout.',
  },
];

const api: ApiRow[] = [
  {
    name: 'items',
    type: 'JtMenuItem[]',
    default: '[]',
    description: 'Menu items for the middle section.',
  },
  { name: 'canAccess', type: '(item) => boolean', description: 'Filter items and children.' },
  {
    name: 'linkComponent',
    type: 'string | Component',
    default: "'a'",
    description: 'Component used for items with `to`.',
  },
  { name: 'currentPath', type: 'string', description: 'Marks the active item.' },
  { name: 'collapsed', type: 'boolean', description: 'Rail state (standalone v-model).' },
  {
    name: 'expandOnHover',
    type: 'boolean',
    default: 'false',
    description: 'Expand rail on mouse hover (standalone).',
  },
];
</script>
