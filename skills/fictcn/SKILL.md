---
name: fictcn
description: Build and maintain Fict TSX interfaces with the fictcn CLI. Use for Fict shadcn component selection, installation, design presets, custom registries, and debugging generated UI or SSR in Fict Kit.
---

# Fict shadcn

## Inspect the project

Use the repository's package runner and installed `fictcn` version. Commands below use the binary name. When working from the shadcn checkout, build the packages and CLI and use `node dist/bin/fictcn.js` from that checkout. Check `--help` before using a feature from a newer checkout.

- Run `fictcn info --json` to identify the owning project, alias, style, directories, registries and installed entries. In a shared workspace the application may consume components from `packages/ui`.
- Read nearby Fict components, `fictcn.json` and the existing stylesheet. Treat installed sources as project code. Check for local edits with `fictcn diff`.
- Use `fictcn docs date-picker time-picker --json` to find the right guide and examples. Use `fictcn view date-picker-composed time-picker-demo` for the actual source. Use the Fict implementation and its prop types when a React example uses different event, render or state conventions.

## Compose the interface

Search the registry before hand-building a control. Distinguish an example that demonstrates several controls from a component intended for direct reuse. Use `fictcn add date-picker time-picker --diff` to inspect changes before adding the needed items. Review conflicts before overwriting generated files.

Read [composition](references/composition.md) for Fict state, forms, compound components, keyboard behavior and chat. Read [design](references/design.md) for preset changes, design-system pages, icons and coverage checks. Read [registries](references/registries.md) for private sources, authoring, and MCP.

## Verify the result

Use the project's available typecheck and production build. For a Kit app, check the initial HTML and then the same interaction after hydration. Test the actual task with keyboard input, a narrow viewport and any relevant dark or RTL state. Run `fictcn doctor` for configuration issues. A deliberate customization can make `fictcn diff` nonempty. Review that difference and preserve intentional edits.
