# Changelog

All notable changes to `@james-tanuwidjaja/vue3-components` are listed here, newest first.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). While the version is 0.x, a breaking change bumps the minor version.

## [0.19.1] - 2026-12-31

### Fixed
- Links in `JtSidebar`, `JtPageHeader` (breadcrumbs and the back arrow) and `JtFileUpload` no longer run `javascript:` or `vbscript:` URLs, so a URL that comes from a user or an API can't start a script in your app. Such a link has no `href`, and `JtFileUpload` shows the file name as text; all other URLs work as before.
- The `email()` rule no longer freezes the page on a very long text made to slow it down. It accepts the same addresses as before.

## [0.19.0] - 2026-12-24

### Added
- **`JtTreeView`**: a tree of nested, expandable items such as departments, categories or warehouse locations. `v-model` holds the picked key with `selection-mode="single"`, or with `"multiple"` an array of the checked items that have no children: a parent's checkbox follows its children and checks or unchecks them all. `v-model:expanded` holds the open items, `search` shows only the matches with their parents, and the `#item` and `#append` slots draw your own content. Works with the arrow keys, Home, End, Enter, Space and typing a letter.
- **`JtTimeline`**: a vertical history of events, such as an order's steps or the changes to a record, with a date, a color and an icon for each. `group-by-day` puts a heading above each day, `density="compact"` fits a drawer, and slots draw the title, the description or the whole item.
- **`JtCalendarView`**: a month of events, such as a team's leave or a project's tasks, with multi-day events drawn as one bar across the days. `v-model:month` is the shown month (`YYYY-MM`), `event-click` and `day-click` report clicks, `week-starts-on` picks the first day of the week (Sunday by default), and days with more than `max-events` show a "+2 more" button with the rest.
- **`JtFilterBar`**: a row of filters above a list. Describe the `filters` (text, select, date, date range or a checkbox) and `v-model` holds one object with only the filters in use, ready for your API; typing waits for a pause. With `v-model:saved` users can save a set of filters under a name and apply it later, and your app decides where to keep them. A `#filter-<key>` slot puts any field in the row.
- **`JtTransferList`**: move items between two lists, such as assigning permissions to a role. `v-model` holds the values on the right, in the order they were moved. It's a form field like the others (`name`, `rules`, `required`, `disabled`), with `searchable` lists and an `#item` slot.
- **`JtTableOfContents`**: an "On this page" list of the headings in a page, a dialog or a long form. It finds the headings in `container` by itself (or takes `items`), gives them ids, highlights the section you are reading and scrolls to the one you click. `offset` leaves room for a sticky header, and `:update-hash="false"` leaves the address bar alone.

## [0.18.0] - 2026-12-17

### Added
- **`JtKanban`**: a board of columns with cards you drag from one column to another, such as tasks by status or orders by stage. Pass all cards as one flat array with `v-model` (rows from your API) and the `columns`; each card goes in the column its `status` field names (`item-column` changes the field). Dropping a card emits the updated array once and a `move` event with `{ item, from, to, index }` for saving that row. Cards drag with a mouse, pen or finger, with a line where they will land, and move with the keyboard (Space, then the arrow keys). A column's `limit` shows `count/limit` and turns red when over, `can-move` decides which columns accept a card, and the `#card`, `#column-header`, `#column-footer` and `#empty` slots draw your own content.
- **`JtSortableList`**: a list of cards you put in order by dragging a grip (or the whole card with `:handle="false"`), with a mouse, pen, finger or the keyboard. `v-model` is the ordered array, emitted once on drop with a `move` event (`{ item, from, to }`); the `#item` slot draws each card.
- **`JtChart`**: line, area, bar, pie and doughnut charts drawn by Chart.js in the theme's colors, light and dark. Chart.js is an optional peer dependency: install it, register what you use and pass `createJt({ chart: Chart })`. Pass `labels` and `datasets`; `stacked`, `horizontal`, `legend` and `height` cover the usual needs, `options` is merged into the Chart.js options for the rest, and `point-click` reports the clicked point. The values are also in a table for screen readers.
- **`JtScanField`**: a field for barcode scanners that type like a keyboard. Each code ending in Enter emits `scan` (trimmed); the field clears and keeps focus for the next scan, and Enter never submits the form. The same code again within `repeat-delay` (1 second) emits `duplicate` instead; `min-length` ignores short reads, and `reset()` and `focus()` are exposed.
- **`JtStatCard`**: a number with a label for dashboards, formatted as a number, money, a percentage or by your function with the `createJt()` separators, a `trend` in percent with an arrow (green for a rise, red for a fall, swapped by `invert-trend`), an optional `sparkline` of its history, an `#icon` slot and a `loading` state.
- `createJt({ chart })` takes the Chart.js `Chart` class for `JtChart`.

## [0.17.0] - 2026-12-17

### Added
- `aria-label`, `aria-labelledby` and `aria-describedby` set on `JtSelect`, `JtAutocomplete`, `JtDatePicker`, `JtDateTimePicker`, `JtDateRangePicker`, `JtDateTimeRangePicker` or `JtTimePicker` now reach the control you type in or open, not the field's wrapper, so a field without a visible label (in a header or a toolbar) still has a name for screen readers: `<JtSelect :items="sites" aria-label="Location" />`. Other attributes, such as `class` and `style`, stay on the wrapper.

### Fixed
- Selects, autocompletes, date and time pickers, action menus, table filters and column menus, and tooltips open above the dialog or drawer they are in instead of behind it, also in stacked dialogs and drawers.
- Esc in an open select, autocomplete, date or time picker, or action menu inside a dialog closes only that list or calendar; the next Esc closes the dialog. An open list in the mobile sidebar no longer closes the sidebar with it.
- `JtDatePicker` and `JtDateTimePicker` close their calendar on Esc.
- `JtSelect`, `JtDatePicker` and `JtDateTimePicker` are named by their label for screen readers (they had no accessible name), and the date pickers' field is announced as a combobox.
- `JtActionBar` in a `padding="none"` `JtCard`, such as under a table, gets side padding like the card's header and footer instead of touching the card's borders.
- `min()` and `max()` work in the `rules` of `JtNumberField` and `JtMoneyField` in TypeScript without a cast, and `pattern()` and `email()` in those of `JtDatePicker` and `JtTimePicker`: the rule helpers now accept `null` and `undefined` in their types. Empty values pass as before.

## [0.16.0] - 2026-12-15

### Added
- `JtDatePicker` and `JtDateTimePicker` have a Today button under the calendar, so getting back to today's date after paging to an old month is one click. In `JtDatePicker` it picks today and closes; in `JtDateTimePicker` it moves the day to today, keeps the time and waits for OK. It's disabled when `min`, `max` or `disabled-date` rule out today. It shows by default: `:today-button="false"` hides it (or `createJt({ defaults: { JtDatePicker: { todayButton: false } } })` everywhere), and `today-label` changes its text.

## [0.15.0] - 2026-12-15

### Added
- `JtDataTable` rows can open a details area under them: give the `#expanded` slot (it gets the `row`) and a click on the row, or on its chevron, opens it. Clicks on buttons, links and fields in the row still do their own thing. `v-model:expanded` holds the open rows' keys, and `single-expand` keeps one open at a time.
- `JtDataTable` row selection: `selectable` adds a checkbox column, and `v-model:selected` holds the checked rows' keys. The header checkbox selects every filtered row on all pages. While rows are selected, the `#bulk-actions` slot shows above the table with the selected rows and a way to clear them.
- `JtDataTable` server-side mode: with `server`, `items` is one page your API already filtered and sorted. The table emits `update:options` with `{ page, pageSize, sort, filters }` when it mounts and whenever one of them changes (filters wait for a pause in typing, `filter-debounce`), and `total-items` sets the page count.
- `JtDataTable` column picker: `column-toggle` adds a Columns menu above the table, bound with `v-model:hidden-columns` so you can save the choice.
- `JtDataTable` CSV export: `exportable` adds an Export CSV button, and the table's `exportCsv()` method exports all filtered rows or only the selected ones, with the visible columns and the values as shown. `toCsv(columns, rows)` builds the same text for your own use.
- `JtDataTable` sticky header and first column: `sticky-header` with a `max-height` keeps the header in view while the rows scroll, and `sticky-first-column` keeps the first column in view while scrolling sideways, with a soft shadow at its edge only while rows scroll under it.
- `useTableData()` takes an optional fourth argument for `pagination` and server mode, and returns `total`.
- Money columns: `type: 'money'` in `JtDataTable` and `JtSmartTable` formats amounts with the `createJt()` money settings, and a column's `money: { symbol, thousands, decimal, precision }` overrides them. Money cells are right-aligned, the filter takes a minimum and a maximum amount, and `JtSmartTable` edits them with a `JtMoneyField`. `JtDescriptionList` items take `type: 'money'` too.
- `createJt({ locale: { money: { symbol } } })` sets the currency symbol for money columns, and `JtMoneyField` shows it as its prefix unless you set `prefix`.
- `JtSmartTable` saves through your API: `save(row, { isNew, original })` and `remove(rows)` return promises. The Save button shows a spinner while saving; if your server rejects the row, it stays in edit mode and the errors show on the matching cells, or under the row.
- `JtSmartTable` batch editing: with `batch`, saved rows stay as marked, pending changes until Save all sends them to `save-all` in one call (errors from your server show on each row) or Discard throws them away. Revert puts one changed row back.
- `JtSmartTable` row selection with Delete selected (`selectable`, `v-model:selected`, `#bulk-actions`), CSV export (`exportable`, `exportCsv()`) and CSV import (`importable`, `importCsv()`): each imported line is checked against the column types and rules, valid lines join as unsaved changes for review, a line with an existing row's key updates that row after asking (only the columns in the file change), and skipped lines are listed with the reason.
- `JtSmartTable` import modes and your own import: `import-mode` is `'upsert'` (update rows with a known key, add the others), `'add'` (always add) or `'update'` (only update rows with a known key, and list the others). `import-handler` takes over the Import CSV button: it gets the rows read from the file, so you can send them to your API, and `context.apply()` runs the built-in import when you want it. `importRows(rows)` imports rows you read yourself, such as from an Excel file, with the same matching and rule checks.
- `JtSmartTable` edits any column with your own input through an `#edit:<column key>` slot, starts new rows with `default-row` values, locks rows with `can-edit` and `can-delete`, and copies a row into the Add form with `duplicable`.
- `JtSmartTable` keyboard editing: double-click a row to edit it, Enter saves and Esc cancels.
- `JtSmartTable` asks before throwing away unsaved input: Cancel, Esc, paging, sorting, filtering, starting another edit, Revert, Discard and an import while a row is being edited, and the browser asks when the tab is closed. `hasUnsavedChanges` and `confirmDiscard()` let you ask the same when closing a drawer or leaving a page.
- `JtSmartTable` has the `JtDataTable` options for row details (`#expanded`), the Columns menu, sticky header and first column, and server mode.
- `parseCsv(text)` reads CSV text into rows, the counterpart of `toCsv()`.
- Date pickers jump to far-off months: click the month or the year in the calendar heading of `JtDatePicker`, `JtDateTimePicker`, `JtDateRangePicker` or `JtDateTimeRangePicker` to pick from a month grid or a scrolling year list (a year then shows its months). Months and years outside `min` and `max`, and months where `disabled-date` blocks every day, can't be picked. The arrow keys move in the grid and Esc goes back to the days.

### Changed
- `JtSmartTable` asks before deleting a row (`confirm.danger()`, so the app needs a `<JtDialogProvider />`). Set `delete-mode="undo"` to delete at once with Undo in a toast instead. Its Add button moved into a toolbar above the table, and the Edit and Delete buttons are no longer disabled while another row is being edited (you are asked first if that would lose changes).

### Fixed
- `JtDataTable` date cells stay on one line instead of breaking at a hyphen in narrow columns.
- `JtDataTable` and `JtSmartTable` with `:pagination="false"` now show every row instead of only the first page.

## [0.14.0] - 2026-12-15

### Added
- **`JtProgress`**: a bar, or a ring with `variant="circular"`, that fills up to `value` out of `max` (100 by default) for uploads, imports and other long tasks. Without a `value` it moves on its own until the task's length is known. `show-value` prints the percentage, and the default slot shows your own text instead, such as "3 of 10 files". Six colors, three sizes or any pixel size; `label` tells screen readers what is in progress.
- **`JtSpinner`**: a spinning ring for something that is loading. It takes the color of the text around it unless you set `color`, comes in three sizes or any pixel size, and screen readers announce "Loading" (or your `label`; `label=""` hides it from them when the text next to it already says so).
- **`JtPagination`**: the tables' page buttons as a component of its own, for lists you page yourself, such as results from your API. Bind `v-model:page` and pass the `total` number of items; it shows "1–10 of 250" (`show-range`, or the `range` slot for your own text) and, with `page-size-options`, a Per page picker bound with `v-model:page-size`. The `change` event fires once for any page or page size change, with both values.
- **`JtCheckboxGroup`**: several checkboxes bound to one array value, with the same `items`, `item-value` and `item-label` as `JtRadioGroup`. The value keeps the order of the items, and objects are compared by content. `select-all` adds a Select all checkbox that shows a dash when only some are checked. Works in a `JtForm` with rules, reset and the dirty check.
- **`JtInfiniteScroll`**: loads more items as you scroll near the end of a list. It emits `load` with a `done` function and shows a spinner until you call it; `done('empty')` shows that there is nothing more and `done('error')` offers Try again (all three can be replaced with slots). Give it a `height` to scroll on its own, or let the page scroll. `reset()` starts over after a new search.
- **`JtAutocomplete`**: search as you type, for picking a person, customer or product from a long list. Pass a `search` function that loads options from your API: it waits for a pause in typing (`debounce`), shows a spinner, cancels the previous request through an `AbortSignal`, ignores answers that come back out of order and offers Try again when a search fails. Or emit `search` and pass your own `items`, or filter a local `items` list. The model holds the item's value, or the whole item with `return-object`; `initial-items` shows the current value's label on edit pages before anything is searched. `multiple` picks several as chips. Works in a `JtForm` with rules, reset and the dirty check.
- **`JtFileUpload`**: drag and drop or browse, with `accept`, `max-size` and `max-files` rules (rejected files are listed under the field and emitted as `reject`), upload progress, cancel, retry and a list of attached files. Pass an `upload(file, { onProgress, signal })` function to send each file your way: a presigned URL straight to storage, your API, or in chunks. The docs have a recipe for each. Without it, the picked files stay in the model for you to send with your form. The model is a list of files with their `status`, `progress` and your upload's `result`, so a form can wait for uploads and save the ids. Files already on the server can be listed with a link.

### Fixed
- The page buttons of `JtDataTable` and `JtSmartTable` now tell screen readers which page each button goes to and which one is the current page.

## [0.13.0] - 2026-12-14

### Added
- **`JtTimePicker`**: a time of day, typed (`0830`, `8:30 pm`) or picked from hour and minute columns. The value is always a 24-hour `HH:mm` string; `display-format="hh:mm a"` shows AM/PM. Limit it with `min`, `max` and `minute-step`.
- **`JtDateRangePicker`**: a first and last day in one field, for periods and report filters, with two months side by side (one on phones). Bind one `{ start, end }` value with `v-model`, or two separate fields with `v-model:start` and `v-model:end`; in a `JtForm`, `start-name` and `end-name` make reset and the dirty check work on those two fields. `presets` adds shortcuts such as Last 7 days and This month, or takes your own list. Limit the range with `min`, `max`, `min-days` and `max-days`.
- **`JtDateTimeRangePicker`**: the same with times, as `Date` values, confirmed with OK.
- `JtDatePicker` and `JtDateTimePicker` have a `disabled-date` prop, also on the range pickers: a function that returns `true` for days that can't be picked, such as weekends and holidays.
- `JtDataTable` and `JtSmartTable` can filter a date column by a period: set `filter: 'range'` on the column.
- `createJt({ locale: { timeFormat } })` sets the time format for the whole app, e.g. `'hh:mm a'` for a 12-hour clock. Date-times follow it unless you also set `dateTimeFormat`.
- `useField()` takes an optional `initialValue` function, for a field whose value isn't stored under one form `name`.
- **`JtDrawer`**: a panel that slides in from the right (or `side="left"`) to show or edit a record without leaving the list. Bind it with `v-model:open`; it has a title, header `actions`, a body that scrolls on its own and a `footer`. By default it dims the page, stops it from scrolling and keeps Tab inside, and the × button, Esc or a click on the dimmed page close it; focus goes back to what opened it. `:modal="false"` keeps the page usable, so you can pick another row while it's open. `before-close` can keep it open, e.g. to ask about unsaved changes with `confirm()`, and `persistent` ignores Esc and the dimmed page. Set the width with `width` or the `--jt-drawer-width` CSS variable.
- **`JtDescriptionList`**: a read-only grid of labels and values for detail pages. Pass the fields as `items` and the record as `data`; values are formatted like table columns of the same `type` (dates, Yes/No, a select option's label) or with your own `format`, and empty ones show `—`. Choose the number of `columns`, labels above or beside the values (`layout`), `divided` lines and `span` for wide items; a narrow container shows one column. `item-<key>` slots render a value your way.
- **`JtAvatar` and `JtAvatarGroup`**: a person's picture, or their initials when there is none or it fails to load. The initials' color comes from the name, so each person keeps the same color; `color` sets your own. Five sizes or any pixel size, round or `rounded`. `JtAvatarGroup` overlaps a list of people and sums up the rest as `+N` (`max`, and `total` for people you haven't loaded).

## [0.12.1] - 2026-12-12

### Fixed
- The sort arrows in `JtDataTable` and `JtSmartTable` headers are now drawn as icons in the header's text color. On iPhones and iPads the arrow of an unsorted column used to show as a blue emoji.

## [0.12.0] - 2026-12-12

### Added
- **`JtActionMenu`**: a ⋮ button that opens a list of actions, for row actions in tables and "More" buttons. Give the actions as an `items` array or as `<JtActionMenuItem>` children (or both); each can have an icon, the `danger` color, `disabled`, `hidden` (handy for actions a row or user isn't allowed to run) or be a `divider`. Picking one calls its `onSelect` and emits `select`. It works from the keyboard (arrow keys, Home, End, Esc) and puts focus back on the trigger when it closes. Replace the ⋮ button with the `trigger` slot; `size="sm"` fits dense table rows.
- **`JtEmptyState`**: what to show when a list, table or search has nothing to show. `type` picks the icon (`empty`, `search` or `error`), with a title, a description, an `actions` slot for buttons such as Create or Try again, and two sizes.
- **`JtCard`**: a surface with a title, subtitle, header actions, body and footer, drawn `outlined` (default), `elevated` or `flat`, with `padding` `md`, `sm` or `none` (for a table or list that reaches the edges). Set `collapsible` to fold a form section away from its header (`v-model:open`); the fields inside stay mounted, so a `JtForm` still validates them.
- **`JtPageHeader`**: the top of a page, with breadcrumbs on a line above and the back arrow, title, subtitle and actions in one row. Give the breadcrumbs as an array and the back target as `back-to`, rendered through `link-component` (e.g. `RouterLink`), or replace them with slots. The back arrow also shows when you listen to `@back`, so you can check for unsaved changes first.
- **`JtActionBar`**: a row of buttons such as Save and Cancel that sticks to the bottom of the screen while you scroll a long form, and stops at the end of the form. `align` puts the buttons at the `end` (default), `start` or spreads them out (`between`); `:sticky="false"` keeps it in place.
- `JtTabs` has a `sticky` prop that keeps the tab list in view while the page scrolls (offset with the `--jt-tabs-sticky-top` CSS variable), and a `sticky-actions` prop that keeps Back and Next at the bottom of the screen.
- `JtDataTable` and `JtSmartTable` have an `empty` slot that replaces `noDataText`. Its `filtered` prop tells "no data" from "no results", and `clearFilters()` clears the column filters. `useTableData()` also returns `clearFilters()`.

## [0.11.0] - 2026-12-12

### Added
- **`JtAlert`**: an inline message box for page and form notices, in `info` (default), `success`, `warning` and `danger`, drawn `tonal` (default), `outlined` or `filled`. It has an optional title, an icon by color (`icon`, or the `icon` slot), an `actions` slot for buttons, and a `closable` × button that emits `close`. Warning and danger alerts are announced to screen readers at once.
- **`JtBadge`**: a count or short label such as `New`. On its own it's an inline pill; wrap an icon or button in it and it floats over the corner. Counts above `max` (default 99) show as `99+`, `0` is hidden unless `show-zero`, `dot` shows a dot with no text, and `label` gives screen readers the meaning, e.g. "3 unread messages".
- **`JtStatusChip`**: a colored status label for tables and headers, such as Draft, Pending, Approved or Rejected. `color` takes a built-in name (`neutral` by default, plus `JtButton`'s colors) or any CSS color, so you can build your own status presets on top of it. Drawn `tonal` (default), `outlined` or `filled`, with an optional `dot`, two sizes and `prepend`/`append` slots.
- The docs site has a Roadmap page, rendered from ROADMAP.md.
- **`JtLayout` works on phones.** Below `mobileBreakpoint` (default `768` px) the sidebar is a drawer: hidden at first, opened by the header's ☰ button over a dimmed page, and closed by tapping outside it, pressing Esc or picking a page. Set `:mobile-breakpoint="0"` to keep the desktop layout at every width. The header button reports `aria-expanded`.

### Fixed
- Tapping a collapsed `JtSidebar` with `expand-on-hover` on a touch screen no longer opens it with no way to close it; only a mouse or pen hover expands the rail.
- `JtTooltip` no longer opens on a tap and stays stuck open; on touch screens it shows while its trigger has focus.
- Tapping a `JtToast` no longer pauses its timer for good.
- `JtDialog` fits the visible height on mobile browsers, so its buttons aren't hidden behind the address bar.

## [0.10.0] - 2026-12-11

### Added
- **`JtToast`, `JtToastProvider` and `notify()`**: short messages after an action. Mount `<JtToastProvider />` once, then call `notify('Draft saved')` or `notify.success()`, `info()`, `warning()` and `error()` from anywhere. Toasts stack (`max` per position, default 5), close after `duration` (default 4 seconds, `0` keeps them) and pause while hovered or focused. Each toast can have a title, an action button such as Undo, a close button, an icon by color and its own `position`. `notify()` returns a handle: await it to learn how the toast closed (`'timeout'`, `'close'`, `'action'` or `'dismiss'`), or call `close()` and `update()`. `notify.promise()` shows a spinner until a promise settles, then the success or error message. `closeToast()` and `clearToasts()` close them from code.
- **`confirm()` and `confirm.danger()`**: a one-line confirm dialog on top of `openDialog()` that resolves `true` or `false`. Set the title, button labels and color; an icon follows the color. `onConfirm` keeps the dialog open with a spinner until your request finishes and shows its error if it fails; `requireText` makes the user type a name before deleting. Needs `<JtDialogProvider />`.
- **`JtSidebar` can load its menu from your API.** Pass `load` (a function returning a promise of items); the sidebar shows a skeleton while it runs, an error with a retry button when it fails, and has `reload()`, a `loaded` event and an `error` event.
- **`JtSidebar` search.** `searchable` adds a search bar above the menu. It filters in the browser by default, or calls your server with `searchFn` (debounced, stale requests aborted). Choose the levels that match with `searchScope` (`'all'`, `'top'`, `'children'`), the matcher with `searchFilter`, and how results look with `searchView` (`'tree'` or `'flat'` with the parent path). Set `searchable: false` on a menu item to keep it out of the results. The query is available as `v-model:search`.
- `JtSidebar` emits `update:collapsed`, so `v-model:collapsed` works outside `JtLayout`; the search button in rail mode uses it to expand the sidebar.

### Changed
- `JtSidebar` opens the group holding the current page when the items change after mount, not only on first render.

## [0.9.1] - 2026-11-29

### Changed
- Requires `@floating-ui/vue` 2.0.1 or newer and `date-fns` 4.4.0 or newer, the versions the library is now built and tested with.
- Published from GitHub Actions with [npm provenance](https://docs.npmjs.com/generating-provenance-statements), so you can check that the package was built from this repository (`npm audit signatures`).

## [0.9.0] - 2026-11-29

### Added
- **`JtTabs` and `JtTabPanel`**: tabs on the left, right or top of the content (side tabs move on top when space is narrow). With `linear` they become steps: Next validates the current step, a `before-next` guard can add an async check, and a later step opens only once the steps before it are completed. Wrapped in one `JtForm`, a single submit validates the fields in every tab and marks each tab that has errors with a count.
- **`--jt-tabs-list-width`** sets the width of side tabs (default `14rem`).
- `JtFieldHandle` has an optional `hasError()`, filled in by `useField()`, so containers can tell which fields show an error.

## [0.8.0] - 2026-11-29

### Added
- **`JtButton` `variant="tonal"`**: a soft tinted fill in any color. With `color="secondary"` it gives a neutral button for quiet actions such as Cancel.
- **Radius tokens** `--radius-jt-sm`, `--radius-jt-lg` and `--radius-jt-full`, derived from the base radius. Setting the base to `0` gives square corners everywhere.
- **Elevation and motion tokens**: `--jt-shadow-sm`, `--jt-shadow-popover`, `--jt-shadow-dialog`, `--jt-overlay`, `--jt-duration` and `--jt-ease`.

### Changed
- **New look for every component.** Pill-shaped buttons, white fields with a soft border and a blue ring when focused (disabled fields turn flat gray), rounder dialogs, menus and tables, a neutral sidebar (gray icons, and the selected item is a gray pill instead of blue), lighter borders and gentle shadows and transitions. Prop, event, slot and class names are unchanged, but the default appearance is different, so check your screens after upgrading.
- **New default colors.** The primary color is now `#0a6cff`, the grays are softer and the semantic colors are retuned. Colors you set through `createJt({ theme: { colors } })` or `--jt-*` variables still win.
- **Default radius is now `0.75rem`** (was `0.5rem`). Pass `radius: '0.5rem'` to `createJt()` to keep the old corners.
- **Controls are 40px tall** at the default size (32px small, 48px large), and fields line up with buttons in the same row.
- Animations respect the user's reduced-motion setting.
- **`JtSmartTable` edit rows** show a validation error as a red border, with the message as a tooltip and still read by screen readers, so the row keeps its height.

## [0.7.0] - 2026-06-14

### Added
- **Semantic color tokens**: `danger`, `info` and `secondary` join `success` and `warning`. Each has a `hover` and an `on-*` counterpart, so all six colors work without your own CSS.
- **`JtButton` `color` prop**: `'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info'`, defaulting to `'primary'`.

## [0.6.0] - 2026-05

### Added
- `JtFooter` component and a pinned footer on `JtLayout` (`fixed-footer` prop).
- MDI icon support in sidebar navigation.

### Changed
- The header and sidebar stay in place; only the main area scrolls.

## [0.5.0] - 2026-04

### Added
- `JtSmartTable`: inline add, edit and delete on top of `JtDataTable`.
- `JtDialogProvider` and the promise-based `openDialog()`, with dialogs that can open on top of other dialogs.

## [0.4.0] - 2026-03

### Added
- `JtForm`: validation with `initialValues`, `isDirty`, `reset()`, `validate()` and `resetValidation()`.
- `JtDatePicker` and `JtDateTimePicker`.
- A skeleton loading state on every field through the shared `loading` prop.

## [0.3.0] - 2026-02

### Added
- `JtDataTable` with type-aware column filters, sorting and pagination.
- `JtTooltip`.

## [0.2.0] - 2026-01

### Added
- `JtSelect` (single, or multiple with chips), `JtCheckbox`, `JtSwitch` and `JtRadioGroup`.
- `createJt()` plugin with runtime theming through `--jt-*` CSS variables.

## [0.1.0] - 2025-12

### Added
- First release: `JtButton`, `JtTextField`, `JtTextarea`, `JtNumberField` and `JtMoneyField`.
- `JtLayout`, `JtHeader` and `JtSidebar` for the app shell.
- `JtSkeleton` loader.
