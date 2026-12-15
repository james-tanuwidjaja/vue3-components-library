# Roadmap

Components and features planned for `@james-tanuwidjaja/vue3-components`, grouped by priority. The order inside a group isn't fixed, and nothing here is a promise of a date. Ideas and requests are welcome as [feature requests](https://github.com/james-tanuwidjaja/vue3-components-library/issues/new/choose).

When something ships it moves to the [changelog](CHANGELOG.md).

## Tables

- Money columns: `type: 'money'` in `JtDataTable` and `JtSmartTable`, formatted with the `createJt()` locale settings by default and overridable per column (currency symbol, separators, decimals). Filtering by a minimum and maximum amount, right-aligned cells, and a `JtMoneyField` for editing in `JtSmartTable`.
- `JtSmartTable` row selection, to delete several rows at once.
- `JtSmartTable` export to CSV.
- `JtSmartTable` import from CSV, with each row checked against the column rules before it's added.

## Later

- **`JtTreeView`**: nested, expandable lists for hierarchies such as departments or categories.
- **`JtTimeline`**: a vertical history of events, such as approvals and changes to a record.
- **`JtCalendarView`**: a month view of events.
- **`JtStatCard`**: a number with a label and trend, for dashboards.
- **`JtFilterBar`**: a row of filters above a list, with saved filters.
- **`JtTransferList`**: move items between two lists, such as assigning permissions.
