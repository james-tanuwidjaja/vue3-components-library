# Contributing to Jt Components

Thanks for helping. `@james-tanuwidjaja/vue3-components` is an open-source Vue 3 component library published on npm. This page covers where to start, how pull requests work, and how to build, test and document a change.

## Where to start

- **Found a bug, or want a feature?** Open an issue with one of the [issue forms](https://github.com/james-tanuwidjaja/vue3-components-library/issues/new/choose). For a bug, a small reproduction (StackBlitz, CodeSandbox or a few lines of component code) gets it fixed much faster.
- **A question, or a bigger idea** (a new component family, a change to the theming or to `createJt()`)? Start in [Discussions](https://github.com/james-tanuwidjaja/vue3-components-library/discussions): Q&A for questions, Ideas for plans. Agreeing on the API there first saves a pull request that can't be merged. What's already planned is in the [roadmap](ROADMAP.md).
- **A security problem?** Don't open an issue: see [SECURITY.md](SECURITY.md).
- **Want to write code?** Look for an open issue, or comment on one to say you're on it. Small fixes can go straight to a pull request.

## Ground rules

- **The public API is a contract.** Exported components and their props, events and slots, composables, types, validation rules, and CSS tokens and classes. Don't rename or remove any of them, or change their behaviour in a way users would notice, without saying so in the pull request. While the version is 0.x, a breaking change bumps the minor version.
- **No build output in git:** `dist/`, `dist-docs/`, `coverage/` and `node_modules/` stay untracked.
- **Text files use LF line endings** ([.gitattributes](.gitattributes) and [.editorconfig](.editorconfig) take care of it).
- **Using an AI assistant?** It should follow [AGENTS.md](AGENTS.md), the ground rules for AI coding agents (most tools read it by themselves; Claude reads it through `CLAUDE.md`, GitHub Copilot through [.github/copilot-instructions.md](.github/copilot-instructions.md)). You are still responsible for the change: review it and run the checks yourself.
- **License:** contributions are under the project's license, [MIT](LICENSE).

## Branches and pull requests

`main` only takes pull requests:

1. Fork the repo (or, as a collaborator, push a branch) and branch off an up-to-date `main`, named `<type>/<topic>`: `feat/toast-actions`, `fix/select-scroll`, `docs/theming-dark`, `chore/deps`.
2. Make the change with a Vitest spec in `tests/`, update the docs (see [What to update with a change](#what-to-update-with-a-change)), and run the checks in [Before you open a pull request](#before-you-open-a-pull-request).
3. Open a pull request into `main` and fill in the template: what changed and why, how you tested it, the linked issue, and whether it is breaking.
4. Commit messages and pull request titles start with `feat:`, `fix:`, `docs:` or `chore:`.
5. A pull request needs **one approval from a code owner** ([CODEOWNERS](.github/CODEOWNERS)), **every review conversation resolved** and **CI green**. It is merged with a merge commit.
6. **CI on forks:** workflows of a first-time or external contributor's pull request run only after the maintainer approves them, and with read-only permissions.

## Releases

Tags, releases and version bumps are the maintainer's. Leave `version` in `package.json` alone in a pull request. If your change is something library users would notice, add a line for it under `## Unreleased` at the top of [CHANGELOG.md](CHANGELOG.md), in plain words for users ("`JtSelect` no longer closes when you scroll its list", not "Fix handler in JtSelect.vue"). The docs site shows the changelog as it is. The release checklist is [RELEASING.md](RELEASING.md).

## Development

### Prerequisites

| Tool | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org/) | 24 or newer | `engines` in `package.json`; CI uses 24 |
| npm | the one that comes with Node | The lockfile is `package-lock.json`; don't commit a pnpm or Yarn lockfile |
| [VS Code](https://code.visualstudio.com/) | optional | Offers the recommended extensions from [`.vscode/extensions.json`](.vscode/extensions.json): Vue (Volar), ESLint, Prettier, Tailwind CSS |

### Getting started

```bash
git clone https://github.com/james-tanuwidjaja/vue3-components-library.git
cd vue3-components-library
npm ci
npm run dev
```

The repository's `.npmrc` sets `ignore-scripts=true`, so installing never runs a dependency's install scripts (CI also runs `npm ci --ignore-scripts`). Scripts you call by name, such as `npm run build`, still run, but the automatic `pre`/`post` hooks and `prepublishOnly` don't, so don't rely on them.

`npm run dev` starts the documentation site with hot reload, at the address Vite prints. The site imports the library straight from `src/` (see the aliases in `vite.docs.config.ts`), so a change to a component shows up in its docs page at once. That's the place to try a change by hand.

### Repository layout

| Path | What |
|---|---|
| [`src/index.ts`](src/index.ts) | The public entry point: everything users can import. Something not exported here isn't public API. |
| [`src/components/`](src/components/) | One folder per component, `JtX/JtX.vue`. Exported through [`src/components/index.ts`](src/components/index.ts), which `createJt()` also uses to register every component globally. |
| [`src/components/internal/`](src/components/internal/) | Private building blocks (popover, calendar, field shell, dialog host, confirm dialog, status icons). Not exported. |
| [`src/composables/`](src/composables/) | `*.composable.ts`: `useField()`, `openDialog()`, `confirm()`, `notify()`, theming and the rest |
| [`src/types/`](src/types/), [`src/constants/`](src/constants/), [`src/utils/`](src/utils/), [`src/services/`](src/services/) | `*.type.ts`, `*.constant.ts`, `*.util.ts` and services, each folder with a barrel `index.ts` |
| [`src/plugin/`](src/plugin/) | `createJt()`: registers the components, provides the config and applies the theme |
| [`src/assets/styles/`](src/assets/styles/) | `tokens.css` (Tailwind 4 theme tokens backed by `--jt-*` variables) and `components.css` (every component's classes). The build precompiles them into one CSS file, `@james-tanuwidjaja/vue3-components/styles`. |
| [`tests/`](tests/) | The Vitest specs, in the same folders as the code in `src/`: `src/utils/date.util.ts` is tested in `tests/utils/date.util.spec.ts`. [`tests/setup.ts`](tests/setup.ts) is the Vitest setup (jsdom stubs). Two folders don't mirror `src/`: `tests/leaks/` (mount/unmount leak guards across components) and `tests/bench/` (benchmarks, see [Performance and size](#performance-and-size)). |
| [`scripts/`](scripts/) | `size.mjs` and its budgets in `size-budgets.json` (see [Performance and size](#performance-and-size)) |
| [`docs/`](docs/) | The documentation site (Vue 3 + vue-router), deployed to GitHub Pages: pages in `docs/pages/`, live examples in `docs/examples/<component>/`, navigation and routes in `docs/router.ts` |
| [`.github/`](.github/) | Issue forms, the pull request template, CODEOWNERS, Copilot's instructions and the workflows: CI, CodeQL, docs deployment and the npm release |

### Adding a component

1. Create `src/components/JtX/JtX.vue`. Read config defaults with `useDefaults('JtX')` so `createJt({ defaults: { JtX: { … } } })` works, and use the `--jt-*` tokens and the existing classes' naming (`.jt-x`, `.jt-x__part`, `.jt-x--modifier`) in `src/assets/styles/components.css`.
2. Export it from `src/components/index.ts`; new composables and types go through their barrels and `src/index.ts`.
3. Write `tests/components/JtX/JtX.spec.ts`.
4. Add a docs page in `docs/pages/components/`, at least one example in `docs/examples/<x>/`, and an entry in `docs/router.ts`. Set `since` to the version it will ship in (the next minor or patch) on the page (`<DocPage since="…">`) and the `nav` entry, so the docs mark it **Unreleased** until that version is out (see [Unreleased features in the docs](#unreleased-features-in-the-docs)).
5. Add it to the component table in [README.md](README.md) and to the "Where does it happen?" list in [the bug report form](.github/ISSUE_TEMPLATE/bug_report.yml), and add a line under `## Unreleased` in [CHANGELOG.md](CHANGELOG.md). If it was on the [roadmap](ROADMAP.md), take it off.

### What to update with a change

- **CHANGELOG.md:** a change library users would notice (see [Releases](#releases)). Code cleanups, tests and docs-only changes don't need a line.
- **Docs:** a new or changed prop, event, slot, composable or token updates its page in `docs/pages/` and its example in `docs/examples/`.
- **README.md:** adding or removing a component updates the component table.
- **Tests:** a fix or a feature comes with a Vitest spec in `tests/`, at the same path as the code in `src/` (`tests/components/JtX/JtX.spec.ts`, `tests/utils/name.util.spec.ts`, `tests/composables/name.composable.spec.ts`). Import the code under test through the `@/` alias (`@/utils/date.util`). Vitest doesn't run specs in `src/`.

### Unreleased features in the docs

The docs site is deployed from `main`, so it can show features that aren't on npm yet. Mark them with `since`, the version they will ship in:

- a new page: `<DocPage since="0.12.0">` and `since: '0.12.0'` on its entry in `nav` (`docs/router.ts`);
- a new example on an existing page: `<DocExample since="0.12.0">`;
- a new prop, event or slot: `since: '0.12.0'` on its `ApiRow`.

While `since` is newer than `version` in `package.json`, the docs show an **Unreleased** badge (and a note on the page); once that version is released they show **New in 0.12** for that minor version, then nothing. The release pull request bumps `package.json`, so the badges switch there with no further edits. Leave `since` in place after the release.

### Common commands

| Command | What it does |
|---|---|
| `npm run dev` (or `npm run docs:dev`) | The docs site with hot reload, built from `src/` |
| `npm test` / `npm run test:watch` | Run Vitest once / in watch mode (jsdom) |
| `npx vitest run tests/components/JtSelect` | Run the specs in one folder |
| `npm run lint` / `npm run lint:fix` | ESLint check / auto-fix |
| `npm run format` / `npm run format:check` | Prettier write / check (`src/`, `docs/` and `tests/`) |
| `npm run typecheck` | Type-check the library with `vue-tsc` |
| `npm run typecheck:docs` | Type-check the docs site |
| `npm run build` | Type-check and build the library into `dist/` (ES modules, `.d.ts` types and one CSS file) |
| `npm run bench` | Mount, update and unmount benchmarks in `tests/bench/` (not part of `npm test`) |
| `npm run size` | Gzipped size of every export after tree-shaking, and of the CSS, checked against `scripts/size-budgets.json` (run `npm run build` first) |
| `npm run docs:build` / `npm run docs:preview` | Build the docs site into `dist-docs/` / serve that build. Set `DOCS_BASE=/vue3-components-library/` to build it as GitHub Pages serves it. |

### Performance and size

Three checks, none with extra dependencies:

- **Size:** `npm run build && npm run size` bundles each export of `dist/` on its own, the way an app's bundler would, and prints its minified + gzipped size. The `lib` column counts this package's code only; `+deps` adds the date-fns and Floating UI code it pulls in (`vue` is always left out). The script fails when a `+deps` size is over its budget in [`scripts/size-budgets.json`](scripts/size-budgets.json) (kB). A small component that costs as much as a big one usually means something in the library can't be tree-shaken.
- **Speed:** `npm run bench` runs [`tests/bench/`](tests/bench/) with Vitest's benchmark mode in jsdom. jsdom has no layout or paint, so compare the numbers between versions and components; for what a user sees, record the docs site in the browser's Performance panel.
- **Leaks:** [`tests/leaks/mount-unmount.spec.ts`](tests/leaks/mount-unmount.spec.ts) runs with `npm test`. It mounts each component that touches globals (document and window listeners, media queries, timers, teleports), opens it, unmounts it, and checks that every global listener is removed, no timer is pending, nothing is left in `<body>`, and the instance is garbage-collected. A new component that adds a global listener, a timer or a teleport gets a case there.

## Before you open a pull request

```bash
npm run lint
npm run typecheck
npm run typecheck:docs
npm run format:check
npm test
npm run build
DOCS_BASE=/vue3-components-library/ npm run docs:build
```

On Windows PowerShell, set the variable first: `$env:DOCS_BASE = '/vue3-components-library/'; npm run docs:build`.

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs all of these on every pull request into `main`, and the release workflow runs them again on a version tag (see [RELEASING.md](RELEASING.md)).

Every pull request into `main` also runs **code scanning** (CodeQL, [`.github/workflows/codeql.yml`](.github/workflows/codeql.yml)) over the library, the docs site and the workflows. An alert your change adds shows on the pull request: fix it, or say in the pull request why it is a false positive.
