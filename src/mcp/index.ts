import { McpServer, type CallToolResult } from '@modelcontextprotocol/server'
import { z } from 'zod'
import cli from '../../package.json'
import { projectRegistry, ToolInputError } from './registry'

const registries = z.array(z.string().min(1)).optional().describe('Registry names such as @fict. Omit for all project registries.')
const query = z.string().trim().min(1).max(256)
const items = z.object({ items: z.array(z.string().min(1).max(256)).min(1).max(50) })
const list = z.object({
  registries,
  types: z.array(z.string().regex(/^(?:registry:)?(?:ui|block|hook|lib|theme|style|component|example|file|page|item|font|base)$/i)).optional(),
  limit: z.number().int().min(0).optional().describe('Page size. The default is 100, and 0 requests the entire catalog.'),
  offset: z.number().int().min(0).optional(),
})
const annotations = { readOnlyHint: true, destructiveHint: false }
const checklist = [
  'Check the installed sources with fictcn diff and the project configuration with fictcn doctor.',
  'Use Fict JSX, the project aliases, cn and semantic theme tokens. Review registry dependencies before installing.',
  'Run TypeScript, a Fict production build and the project tests. Check SSR and hydration when enabled.',
  'Verify names, focus, Escape and arrow-key navigation, reduced motion, light and dark themes, RTL and small screens.',
]

function response(value: unknown, isError = false): CallToolResult {
  return {
    content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }],
    ...(isError ? { isError: true } : {}),
  }
}

/** One server per transport. Read the project on each call so configuration changes take effect immediately. */
export function createServer(options: { cwd?: string } = {}): McpServer {
  const cwd = options.cwd ?? process.cwd()
  const server = new McpServer({ name: 'fictcn', version: cli.version }, {
    capabilities: { tools: { listChanged: false } },
  })
  async function run(operation: (registry: Awaited<ReturnType<typeof projectRegistry>>) => unknown) {
    try {
      return response(await operation(await projectRegistry(cwd)))
    } catch (error) {
      // Private registry headers, addresses and project paths must not be returned in protocol errors.
      return response(error instanceof ToolInputError ? error.message
        : 'Registry request failed. Check the item name, fictcn.json and configured registry access.', true)
    }
  }

  server.registerTool('get_project_registries', {
    description: 'List the available Fict registry names and whether this project has been initialized.',
    inputSchema: z.object({}), annotations,
  }, () => run(registry => registry.info))
  server.registerTool('list_items_in_registries', {
    description: 'List components, hooks, examples, blocks and styles by registry, type and page.',
    inputSchema: list, annotations,
  }, args => run(registry => registry.search(args)))
  server.registerTool('search_items_in_registries', {
    description: 'Fuzzy search across registry item names, titles and descriptions.',
    inputSchema: list.extend({ query }), annotations,
  }, args => run(registry => registry.search(args)))
  server.registerTool('view_items_in_registries', {
    description: 'Inspect source files and dependencies using the current Fict project aliases and design.',
    inputSchema: items, annotations,
  }, args => run(registry => registry.view(args.items)))
  server.registerTool('get_item_examples_from_registries', {
    description: 'Find up to five matching usage examples with their complete Fict source.',
    inputSchema: z.object({ query, registries }), annotations,
  }, args => run(registry => registry.examples(args)))
  server.registerTool('get_add_command_for_items', {
    description: 'Return the Fict CLI install command for the requested items without running it.',
    inputSchema: items, annotations,
  }, args => run(registry => registry.command(args.items)))
  server.registerTool('get_audit_checklist', {
    description: 'Review a Fict UI implementation for accessibility, theming and correct compilation.',
    inputSchema: z.object({}), annotations,
  }, () => response(checklist.join('\n')))
  return server
}

/** Single-transport entry. Importing it does not connect or read a project. */
export const server = createServer()
