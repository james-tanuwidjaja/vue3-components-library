// Measures what an app pays for this library: the minified + gzipped size of each export after
// tree-shaking, the whole library, and the precompiled CSS. Runs against `dist/` (build first).
//
//   npm run build && npm run size            report, fail when a budget in size-budgets.json is over
//   npm run size -- --json                   machine-readable output
//
// "lib" counts only this package's code; "+deps" adds date-fns and @floating-ui that the
// import pulls in. `vue` is always external (apps already ship it).
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

import { build } from 'vite';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const distEntry = resolve(root, 'dist/index.js');
const cssFile = resolve(root, 'dist/vue3-components.css');
const budgets = JSON.parse(await readFile(resolve(root, 'scripts/size-budgets.json'), 'utf8'));
const asJson = process.argv.includes('--json');

const VIRTUAL = '\0size-entry';
const depsPattern = /^(date-fns|@floating-ui)($|\/)/;

/** Bundle `code` (importing from dist) the way an app bundler would, and return its gzip size. */
async function measure(code, { withDeps }) {
  const output = await build({
    configFile: false,
    logLevel: 'silent',
    root,
    plugins: [
      {
        name: 'size-entry',
        resolveId: (id) => (id === VIRTUAL ? id : null),
        load: (id) => (id === VIRTUAL ? code : null),
      },
    ],
    build: {
      write: false,
      minify: true,
      emptyOutDir: false,
      rollupOptions: {
        input: VIRTUAL,
        external: (id) => id === 'vue' || (!withDeps && depsPattern.test(id)),
        // Keep the import alive without letting the bundler drop it as unused.
        preserveEntrySignatures: 'exports-only',
      },
    },
  });
  const chunks = (Array.isArray(output) ? output : [output]).flatMap((result) => result.output);
  const js = chunks
    .filter((chunk) => chunk.type === 'chunk')
    .map((chunk) => chunk.code)
    .join('\n');
  return gzipSync(js, { level: 9 }).length;
}

const exportsOf = Object.keys(await import(pathToFileURL(distEntry).href));
const valueExports = exportsOf.filter((name) => name !== 'default').sort();
const distUrl = JSON.stringify(distEntry.replaceAll('\\', '/'));

const rows = [];
async function row(name, code) {
  const lib = await measure(code, { withDeps: false });
  const deps = await measure(code, { withDeps: true });
  rows.push({ name, lib, deps, budget: budgets[name] });
}

await row('(everything)', `export * from ${distUrl};`);
for (const name of valueExports) await row(name, `export { ${name} } from ${distUrl};`);

const css = await readFile(cssFile);
rows.push({
  name: '(styles.css)',
  lib: gzipSync(css, { level: 9 }).length,
  deps: null,
  budget: budgets['(styles.css)'],
});

const kb = (bytes) => (bytes == null ? '' : `${(bytes / 1000).toFixed(2)} kB`);
const over = rows.filter((r) => r.budget != null && (r.deps ?? r.lib) > r.budget * 1000);

if (asJson) {
  console.log(JSON.stringify(rows, null, 2));
} else {
  console.log(`Sizes are minified + gzip (level 9). vue is external.\n`);
  console.log(
    ['export'.padEnd(26), 'lib'.padStart(10), '+deps'.padStart(10), 'budget'.padStart(10)].join(
      ' ',
    ),
  );
  for (const r of rows) {
    const flag = over.includes(r) ? '  OVER' : '';
    console.log(
      [
        r.name.padEnd(26),
        kb(r.lib).padStart(10),
        kb(r.deps).padStart(10),
        (r.budget == null ? '' : `${r.budget} kB`).padStart(10),
      ].join(' ') + flag,
    );
  }
}

if (over.length) {
  console.error(
    `\n${over.length} export(s) over budget (budgets check the +deps size): ${over.map((r) => r.name).join(', ')}`,
  );
  process.exit(1);
}
