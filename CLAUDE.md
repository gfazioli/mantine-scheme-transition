# CLAUDE.md

## Project

`@gfazioli/mantine-scheme-transition` switches Mantine's colour scheme with a view transition (`document.startViewTransition`) that starts from the button pressed: `circle`, `wipe`, `curtain`, `dissolve` or `none`. It ships `SchemeToggle` (an `ActionIcon`), `SchemeToggle.Icon` and the `useColorSchemeTransition` hook. Browsers without the API get Mantine's instant switch.

## Commands

| Command | Purpose |
|---------|---------|
| `yarn build` | Build the npm package via Rollup |
| `yarn dev` | Start the Next.js docs dev server (port 9281) |
| `yarn test` | Full test suite (syncpack + oxfmt + typecheck + lint + jest) |
| `yarn jest` | Run only Jest unit tests |
| `yarn docgen` | Generate component API docs (docgen.json) |
| `yarn docs:build` | Build the Next.js docs site for production |
| `yarn docs:deploy` | Build and deploy docs to GitHub Pages |
| `yarn lint` | Run oxlint + Stylelint |
| `yarn format:write` | Format all files with oxfmt |
| `yarn storybook` | Start Storybook dev server |
| `yarn clean` | Remove build artifacts |
| `yarn release:patch` | Bump patch version and deploy docs |
| `diny yolo` | AI-assisted commit (stage all, generate message, commit + push); it needs a TTY, so from Claude Code commit with `git commit` + `git push` |

> **Important**: After changing the public API (props, types, exports), always run `yarn clean && yarn build` before `yarn test`, because `yarn docgen` needs the fresh build output.

## Architecture

### Workspace Layout

Yarn workspaces monorepo with two workspaces: `package/` (npm package) and `docs/` (Next.js 16 documentation site).

### Package Source (`package/src/`)

- `engine.ts` — framework-free engine, not exported: origin, prediction, the `<html>` attributes and variables, `startViewTransition`, clean-up. One run owns `<html>` at a time (a per-document `WeakMap`); a newer run cuts the older one short
- `SchemeTransition.module.css` — the engine's CSS (the keyframes of the four transitions); every rule is gated by `:root[data-scheme-transition]`, so it never touches a host app's own view transitions
- `use-color-scheme-transition.ts` — the hook: wraps `useMantineColorScheme`, applies the change with `flushSync` inside the transition callback, returns a stable controller
- `SchemeToggle.tsx` — `factory()` around `ActionIcon`, `staticComponents: { Icon }`; responsive `size` through `SchemeToggleMediaVariables.tsx` (`InlineStyles`)
- `SchemeToggleIcon.tsx` — the sun and moon pair; CSS picks the icon, so no scheme is needed on the server
- `test-utils.tsx` — the `startViewTransition` mock and shared helpers for the tests (excluded from the build)
- `index.ts` — public exports (components, hook, types)

The variant prop is named `transition`: the name lives in `UseColorSchemeTransitionOptions` (hook), `SchemeToggleProps` (a `Pick` of it) and `docs/`.

### Build Pipeline

Rollup bundles to dual ESM (`dist/esm/`) and CJS (`dist/cjs/`) with `'use client'` banner. CSS modules are hashed with `hash-css-selector` (prefix `me`). TypeScript declarations via `rollup-plugin-dts`. CSS is split into `styles.css` and `styles.layer.css` (layered version).

### Docs (`docs/`)

- `docs/data.ts` — Package metadata (name, description, repo URL, author)
- `docs/docs.mdx` — Main documentation content
- `docs/demos/` — Interactive demos using `@mantinex/demo`
- `docs/pages/index.tsx` — Assembles Shell, PageHeader, DocsTabs, and the MDX content
- `docs/styles-api/` — Styles API data for the documentation table
- `docs/docgen.json` — Auto-generated from TypeScript types (don't edit manually)

The `next.config.mjs` dynamically sets `basePath` from the repository field in `package/package.json`.

## Traps

- `useMantineColorScheme().setColorScheme` writes `data-mantine-color-scheme` synchronously but is a no-op under `forceColorScheme`; the engine compares the attribute before and after the change and skips the transition when nothing changed.
- The engine CSS uses `!important` on `view-transition-name: root` and `animation: none` on the pseudo-elements: dropping either lets the browser's default cross-fade, or an app's named elements, leak into the reveal.
- Never write refs during render (the hook publishes its options from `useInsertionEffect`).
- jsdom has no `startViewTransition` and no `MessageChannel`: tests use `mockViewTransitions()` and `react-dom/server.node`.

## Testing

Jest with `jsdom` environment, `esbuild-jest` transform, CSS mocked via `identity-obj-proxy`. Component tests use `@mantine-tests/core` render helper; hook tests use `renderHook` with the wrappers in `test-utils.tsx`. A test that clicks must end with `await flush()` so the transition's microtasks run inside `act`.

## Ecosystem

See the workspace (the parent directory) for:
- Development checklist and cross-cutting patterns (compound components, responsive CSS, GitHub sync): the workspace's `.claude/rules/component-development.md`, which loads with this repo's files
- Update packages workflow: the workspace's `fleet-maintenance` skill
- Release process: the workspace's `/release` command
