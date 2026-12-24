import type { RouteRecordRaw } from 'vue-router';

export interface DocNavItem {
  label: string;
  to: string;
  icon: string;
  /** Version the page's component ships in, e.g. '0.12.0'; marks it in the sidebar. */
  since?: string;
}

export interface DocNavSection {
  title: string;
  items: DocNavItem[];
}

/** Sidebar navigation; also the source of truth for routes. */
export const nav: DocNavSection[] = [
  {
    title: 'Getting started',
    items: [
      { label: 'Introduction', to: '/', icon: 'mdi mdi-home-outline' },
      { label: 'Installation', to: '/installation', icon: 'mdi mdi-package-down' },
      { label: 'Theming', to: '/theming', icon: 'mdi mdi-palette-outline' },
      { label: 'Changelog', to: '/changelog', icon: 'mdi mdi-history' },
      { label: 'Roadmap', to: '/roadmap', icon: 'mdi mdi-map-marker-path' },
    ],
  },
  {
    title: 'Guides',
    items: [
      { label: 'Forms', to: '/guides/form', icon: 'mdi mdi-form-textbox' },
      { label: 'Layout', to: '/guides/layout', icon: 'mdi mdi-view-dashboard-outline' },
    ],
  },
  {
    title: 'Examples',
    items: [
      { label: 'Shop admin', to: '/examples/shop-admin', icon: 'mdi mdi-storefront-outline' },
      { label: 'HR portal', to: '/examples/hr-portal', icon: 'mdi mdi-account-group-outline' },
      { label: 'Warehouse', to: '/examples/warehouse', icon: 'mdi mdi-warehouse' },
      {
        label: 'Project tracker',
        to: '/examples/project-tracker',
        icon: 'mdi mdi-clipboard-list-outline',
      },
    ],
  },
  {
    title: 'Form inputs',
    items: [
      { label: 'Button', to: '/components/button', icon: 'mdi mdi-gesture-tap-button' },
      { label: 'Text Field', to: '/components/text-field', icon: 'mdi mdi-form-textbox' },
      { label: 'Textarea', to: '/components/textarea', icon: 'mdi mdi-text-box-outline' },
      { label: 'Number Field', to: '/components/number-field', icon: 'mdi mdi-numeric' },
      { label: 'Money Field', to: '/components/money-field', icon: 'mdi mdi-currency-usd' },
      { label: 'Select', to: '/components/select', icon: 'mdi mdi-menu-down-outline' },
      {
        label: 'Autocomplete',
        to: '/components/autocomplete',
        icon: 'mdi mdi-magnify',
        since: '0.14.0',
      },
      {
        label: 'File Upload',
        to: '/components/file-upload',
        icon: 'mdi mdi-paperclip',
        since: '0.14.0',
      },
      {
        label: 'Scan Field',
        to: '/components/scan-field',
        icon: 'mdi mdi-barcode-scan',
        since: '0.18.0',
      },
    ],
  },
  {
    title: 'Selection controls',
    items: [
      { label: 'Checkbox', to: '/components/checkbox', icon: 'mdi mdi-checkbox-marked-outline' },
      { label: 'Switch', to: '/components/switch', icon: 'mdi mdi-toggle-switch-outline' },
      { label: 'Radio Group', to: '/components/radio-group', icon: 'mdi mdi-radiobox-marked' },
      {
        label: 'Checkbox Group',
        to: '/components/checkbox-group',
        icon: 'mdi mdi-checkbox-multiple-marked-outline',
        since: '0.14.0',
      },
      {
        label: 'Transfer List',
        to: '/components/transfer-list',
        icon: 'mdi mdi-swap-horizontal',
        since: '0.19.0',
      },
    ],
  },
  {
    title: 'Pickers',
    items: [
      { label: 'Date Picker', to: '/components/date-picker', icon: 'mdi mdi-calendar-outline' },
      {
        label: 'Date Time Picker',
        to: '/components/date-time-picker',
        icon: 'mdi mdi-calendar-clock-outline',
      },
      {
        label: 'Time Picker',
        to: '/components/time-picker',
        icon: 'mdi mdi-clock-outline',
        since: '0.13.0',
      },
      {
        label: 'Date Range Picker',
        to: '/components/date-range-picker',
        icon: 'mdi mdi-calendar-range-outline',
        since: '0.13.0',
      },
      {
        label: 'Date Time Range Picker',
        to: '/components/date-time-range-picker',
        icon: 'mdi mdi-calendar-multiselect-outline',
        since: '0.13.0',
      },
    ],
  },
  {
    title: 'Data',
    items: [
      { label: 'Data Table', to: '/components/data-table', icon: 'mdi mdi-table-large' },
      { label: 'Smart Table', to: '/components/smart-table', icon: 'mdi mdi-table-edit' },
      { label: 'Badge', to: '/components/badge', icon: 'mdi mdi-numeric-1-circle-outline' },
      { label: 'Status Chip', to: '/components/status-chip', icon: 'mdi mdi-label-outline' },
      {
        label: 'Action Menu',
        to: '/components/action-menu',
        icon: 'mdi mdi-dots-vertical',
        since: '0.12.0',
      },
      {
        label: 'Description List',
        to: '/components/description-list',
        icon: 'mdi mdi-format-list-text',
        since: '0.13.0',
      },
      {
        label: 'Avatar',
        to: '/components/avatar',
        icon: 'mdi mdi-account-circle-outline',
        since: '0.13.0',
      },
      {
        label: 'Infinite Scroll',
        to: '/components/infinite-scroll',
        icon: 'mdi mdi-arrow-down-bold-box-outline',
        since: '0.14.0',
      },
      {
        label: 'Kanban',
        to: '/components/kanban',
        icon: 'mdi mdi-view-column-outline',
        since: '0.18.0',
      },
      {
        label: 'Sortable List',
        to: '/components/sortable-list',
        icon: 'mdi mdi-drag-vertical',
        since: '0.18.0',
      },
      {
        label: 'Chart',
        to: '/components/chart',
        icon: 'mdi mdi-chart-line',
        since: '0.18.0',
      },
      {
        label: 'Stat Card',
        to: '/components/stat-card',
        icon: 'mdi mdi-chart-box-outline',
        since: '0.18.0',
      },
      {
        label: 'Tree View',
        to: '/components/tree-view',
        icon: 'mdi mdi-file-tree-outline',
        since: '0.19.0',
      },
      {
        label: 'Timeline',
        to: '/components/timeline',
        icon: 'mdi mdi-timeline-text-outline',
        since: '0.19.0',
      },
      {
        label: 'Calendar View',
        to: '/components/calendar-view',
        icon: 'mdi mdi-calendar-month-outline',
        since: '0.19.0',
      },
      {
        label: 'Filter Bar',
        to: '/components/filter-bar',
        icon: 'mdi mdi-filter-outline',
        since: '0.19.0',
      },
    ],
  },
  {
    title: 'Navigation',
    items: [
      { label: 'Sidebar', to: '/components/sidebar', icon: 'mdi mdi-dock-left' },
      { label: 'Tabs', to: '/components/tabs', icon: 'mdi mdi-tab' },
      {
        label: 'Pagination',
        to: '/components/pagination',
        icon: 'mdi mdi-page-next-outline',
        since: '0.14.0',
      },
      {
        label: 'Table of Contents',
        to: '/components/table-of-contents',
        icon: 'mdi mdi-table-of-contents',
        since: '0.19.0',
      },
    ],
  },
  {
    title: 'Layout',
    items: [
      {
        label: 'Card',
        to: '/components/card',
        icon: 'mdi mdi-card-outline',
        since: '0.12.0',
      },
      {
        label: 'Page Header',
        to: '/components/page-header',
        icon: 'mdi mdi-page-layout-header',
        since: '0.12.0',
      },
      {
        label: 'Action Bar',
        to: '/components/action-bar',
        icon: 'mdi mdi-dock-bottom',
        since: '0.12.0',
      },
    ],
  },
  {
    title: 'Feedback',
    items: [
      { label: 'Alert', to: '/components/alert', icon: 'mdi mdi-alert-circle-outline' },
      {
        label: 'Empty State',
        to: '/components/empty-state',
        icon: 'mdi mdi-tray',
        since: '0.12.0',
      },
      { label: 'Dialog', to: '/components/dialog', icon: 'mdi mdi-message-text-outline' },
      {
        label: 'Drawer',
        to: '/components/drawer',
        icon: 'mdi mdi-page-layout-sidebar-right',
        since: '0.13.0',
      },
      { label: 'Confirm', to: '/components/confirm', icon: 'mdi mdi-help-circle-outline' },
      { label: 'Toast', to: '/components/toast', icon: 'mdi mdi-bell-outline' },
      { label: 'Tooltip', to: '/components/tooltip', icon: 'mdi mdi-tooltip-text-outline' },
      { label: 'Skeleton', to: '/components/skeleton', icon: 'mdi mdi-image-outline' },
      {
        label: 'Progress',
        to: '/components/progress',
        icon: 'mdi mdi-progress-helper',
        since: '0.14.0',
      },
      {
        label: 'Spinner',
        to: '/components/spinner',
        icon: 'mdi mdi-loading',
        since: '0.14.0',
      },
    ],
  },
];

export const routes: RouteRecordRaw[] = [
  { path: '/', component: () => import('./pages/HomePage.vue') },
  { path: '/installation', component: () => import('./pages/InstallationPage.vue') },
  { path: '/theming', component: () => import('./pages/ThemingPage.vue') },
  { path: '/changelog', component: () => import('./pages/ChangelogPage.vue') },
  { path: '/roadmap', component: () => import('./pages/RoadmapPage.vue') },
  { path: '/guides/form', component: () => import('./pages/guides/FormPage.vue') },
  { path: '/guides/layout', component: () => import('./pages/guides/LayoutPage.vue') },
  {
    path: '/examples/shop-admin',
    component: () => import('./pages/examples/ShopAdminPage.vue'),
  },
  { path: '/examples/hr-portal', component: () => import('./pages/examples/HrPortalPage.vue') },
  { path: '/examples/warehouse', component: () => import('./pages/examples/WarehousePage.vue') },
  { path: '/components/button', component: () => import('./pages/components/ButtonPage.vue') },
  {
    path: '/components/text-field',
    component: () => import('./pages/components/TextFieldPage.vue'),
  },
  { path: '/components/textarea', component: () => import('./pages/components/TextareaPage.vue') },
  {
    path: '/components/number-field',
    component: () => import('./pages/components/NumberFieldPage.vue'),
  },
  {
    path: '/components/money-field',
    component: () => import('./pages/components/MoneyFieldPage.vue'),
  },
  { path: '/components/select', component: () => import('./pages/components/SelectPage.vue') },
  {
    path: '/components/autocomplete',
    component: () => import('./pages/components/AutocompletePage.vue'),
  },
  {
    path: '/components/file-upload',
    component: () => import('./pages/components/FileUploadPage.vue'),
  },
  { path: '/components/checkbox', component: () => import('./pages/components/CheckboxPage.vue') },
  { path: '/components/switch', component: () => import('./pages/components/SwitchPage.vue') },
  {
    path: '/components/radio-group',
    component: () => import('./pages/components/RadioGroupPage.vue'),
  },
  {
    path: '/components/checkbox-group',
    component: () => import('./pages/components/CheckboxGroupPage.vue'),
  },
  {
    path: '/components/date-picker',
    component: () => import('./pages/components/DatePickerPage.vue'),
  },
  {
    path: '/components/date-time-picker',
    component: () => import('./pages/components/DateTimePickerPage.vue'),
  },
  {
    path: '/components/time-picker',
    component: () => import('./pages/components/TimePickerPage.vue'),
  },
  {
    path: '/components/date-range-picker',
    component: () => import('./pages/components/DateRangePickerPage.vue'),
  },
  {
    path: '/components/date-time-range-picker',
    component: () => import('./pages/components/DateTimeRangePickerPage.vue'),
  },
  {
    path: '/components/data-table',
    component: () => import('./pages/components/DataTablePage.vue'),
  },
  {
    path: '/components/smart-table',
    component: () => import('./pages/components/SmartTablePage.vue'),
  },
  { path: '/components/alert', component: () => import('./pages/components/AlertPage.vue') },
  {
    path: '/components/empty-state',
    component: () => import('./pages/components/EmptyStatePage.vue'),
  },
  {
    path: '/components/action-menu',
    component: () => import('./pages/components/ActionMenuPage.vue'),
  },
  { path: '/components/badge', component: () => import('./pages/components/BadgePage.vue') },
  {
    path: '/components/status-chip',
    component: () => import('./pages/components/StatusChipPage.vue'),
  },
  { path: '/components/dialog', component: () => import('./pages/components/DialogPage.vue') },
  { path: '/components/drawer', component: () => import('./pages/components/DrawerPage.vue') },
  {
    path: '/components/description-list',
    component: () => import('./pages/components/DescriptionListPage.vue'),
  },
  { path: '/components/avatar', component: () => import('./pages/components/AvatarPage.vue') },
  { path: '/components/confirm', component: () => import('./pages/components/ConfirmPage.vue') },
  { path: '/components/toast', component: () => import('./pages/components/ToastPage.vue') },
  { path: '/components/tooltip', component: () => import('./pages/components/TooltipPage.vue') },
  { path: '/components/sidebar', component: () => import('./pages/components/SidebarPage.vue') },
  { path: '/components/tabs', component: () => import('./pages/components/TabsPage.vue') },
  { path: '/components/card', component: () => import('./pages/components/CardPage.vue') },
  {
    path: '/components/page-header',
    component: () => import('./pages/components/PageHeaderPage.vue'),
  },
  {
    path: '/components/action-bar',
    component: () => import('./pages/components/ActionBarPage.vue'),
  },
  { path: '/components/skeleton', component: () => import('./pages/components/SkeletonPage.vue') },
  { path: '/components/progress', component: () => import('./pages/components/ProgressPage.vue') },
  { path: '/components/spinner', component: () => import('./pages/components/SpinnerPage.vue') },
  {
    path: '/components/scan-field',
    component: () => import('./pages/components/ScanFieldPage.vue'),
  },
  { path: '/components/kanban', component: () => import('./pages/components/KanbanPage.vue') },
  {
    path: '/components/sortable-list',
    component: () => import('./pages/components/SortableListPage.vue'),
  },
  { path: '/components/chart', component: () => import('./pages/components/ChartPage.vue') },
  { path: '/components/stat-card', component: () => import('./pages/components/StatCardPage.vue') },
  {
    path: '/components/pagination',
    component: () => import('./pages/components/PaginationPage.vue'),
  },
  {
    path: '/components/infinite-scroll',
    component: () => import('./pages/components/InfiniteScrollPage.vue'),
  },
  {
    path: '/components/tree-view',
    component: () => import('./pages/components/TreeViewPage.vue'),
  },
  {
    path: '/components/timeline',
    component: () => import('./pages/components/TimelinePage.vue'),
  },
  {
    path: '/components/calendar-view',
    component: () => import('./pages/components/CalendarViewPage.vue'),
  },
  {
    path: '/components/filter-bar',
    component: () => import('./pages/components/FilterBarPage.vue'),
  },
  {
    path: '/components/transfer-list',
    component: () => import('./pages/components/TransferListPage.vue'),
  },
  {
    path: '/components/table-of-contents',
    component: () => import('./pages/components/TableOfContentsPage.vue'),
  },
  {
    path: '/examples/project-tracker',
    component: () => import('./pages/examples/ProjectTrackerPage.vue'),
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];
