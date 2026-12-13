# Copilot instructions for Jt Components

The ground rules for AI assistants in this repository are in [AGENTS.md](../AGENTS.md) at the repository root; follow them, together with [CONTRIBUTING.md](../CONTRIBUTING.md). The ones that matter most, also when reviewing a pull request:

- The public API is a contract: exported components, props, events, slots, composables, types, validation rules and CSS tokens and classes. Renaming or removing one, or changing its behaviour in a way users would notice, is breaking and the pull request must say so (on 0.x, a minor bump).
- Follow the layout and naming: `src/components/JtX/JtX.vue`, private parts in `src/components/internal/`, `*.composable.ts`, `*.util.ts`, `*.type.ts`, `*.constant.ts`, barrel `index.ts` files, and exports through `src/index.ts`.
- A fix or feature comes with a Vitest spec in `tests/`, at the same path as the code in `src/` (`tests/components/JtX/JtX.spec.ts`), never in `src/`.
- A change users would notice has a plain-words line under `## Unreleased` in `CHANGELOG.md`; a new or changed prop, event, slot, composable or token updates its page in `docs/pages/` and its example in `docs/examples/`; adding or removing a component updates the table in README.md.
- No build output (`dist/`, `dist-docs/`, `coverage/`) in git, LF line endings, and the Prettier and ESLint configs stay as they are.
- `version` in package.json, tags, releases, npm publishing and secrets are the maintainer's; no "Phase N" or "Stage N" labels in code or docs.
