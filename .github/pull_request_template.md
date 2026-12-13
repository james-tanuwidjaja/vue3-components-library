## What changed

<!-- What this pull request does, and why. -->

## How it was tested

<!-- The checks you ran (npm run lint, typecheck, typecheck:docs, format:check, test, build, docs:build) and anything you tried by hand in the docs site. -->

## Linked issue

<!-- e.g. Fixes #123, or Part of #123. Larger changes should have an issue or a discussion first. -->

## Breaking change

<!-- No, or Yes: what breaks for library users and the semver impact (while on 0.x, a breaking change is a minor bump). -->

## Checklist

- [ ] A fix or feature comes with a Vitest spec in `tests/`, at the same path as the code in `src/` (`tests/components/JtX/JtX.spec.ts`).
- [ ] Changes to the public API (exported components, props, events, slots, composables, types, CSS tokens and classes) are described under "Breaking change".
- [ ] The docs page in `docs/pages/` and the example in `docs/examples/` are updated where a prop, event, slot, composable or token changed.
- [ ] The component list in `README.md` is updated if a component was added or removed.
- [ ] A line under `## Unreleased` in `CHANGELOG.md` if users would notice this change (not needed for cleanups, tests or docs).
- [ ] No build output added (`dist/`, `dist-docs/`, `coverage/`) and `version` in `package.json` unchanged.
