// Historical sample model names and defaults from the Playground example.
export const playgroundPresets = [
  "Grammatical Standard English",
  "Summarize for a 2nd grader",
  "Text to command",
  "Q&A",
  "English to other languages",
  "Parse unstructured data",
  "Classification",
  "Natural language to Python",
  "Explain code",
  "Chat",
] as const
export const playgroundSliders = [
  { label: "Temperature", name: "temperature", min: 0, max: 1, step: 0.1, value: 0.56 },
  { label: "Maximum Length", name: "max-length", min: 0, max: 4000, step: 10, value: 256 },
  { label: "Top P", name: "top-p", min: 0, max: 1, step: 0.1, value: 0.9 },
] as const
export const playgroundModels = [
  {
    name: "text-davinci-003",
    type: "GPT-3",
    description: "Most capable GPT-3 model. Can do any task the other models can do, often with higher quality, longer output and better instruction-following. Also supports inserting completions within text.",
    strengths: "Complex intent, cause and effect, creative generation, search, summarization for audience",
  },
  {
    name: "text-curie-001",
    type: "GPT-3",
    description: "Very capable, but faster and lower cost than Davinci.",
    strengths: "Language translation, complex classification, sentiment, summarization",
  },
  {
    name: "text-babbage-001",
    type: "GPT-3",
    description: "Capable of straightforward tasks, very fast, and lower cost.",
    strengths: "Moderate classification, semantic search",
  },
  {
    name: "text-ada-001",
    type: "GPT-3",
    description: "Capable of very simple tasks, usually the fastest model in the GPT-3 series, and lowest cost.",
    strengths: "Parsing text, simple classification, address correction, keywords",
  },
  {
    name: "code-davinci-002",
    type: "Codex",
    description: "Most capable Codex model. Particularly good at translating natural language to code. In addition to completing code, also supports inserting completions within code.",
    strengths: "",
  },
  {
    name: "code-cushman-001",
    type: "Codex",
    description: "Almost as capable as Davinci Codex, but slightly faster. This speed advantage may make it preferable for real-time applications.",
    strengths: "Real-time application where low-latency is preferable",
  },
] as const
