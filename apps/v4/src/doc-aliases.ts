// The Fict registry owns one guide, source view and search result per family.
// Expose task-specific documentation paths without duplicating index entries.
export const aiElements = [
  "chain-of-thought", "chat", "checkpoint", "confirmation", "context", "file-tree", "inline-citation",
  "message", "model-selector", "plan", "prompt-input", "queue", "reasoning", "sources", "stack-trace",
  "subagent", "suggestion", "task", "terminal", "test-results", "tool",
] as const

const families: Record<string, string> = {
  "helpers/ai-sdk": "ai-sdk-helper",
  "helpers/tanstack-ai": "tanstack-ai-helper",
  "utils/scroll-fade": "scroll-fade",
  "utils/shimmer": "shimmer",
  "forms/formisch": "form-formisch",
  "forms/next": "form-next",
  "forms/react-hook-form": "form-rhf",
  "forms/tanstack-form": "form-tanstack",
  "fict/message-scroller": "message-scroller",
  "fict/questionnaire": "questionnaire",
  "fict/render-element": "render-element",
}

for (const family of aiElements) families["ai-elements/fict/" + family] = family

export const docAliases = new Map(
  Object.entries(families).map(([alias, target]) => ["/docs/" + alias, "/docs/components/fict/" + target]),
)
