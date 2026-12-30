# Fict shadcn website

Use this app for the documentation, Create, component previews, examples, blocks, charts and public registry. The development server defaults to http://localhost:3000. [Storybook](../../README.md#storybook) is a separate component workbench on port 6006.

## Run the site

Run commands from the shadcn repository root. The app uses its own lockfile and published Fict packages. Use the workspace install in the [root README](../../README.md#development) for the CLI and subpackages.

```bash
pnpm --dir apps/v4 install --ignore-workspace --frozen-lockfile
pnpm --dir apps/v4 dev
```

After changing registry sources or component guides, run `pnpm verify:website` at the workspace root. It regenerates the checked-in registry, documentation and preview lists. Review the diff and restart the development server to refresh compiled previews.

## Verify the application

```bash
pnpm --dir apps/v4 verify:published
pnpm --dir apps/v4 verify:compiler
pnpm --dir apps/v4 typecheck
pnpm --dir apps/v4 build
pnpm --dir apps/v4 exec playwright install chromium
pnpm --dir apps/v4 verify:dev
pnpm --dir apps/v4 test:e2e
pnpm --dir apps/v4 test:pages
```

`verify:published` checks exact Fict versions and local resolution inside `apps/v4/node_modules`. It rejects patches and local protocols in the application lockfile. `verify:compiler` checks the published Rust compiler. `verify:dev` exercises Vite development mode with the built preview assets.

`test:pages` rebuilds the app for the `/shadcn/` base path and checks the local static export. To restore a root-path production build afterwards, run `pnpm --dir apps/v4 build` before `pnpm --dir apps/v4 start`.
