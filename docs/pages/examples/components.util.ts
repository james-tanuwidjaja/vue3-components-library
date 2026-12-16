/**
 * Lists the library components an example app uses, read from its source files, so the
 * "Components used" list on each example page can't drift from the code.
 */

/** Docs page of every exported component (the folders in src/components/, minus internal/). */
export const COMPONENT_DOCS: Record<string, string> = {
  JtActionBar: '/components/action-bar',
  JtActionMenu: '/components/action-menu',
  JtActionMenuItem: '/components/action-menu',
  JtAlert: '/components/alert',
  JtAutocomplete: '/components/autocomplete',
  JtAvatar: '/components/avatar',
  JtAvatarGroup: '/components/avatar',
  JtBadge: '/components/badge',
  JtButton: '/components/button',
  JtCard: '/components/card',
  JtCheckbox: '/components/checkbox',
  JtCheckboxGroup: '/components/checkbox-group',
  JtDataTable: '/components/data-table',
  JtDatePicker: '/components/date-picker',
  JtDateRangePicker: '/components/date-range-picker',
  JtDateTimePicker: '/components/date-time-picker',
  JtDateTimeRangePicker: '/components/date-time-range-picker',
  JtDescriptionList: '/components/description-list',
  JtDialog: '/components/dialog',
  JtDialogProvider: '/components/dialog',
  JtDrawer: '/components/drawer',
  JtEmptyState: '/components/empty-state',
  JtFileUpload: '/components/file-upload',
  JtFooter: '/guides/layout',
  JtForm: '/guides/form',
  JtHeader: '/guides/layout',
  JtInfiniteScroll: '/components/infinite-scroll',
  JtLayout: '/guides/layout',
  JtMoneyField: '/components/money-field',
  JtNumberField: '/components/number-field',
  JtPageHeader: '/components/page-header',
  JtPagination: '/components/pagination',
  JtProgress: '/components/progress',
  JtRadioGroup: '/components/radio-group',
  JtSelect: '/components/select',
  JtSidebar: '/components/sidebar',
  JtSkeleton: '/components/skeleton',
  JtSmartTable: '/components/smart-table',
  JtSpinner: '/components/spinner',
  JtStatusChip: '/components/status-chip',
  JtSwitch: '/components/switch',
  JtTabPanel: '/components/tabs',
  JtTabs: '/components/tabs',
  JtTextField: '/components/text-field',
  JtTextarea: '/components/textarea',
  JtTimePicker: '/components/time-picker',
  JtToast: '/components/toast',
  JtToastProvider: '/components/toast',
  JtTooltip: '/components/tooltip',
};

export interface UsedComponent {
  name: string;
  to: string;
  /** How the app uses it when it isn't imported directly, e.g. "through notify()". */
  via?: string;
}

const LIBRARY_IMPORT = /import\s*\{([^}]*)\}\s*from\s*'@james-tanuwidjaja\/vue3-components'/g;

/** Components imported by the given `.vue` / `.ts` sources, plus those behind the helpers. */
export function usedComponents(sources: string[]): UsedComponent[] {
  const names = new Set<string>();
  for (const source of sources) {
    for (const match of source.matchAll(LIBRARY_IMPORT)) {
      for (const name of match[1].split(',').map((part) => part.trim())) {
        if (name in COMPONENT_DOCS) names.add(name);
      }
    }
  }
  const used: UsedComponent[] = [...names].map((name) => ({ name, to: COMPONENT_DOCS[name] }));

  // confirm(), openDialog() and notify() render through the providers mounted at the app root.
  const all = sources.join('\n');
  const dialogs = [
    /\bconfirm(\.danger)?\(/.test(all) && 'confirm()',
    /\bopenDialog\(/.test(all) && 'openDialog()',
  ];
  const via = dialogs.filter(Boolean).join(' and ');
  if (via) used.push({ name: 'JtDialogProvider', to: COMPONENT_DOCS.JtDialogProvider, via });
  if (/\bnotify(\.\w+)?\(/.test(all)) {
    used.push({ name: 'JtToast', to: COMPONENT_DOCS.JtToast, via: 'notify()' });
    used.push({ name: 'JtToastProvider', to: COMPONENT_DOCS.JtToastProvider, via: 'notify()' });
  }
  return used.sort((a, b) => a.name.localeCompare(b.name));
}

const REPO = 'https://github.com/james-tanuwidjaja/vue3-components-library';

/** The example app's folder on GitHub. */
export const sourceUrl = (folder: string): string => `${REPO}/tree/main/docs/examples/${folder}`;

/** `import.meta.glob(..., { query: '?raw', import: 'default', eager: true })` keyed by file name. */
export function rawFiles(files: Record<string, unknown>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(files).map(([path, text]) => [path.split('/').pop()!, String(text)]),
  );
}
