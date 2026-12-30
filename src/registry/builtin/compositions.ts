import messagePartsSource from '../../../packages/message-parts/src/index.ts?raw'
import iconSource from '../../../packages/icons/src/index.ts?raw'
import themeProviderSource from '../../../packages/themes/src/index.tsx?raw'
import themeBootstrapSource from '../../../packages/themes/src/bootstrap.ts?raw'
import createTanstackChatSource from '../../../templates/create-tanstack-chat.js?raw'
import createTanstackChatTypes from '../../../templates/create-tanstack-chat.d.ts?raw'
import tanstackChatSource from '../../../packages/tanstack-ai/src/index.ts?raw'
import tanstackClientSource from '../../../packages/tanstack-ai/src/tanstack-client.js?raw'
import tanstackClientTypes from '../../../packages/tanstack-ai/src/tanstack-client.d.ts?raw'
import overlayBranchesSource from '../../../packages/primitives/src/overlay-branches.ts?raw'
import ariaSelectionSource from '../../../packages/aria/src/index.ts?raw'
import renderElementSource from '../../../packages/primitives/src/render-element.ts?raw'
import markdownSource from '../../../templates/markdown.tsx?raw'
import markdownPrimitive from '../../../packages/markdown/src/index.ts?raw'
import formActionSource from '../../../packages/form/src/action.ts?raw'
import formSource from '../../../packages/form/src/index.ts?raw'
import chatSource from '../../../packages/chat/src/index.ts?raw'
import qrCodeSource from '../../../packages/primitives/src/qr-code.tsx?raw'
import sortableSource from '../../../packages/primitives/src/sortable.ts?raw'
import tableSource from '../../../packages/table/src/index.ts?raw'
import exampleSource from '../../../templates/example.tsx?raw'
import useToastSource from '../../../templates/use-toast.ts?raw'
import dateInputSource from '../../../templates/date-input.tsx?raw'
import datePickerSource from '../../../templates/date-picker.tsx?raw'
import timePickerSource from '../../../templates/time-picker.tsx?raw'
import codeBlockSource from '../../../templates/code-block.tsx?raw'
import useHighlightedCodeSource from '../../../templates/use-highlighted-code.ts?raw'
import highlighterSource from '../../../templates/highlighter.ts?raw'
import questionnaireSource from '../../../templates/questionnaire.tsx?raw'
import questionnairePrimitive from '../../../packages/primitives/src/questionnaire.tsx?raw'
import messageScrollerSource from '../../../templates/message-scroller.tsx?raw'
import messageAnimations from '../../../packages/primitives/src/message-animations.ts?raw'
import scrollerPrimitive from '../../../packages/primitives/src/message-scroller.tsx?raw'
import traceSource from '../../../templates/trace.tsx?raw'
import markerSource from '../../../templates/marker.tsx?raw'
import attachmentSource from '../../../templates/attachment.tsx?raw'
import messageSource from '../../../templates/message.tsx?raw'
import bubbleSource from '../../../templates/bubble.tsx?raw'
import useMobileSource from '../../../templates/use-mobile.ts?raw'
import directionSource from '../../../templates/direction.tsx?raw'
import { componentSource, sourceFile } from './source-template'

export const compositions = [
  componentSource('icon', 'Render a named Lucide icon with accessible SVG defaults', iconSource, {
    dependencies: ['lucide@0.474.0'],
  }),
  componentSource('theme-provider', 'Light, dark and system preferences with storage and SSR support', themeProviderSource.replaceAll("'./bootstrap'", "'@/lib/theme-bootstrap'"), {
    files: [sourceFile('{{libDir}}/theme-bootstrap.ts', themeBootstrapSource)],
  }),
  componentSource('use-form-action', 'Abortable FormData submissions with pending, error and reset state', formActionSource, {
    path: '{{libDir}}/hooks/use-form-action.ts',
  }),
  componentSource('use-form', 'Typed TanStack Form fields and Standard Schema validation for Fict', formSource, {
    dependencies: ['@tanstack/form-core@1.20.0'],
    path: '{{libDir}}/hooks/use-form.ts',
  }),
  componentSource('use-tanstack-chat', 'TanStack AI streams, structured responses and cancellation for Fict', tanstackChatSource.replaceAll("'./tanstack-client.js'", "'../tanstack-client.js'"), {
    dependencies: ['@tanstack/ai@0.40.0', '@tanstack/ai-client@0.20.0'],
    path: '{{libDir}}/hooks/use-tanstack-chat.ts',
    files: [
      sourceFile('{{libDir}}/tanstack-client.js', tanstackClientSource),
      sourceFile('{{libDir}}/tanstack-client.d.ts', tanstackClientTypes),
    ],
  }),
  componentSource('use-chat', 'Reactive AI SDK chat, stream controls and transport cleanup', chatSource, {
    dependencies: ['@types/json-schema@^7.0.15', 'ai@7.1.22', 'zod@^4.1.8'],
    path: '{{libDir}}/hooks/use-chat.ts',
  }),
  componentSource('qr-code', 'Responsive SVG QR codes with an accessible label and quiet zone', qrCodeSource, {
    dependencies: ['uqr@0.1.3'],
  }),
  componentSource('use-sortable', 'Keyboard and pointer reordering with stable item identities', sortableSource, {
    path: '{{libDir}}/hooks/use-sortable.ts',
  }),
  componentSource('use-table', 'Reactive table state and cell rendering for TanStack Table 9', tableSource, {
    dependencies: ['@tanstack/table-core@9.0.0'],
    path: '{{libDir}}/hooks/use-table.ts',
  }),
  componentSource('direction', 'Text direction and locale context shared with Radix primitives', directionSource, {
    dependencies: ['@fictjs/radix-ui'],
  }),
  componentSource('use-mobile', 'Lifecycle-aware viewport breakpoint accessor', useMobileSource, {
    path: '{{libDir}}/hooks/use-mobile.ts',
    registryDependencies: ['is-mobile'],
  }),
  componentSource('bubble', 'Message bubbles with alignment, reactions and slotted interactive content', bubbleSource, {
    dependencies: ['@fictjs/radix-ui', 'class-variance-authority'],
  }),
  componentSource('message-parts', 'Group typed message parts and render text, tools, files and custom data', messagePartsSource, {
    path: '{{componentsDir}}/message-parts.ts',
  }),
  componentSource('message', 'Headings, authors, bodies and footers for both sides of a conversation', messageSource),
  componentSource('attachment', 'Attachment cards with file states, media, triggers and independent actions', attachmentSource, {
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['button'],
  }),
  componentSource('marker', 'Transcript dividers and status markers with slotted triggers', markerSource, {
    dependencies: ['@fictjs/radix-ui', 'class-variance-authority'],
  }),
  componentSource('trace', 'Expandable activity traces with running, pending and error states', traceSource, {
    registryDependencies: ['component-icons', 'collapsible'],
  }),
  componentSource('aria-selection', 'Manage single, multiple and range selection by stable key.', ariaSelectionSource, {
    path: '{{libDir}}/primitives/aria-selection.ts',
  }),
  componentSource('overlay-branches', 'Keep focus and clicks inside nested panels across portals', overlayBranchesSource, {
    path: '{{libDir}}/primitives/overlay-branches.ts',
    dependencies: ['@fictjs/id'],
  }),
  componentSource('render-element', 'Compose native Fict elements and callbacks with live primitive state', renderElementSource, {
    path: '{{libDir}}/primitives/render-element.ts',
    dependencies: ['@fictjs/slot'],
  }),
  componentSource('message-scroller', 'Anchored transcript with history preservation and optional automatic following', messageScrollerSource, {
    registryDependencies: ['component-icons', 'button', 'render-element'],
    files: [
      sourceFile('{{libDir}}/primitives/message-scroller.tsx', scrollerPrimitive),
      sourceFile('{{libDir}}/primitives/message-animations.ts', messageAnimations),
    ],
  }),
  componentSource('questionnaire', 'Step-by-step form with shortcuts, freeform answers, skip and validation', questionnaireSource, {
    dependencies: ['@fictjs/id'],
    registryDependencies: ['component-icons', 'button', 'render-element'],
    files: [sourceFile('{{libDir}}/primitives/questionnaire.tsx', questionnairePrimitive)],
  }),
  componentSource('use-highlighted-code', 'Lazy syntax highlighting with incremental line updates and plain text fallback', useHighlightedCodeSource, {
    path: '{{libDir}}/hooks/use-highlighted-code.ts',
    dependencies: ['shiki@^3.23.0'],
    files: [sourceFile('{{libDir}}/highlighter.ts', highlighterSource)],
  }),
  componentSource('code-block', 'Code samples with line variants, optional syntax highlighting, wrapping and clipboard feedback', codeBlockSource, {
    registryDependencies: ['component-icons', 'button', 'use-highlighted-code'],
  }),
  componentSource('time-picker', 'Time input with native validation, minute and second precision', timePickerSource, {
    registryDependencies: ['input'],
  }),
  componentSource('date-picker', 'A calendar popover for single dates and date ranges with form values', datePickerSource, {
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['component-icons', 'button', 'popover', 'calendar', 'direction'],
  }),
  componentSource('date-input', 'Editable English dates and relative phrases synchronized with a calendar', dateInputSource, {
    dependencies: ['chrono-node@^2.8.2'],
    registryDependencies: ['component-icons', 'input', 'popover', 'calendar'],
  }),
  componentSource('use-toast', 'Legacy toast handles backed by the shared Toaster', useToastSource, {
    path: '{{libDir}}/hooks/use-toast.ts',
    registryDependencies: ['toast'],
  }),
  componentSource('example', 'Responsive grid and titled panels for component examples', exampleSource),
  componentSource('markdown', 'Streaming Markdown with GFM tables, task lists, footnotes and highlighted code blocks.', markdownSource, {
    dependencies: ['@fictjs/id', '@types/mdast@4.0.4', 'mdast-util-from-markdown@2.0.2', 'mdast-util-gfm@3.1.0', 'micromark-extension-gfm@3.0.0', 'remend@1.3.0'],
    registryDependencies: ['code-block'],
    files: [sourceFile('{{libDir}}/primitives/markdown.ts', markdownPrimitive)],
  }),
  componentSource('create-tanstack-chat', 'Local scripted transport for TanStack AI conversations', createTanstackChatSource, {
    path: '{{libDir}}/hooks/create-tanstack-chat.js',
    dependencies: ['@shadcn/helpers@0.3.0'],
    registryDependencies: ['use-tanstack-chat'],
    files: [sourceFile('{{libDir}}/hooks/create-tanstack-chat.d.ts', createTanstackChatTypes)],
  }),
]
