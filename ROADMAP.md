# Roadmap

Components and features planned for `@james-tanuwidjaja/vue3-components`, grouped by priority. The order inside a group isn't fixed, and nothing here is a promise of a date. Ideas and requests are welcome as [feature requests](https://github.com/james-tanuwidjaja/vue3-components-library/issues/new/choose).

When something ships it moves to the [changelog](CHANGELOG.md).

## Next

The everyday building blocks of screens that list, edit and review records.

- **`JtToast` and `notify()`**: short messages after an action ("Saved", "Couldn't connect"), with a promise-style API like `openDialog()`, stacking and auto-dismiss.
- **`confirm()`**: a one-line confirm dialog on top of `openDialog()` for deletes and other risky actions.
- **`JtAlert`**: an inline message box (info, success, warning, danger) for page or form-level notices.
- **`JtBadge` and `JtStatusChip`**: counts and colored status labels (Draft, Pending, Approved, Rejected) for tables and headers.
- **`JtActionMenu`**: a dropdown of actions, for row actions in tables and "More" buttons.
- **`JtCard`**: a surface with a title, actions and body, also used to group a form into sections.
- **`JtPageHeader`**: page title, breadcrumbs, back link and primary actions in one row.
- **`JtEmptyState`**: what to show when a list or search has no results, with an optional action.

## Then

Inputs and views that larger forms and detail pages need.

- **`JtAutocomplete`**: search-as-you-type with options loaded from your API, for picking a person, customer or product from a long list.
- **`JtDateRangePicker`**: a start and end date in one field, for periods and report filters.
- **`JtTimePicker`**: a time of day, for schedules and shifts.
- **`JtFileUpload`**: drag and drop or browse, with file type and size rules, upload progress and a list of attached files.
- **`JtCheckboxGroup`**: several checkboxes bound to one array value.
- **`JtDrawer`**: a panel that slides in from the side to show or edit a record without leaving the list.
- **`JtDescriptionList`**: a read-only grid of labels and values for detail pages.
- **`JtAvatar`**: a picture or initials for a person, alone or in a group.
- **`JtProgress` and `JtSpinner`**: linear and circular progress for loading and long tasks.
- **`JtPagination`**: the table's pagination as a standalone component.

## Data table

- Row selection with bulk actions.
- Server-side mode: paging, sorting and filtering done by your API.
- Showing and hiding columns.
- Sticky header and first column.
- Expandable rows for details.
- Export to CSV.

## Later

- **`JtTreeView`**: nested, expandable lists for hierarchies such as departments or categories.
- **`JtTimeline`**: a vertical history of events, such as approvals and changes to a record.
- **`JtCalendarView`**: a month view of events.
- **`JtStatCard`**: a number with a label and trend, for dashboards.
- **`JtFilterBar`**: a row of filters above a list, with saved filters.
- **`JtTransferList`**: move items between two lists, such as assigning permissions.
