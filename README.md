<p align="center">
  <img src="https://raw.githubusercontent.com/james-tanuwidjaja/vue3-components-library/main/docs/public/logo.png" alt="Jt Components logo" width="120" height="120" />
</p>

# Jt Components for Vue 3

[![npm](https://img.shields.io/npm/v/@james-tanuwidjaja/vue3-components.svg)](https://www.npmjs.com/package/@james-tanuwidjaja/vue3-components)
[![CI](https://github.com/james-tanuwidjaja/vue3-components-library/actions/workflows/ci.yml/badge.svg)](https://github.com/james-tanuwidjaja/vue3-components-library/actions/workflows/ci.yml)
[![Docs](https://github.com/james-tanuwidjaja/vue3-components-library/actions/workflows/deploy-docs.yml/badge.svg)](https://james-tanuwidjaja.github.io/vue3-components-library/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Vue 3.5+](https://img.shields.io/badge/vue-3.5%2B-42b883.svg)

Vue 3 components for data-heavy apps: forms with built-in validation, tabs and step-by-step forms, editable data tables, promise-based dialogs, confirms and toasts, and an app shell. One `createJt()` plugin, one precompiled CSS file, and a theme you change with CSS variables.

**[Documentation and live examples →](https://james-tanuwidjaja.github.io/vue3-components-library/)**

## Install

```bash
npm install @james-tanuwidjaja/vue3-components
```

## Quick start

```ts
import { createApp } from 'vue';
import { createJt } from '@james-tanuwidjaja/vue3-components';
import '@james-tanuwidjaja/vue3-components/styles';

import App from './App.vue';

createApp(App).use(createJt()).mount('#app');
```

Every `Jt*` component is now registered globally. For `openDialog()`, `confirm()` and `notify()`, mount `<JtDialogProvider />` and `<JtToastProvider />` once in your root component. Pass `createJt({ theme: { colors, radius } })` to set your brand; see [Theming](https://james-tanuwidjaja.github.io/vue3-components-library/theming).

`JtChart` draws with [Chart.js](https://www.chartjs.org/), an optional peer dependency: if you use it, `npm install chart.js`, register it and pass `createJt({ chart: Chart })`; see [Chart](https://james-tanuwidjaja.github.io/vue3-components-library/components/chart).

## Components

| Group | Components |
| --- | --- |
| Form inputs | `JtButton` · `JtTextField` · `JtTextarea` · `JtNumberField` · `JtMoneyField` · `JtSelect` · `JtAutocomplete` · `JtFileUpload` · `JtScanField` |
| Selection controls | `JtCheckbox` · `JtSwitch` · `JtRadioGroup` · `JtCheckboxGroup` · `JtTransferList` |
| Pickers | `JtDatePicker` · `JtDateTimePicker` · `JtTimePicker` · `JtDateRangePicker` · `JtDateTimeRangePicker` |
| Forms | `JtForm` |
| Data | `JtDataTable` · `JtSmartTable` · `JtActionMenu` · `JtActionMenuItem` · `JtDescriptionList` · `JtBadge` · `JtStatusChip` · `JtAvatar` · `JtAvatarGroup` · `JtInfiniteScroll` · `JtKanban` · `JtSortableList` · `JtChart` · `JtStatCard` · `JtTreeView` · `JtTimeline` · `JtCalendarView` · `JtFilterBar` |
| Navigation | `JtTabs` · `JtTabPanel` · `JtPagination` · `JtTableOfContents` |
| Feedback | `JtAlert` · `JtEmptyState` · `JtDialog` · `JtDialogProvider` · `JtDrawer` · `JtToast` · `JtToastProvider` · `JtTooltip` · `JtSkeleton` · `JtProgress` · `JtSpinner` |
| Layout | `JtLayout` · `JtHeader` · `JtSidebar` · `JtFooter` · `JtPageHeader` · `JtCard` · `JtActionBar` |

What's coming next is in the [roadmap](ROADMAP.md); what changed is in the [changelog](CHANGELOG.md).

## Requirements

Vue 3.5 or later. The package ships ES modules and its own TypeScript types.

## Contributing

Bug reports, ideas and pull requests are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md) for setup, the checks and how pull requests work. Please report security problems privately, as [SECURITY.md](SECURITY.md) explains.

## License

[MIT](LICENSE)
