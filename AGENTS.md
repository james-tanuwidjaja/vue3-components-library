# Instructions for AI coding agents

These are the ground rules for any AI assistant working in this repository (Claude, GitHub Copilot, Codex, Cursor, Gemini and others). They apply on top of [CONTRIBUTING.md](CONTRIBUTING.md), which is the source for the layout, the setup and the commands. The person you work for still reviews and owns every change, so when a rule here conflicts with what they ask, tell them instead of silently picking one.

## The project in brief

`@james-tanuwidjaja/vue3-components` is an open-source Vue 3 component library published on npm (MIT). Components are `Jt`-prefixed and installed through the `createJt()` plugin; styles are Tailwind 4 tokens precompiled to one CSS file (`@james-tanuwidjaja/vue3-components/styles`).

- `src/`: the library. `src/index.ts` is the public entry point.
  - `components/JtX/JtX.vue`; private building blocks live in `components/internal/` and are not exported.
  - `composables/` (`*.composable.ts`), `utils/` (`*.util.ts`), `types/` (`*.type.ts`), `constants/` (`*.constant.ts`), `plugin/` (`createJt()`), `services/`, `assets/styles/` (tokens and component CSS). Each folder has a barrel `index.ts`.
- `tests/`: the Vitest specs, in the same folders as the code in `src/`: `src/composables/confirm.composable.ts` is tested in `tests/composables/confirm.composable.spec.ts`, `src/components/JtX/JtX.vue` in `tests/components/JtX/JtX.spec.ts`. `tests/setup.ts` is the Vitest setup. Never put a spec in `src/`: Vitest only runs `tests/`.
- `docs/`: the documentation site (Vue 3 + vue-router, built with `vite.docs.config.ts`), deployed to GitHub Pages. Pages are in `docs/pages/`, live examples in `docs/examples/<component>/`.
- Stack: Vue 3.5, TypeScript, Vite 8 (library build with `vite-plugin-dts`), Vitest + `@vue/test-utils` (jsdom), ESLint, Prettier. Node >= 24.

## Hard rules

1. **The public API is a contract.** Exported components and their props, events and slots, composables, types, validation rules, and CSS tokens and classes. Don't rename or remove any of them, or change their behaviour in a way users would notice, without calling it breaking and stating the semver impact. While the version is 0.x, a breaking change means a minor bump; anything else is a patch.
2. **Releases are the maintainer's.** Don't change `version` in package.json, create tags, run `npm publish` or touch the repo's secrets. Change `.github/workflows/` only when the task is about it.
3. **Secrets stay secret.** Never add, print or log an npm token or any other secret; they live only in the repo's secrets. Don't report a security problem in a public issue: tell the maintainer privately.
4. **No build output in git.** `dist/`, `dist-docs/`, `coverage/` and `node_modules/` stay untracked.

## What to update with a change

- **CHANGELOG.md:** a change library users would notice gets one plain-words line under `## Unreleased` (add that heading above the latest release if it isn't there). Write it for users ("`JtSelect` no longer closes when you scroll its list"), not for maintainers ("Fix handler in JtSelect.vue"). Code cleanups, tests and docs-only changes don't need a line. Never rename `## Unreleased` to a version yourself.
- **Docs:** a new or changed prop, event, slot, composable or token updates its page in `docs/pages/` and its example in `docs/examples/`, with `since` set to the version it will ship in so the docs mark it **Unreleased** until then (see CONTRIBUTING.md, "Unreleased features in the docs").
- **README.md:** adding or removing a component updates the component list.
- **Tests:** a fix or a feature comes with a Vitest spec in `tests/`, at the same path as the code in `src/` (`tests/components/JtX/JtX.spec.ts`, `tests/utils/name.util.spec.ts`). Import the code under test through the `@/` alias, not a relative path.

## Before you say you're done

Run all of these (the scripts are in package.json; CI runs the same on every pull request, see `.github/workflows/ci.yml`):

```bash
npm run lint
npm run typecheck
npm run typecheck:docs
npm run format:check
npm test
npm run build
DOCS_BASE=/vue3-components-library/ npm run docs:build
```

Report which checks you ran and their results. If you couldn't run one, say so; don't claim it passed.

## Style

- Follow the existing structure and file naming (see the layout above). New components go in `src/components/JtX/` and are exported through the barrels.
- Keep the Prettier and ESLint configs as they are; format with `npm run format` and `npm run lint:fix`.
- Text files use LF line endings.
- Comments say what the code does and why, in plain words. Don't label code or docs with planning terms such as "Phase 3" or "Stage 2". To date a change, name the release ("since 0.7.0").
- Keep changes focused: no drive-by reformatting or renames outside the task.

## Git and pull requests

- Work on a branch off an up-to-date `main`, named `<type>/<topic>` (`feat/…`, `fix/…`, `docs/…`, `chore/…`); `main` only takes pull requests.
- Commit messages and PR titles use the repo's prefixes: `feat:`, `fix:`, `docs:`, `chore:`, with the version in brackets for a release commit (`feat: semantic color tokens (v0.7.0)`).
- In the pull request, say what changed, why, how it was verified, and whether it is breaking.
- Don't commit or push unless the person you work for asks you to.
