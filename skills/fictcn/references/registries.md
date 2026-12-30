# Registry and MCP workflows

## Inspect a source

`@fict` is the built-in Fict registry. For a project namespace, inspect the configured URL template and registry name without echoing private headers. Prefer `fictcn list @team`, `fictcn search @team --query invoice` and `fictcn view @team/invoice`. Check package specs, file contents, target paths, CSS and every dependency before installing unfamiliar code.

To inspect a GitHub source use `owner/repository#ref` for discovery and `owner/repository/item#ref` for an item. Use a reviewed full SHA when a fixed revision matters. For local manifests use a path ending in `.json`. Keep credentials out of addresses and checked-in files.

## Author a registry

Use `registry.json` with a name, homepage and items or includes. Give each item a unique name and type. Use `registryDependencies` for related items and separate runtime and development package lists. Type every file and use explicit project-relative targets for files and pages. Aliases include `@ui/`, `@components/`, `@lib/` and `@hooks/`. Keep `envVars` limited to public placeholders and literal defaults.

Validate with `fictcn registry validate --json`, then run `fictcn build --dry-run` before generating an authorized build. Check the result in a disposable Fict app. The catalog omits source bytes. Inspect individual item manifests and verify a fresh install, build and diff.

## Use an existing MCP connection

List the project registries, search items and request matching examples. Use `view_items_in_registries` to inspect source and `get_add_command_for_items` to retrieve the command. The server provides read-only discovery. Changes to a project or MCP client require their own task scope.
