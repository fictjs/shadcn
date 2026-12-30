# Design and maintenance

## Interpret the existing design

Read the project's design brief, `fictcn.json` and global stylesheet together. Match semantic roles to colors, typography, rhythm, corner radii and control sizes. Inspect `fictcn preset resolve --json` for the current configuration. Reuse installed components and existing icon library choices.

Preview a preset with `fictcn apply mira --dry-run`. Use `--only theme` or `--only font` when the request is limited to that part. Review changes to tracked source files, dependencies and the managed stylesheet sections. Preserve intentional overrides outside those sections. A forced update can replace edits.

`cssVariables` defaults to true. Inline light and dark classes can be selected with `fictcn apply --no-css-variables`. Changing palettes then affects source files too. Keep the global stylesheet for custom properties and chart tokens. Use `fictcn apply --css-variables` to return to semantic utilities.

## Build a design-system page

Use `fictcn view preview` for a working Fict composition. Render real imported controls in a project route. Pair light and dark surfaces and show realistic content, focus, disabled, pending, invalid and empty states. Give radios, labels and dialogs unique identifiers across specimens. Test menus and overlays in their actual portal containers. Check RTL direction through a provider and the document's `dir`.

When checking completeness, run the bundled script from the target TypeScript project with paths from `fictcn info --json`.

```bash
node /path/to/fictcn/scripts/showcase-coverage.mjs src/components/ui src/routes/showcase
```

It lists source modules without a direct value import in the supplied showcase files. It follows project aliases using the project's TypeScript installation. Include the directory containing example modules when those modules render the controls. Re-exports, lazy loading through computed paths and visual states still need review. A static import count cannot establish accessible interaction or visual quality.

## Icons

Use named imports and preserve the project's icon provider. `fictcn view component-icons` shows the compact component glyphs. For extra catalog icons, a provider entry such as `@fictjs/shadcn-icons/tabler` exposes the common names. The Hugeicons entry also needs `@hugeicons/core-free-icons`. Give a decorative SVG no duplicate accessible name and label the interactive parent.
