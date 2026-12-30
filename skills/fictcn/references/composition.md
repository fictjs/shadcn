# Fict composition

## Choose a source

Query `fictcn search @fict --query calendar --type ui,example` and `fictcn docs calendar`. Inspect the selected item and a matching example with `fictcn view`. Read the local source when the project has customized a component. Preserve its public props and slots.

- Use `Field` with an associated label, description and error. Pair `Label for` with a stable input `id`. Set button types explicitly in forms.
- Use `DatePicker` or `DateRangePicker` from `date-picker` for composed calendar popovers. Read `date-picker-composed` for range and caption options. Handle an empty single selection as `undefined`. Keep a local calendar date separate from a UTC timestamp.
- `TimePicker` takes a time string. Use `precision="second"` for seconds. A controlled value needs an `onValueChange` handler that updates its source.
- Keep one `TooltipProvider` above tooltips on both server and client. Preserve the full compound tree in `button-group-example`. When a trigger wraps an existing button, use the supported `asChild` or `render` API so there is a single focus target.
- Give icon-only actions accessible names and keep a dialog title in the tree. Test Escape, focus return, disabled controls and validation feedback.

## Keep updates live

Use Fict's `$state` in compiled component bodies. Read live props in the expression that renders them. When an existing module uses `createSignal` from `fict/advanced`, preserve its getter and setter convention. Inspect the component's change callback to distinguish a value from a native DOM event. Use `event.currentTarget` for a native input. Keep browser globals out of SSR and match server and client initial values.

## Pick the right integration

Use `fictcn docs use-form form-tanstack form-formisch` for Fict form bindings and Standard Schema examples. For a table, inspect `use-table-demo` for row state and render helpers. For a chat interface, start with `fictcn docs chat message-scroller prompt-input` and select the transport already used by the project. Preserve stream cancellation, loading, retry and error states. Check that appending messages respects a reader who scrolled back into history.
