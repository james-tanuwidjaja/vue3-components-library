# Roadmap

Components and features planned for `@james-tanuwidjaja/vue3-components`, grouped by priority. The order inside a group isn't fixed, and nothing here is a promise of a date. Ideas and requests are welcome as [feature requests](https://github.com/james-tanuwidjaja/vue3-components-library/issues/new/choose).

When something ships it moves to the [changelog](CHANGELOG.md).

## Tables

- Money columns: `type: 'money'` in `JtDataTable` and `JtSmartTable`, formatted with the `createJt()` locale settings by default and overridable per column (currency symbol, separators, decimals). Filtering by a minimum and maximum amount, right-aligned cells, and a `JtMoneyField` for editing in `JtSmartTable`.
- `JtSmartTable` row selection, to delete several rows at once.
- `JtSmartTable` export to CSV.
- `JtSmartTable` import from CSV, with each row checked against the column rules before it's added.
- `JtSmartTable` saving through your API: a `save` function that returns a promise. The Save button shows a spinner while it runs, the row stays in edit mode if it fails, and errors from your server show on the matching cells.
- `JtSmartTable` safer delete: a confirmation dialog before a row is removed, or Undo in a toast right after.
- `JtSmartTable` custom edit fields: an `#edit:<column key>` slot to edit a column with any input, such as an autocomplete or a date range.
- `JtSmartTable` defaults for new rows, so Add starts with values filled in, such as today's date.
- `JtSmartTable` per-row permissions: `can-edit` and `can-delete` functions to lock rows such as archived ones.
- `JtSmartTable` keyboard editing: Enter saves, Esc cancels, Tab moves between fields, and a double-click starts editing a row.
- `JtSmartTable` unsaved-changes guard: changing page, sorting or filtering while a row is being edited asks first.
- `JtSmartTable` duplicate row: copy a row into the Add form.
- `JtSmartTable` batch editing: change several rows, then Save all (through your API too, with errors shown per row) or Discard.
- `JtSmartTable` revert: put a changed row back to how it was before the edit, after a confirmation dialog so a misclick doesn't lose work.

## Date pickers

- Month and year views: click the month or year in the calendar header to pick a month from a grid, or a year from a scrolling list, instead of paging one month at a time. In `JtDatePicker`, `JtDateTimePicker` and the range pickers, and respecting `min`, `max` and `disabled-date`.

## Later

- **`JtTreeView`**: nested, expandable lists for hierarchies such as departments or categories.
- **`JtTimeline`**: a vertical history of events, such as approvals and changes to a record.
- **`JtCalendarView`**: a month view of events.
- **`JtStatCard`**: a number with a label and trend, for dashboards.
- **`JtFilterBar`**: a row of filters above a list, with saved filters.
- **`JtTransferList`**: move items between two lists, such as assigning permissions.
