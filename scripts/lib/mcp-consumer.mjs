import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { execPath, stdout } from 'node:process'
import { createInterface } from 'node:readline'

// Exercise the installed binary and the transport used by editors, including
// module resolution and the guarantee that stdout contains only MCP frames.
export async function checkMcpConsumer(cwd, command, expected) {
  const child = spawn(execPath, [command, 'mcp'], {
    cwd, stdio: ['pipe', 'pipe', 'inherit'], timeout: 30_000,
  })
  const closed = once(child, 'close')
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]()
  let id = 0
  function send(method, params, id) {
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
  }
  async function request(method, params) {
    send(method, params, ++id)
    const { done, value } = await lines.next()
    assert.ok(!done, 'MCP server stopped during ' + method)
    const reply = JSON.parse(value)
    assert.equal(reply.jsonrpc, '2.0')
    assert.equal(reply.id, id)
    assert.ifError(reply.error)
    return reply.result
  }
  async function call(name, args, json = true) {
    const result = await request('tools/call', { name, arguments: args })
    assert.ok(!result.isError, name + ': ' + result.content[0].text)
    const text = result.content[0].text
    return json ? JSON.parse(text) : text
  }

  try {
    const hello = await request('initialize', {
      protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'registry-consumer', version: '1' },
    })
    assert.equal(hello.serverInfo.name, 'fictcn')
    assert.equal(hello.capabilities.tools.listChanged, false)
    send('notifications/initialized', {})
    const { tools } = await request('tools/list', {})
    for (const [name, keys] of Object.entries(expected)) {
      const tool = tools.find(entry => entry.name === name)
      assert.ok(tool, 'Missing MCP tool ' + name)
      assert.equal(tool.annotations.readOnlyHint, true, name)
      for (const key of keys) assert.ok(Object.hasOwn(tool.inputSchema.properties, key), name + '.' + key)
    }
    const project = await call('get_project_registries', {})
    assert.equal(project.initialized, true)
    assert.deepEqual(project.registries, ['@fict'])
    const page = await call('list_items_in_registries', { registries: ['@fict'], types: ['ui'], limit: 2, offset: 1 })
    assert.equal(page.items.length, 2)
    const search = await call('search_items_in_registries', { query: 'button', limit: 1 })
    assert.equal(search.items[0].name, '@fict/button')
    const [item] = await call('view_items_in_registries', { items: ['@shadcn/button'] })
    assert.equal(item.files[0].path, 'src/components/ui/button.tsx')
    const examples = await call('get_item_examples_from_registries', { query: 'button-group-example' })
    assert.ok(examples.items[0].files[0].content.includes('TooltipProvider'))
    const add = await call('get_add_command_for_items', { items: ['@fict/button'] }, false)
    assert.match(add, / add @fict\/button$/)
    assert.match(await call('get_audit_checklist', {}, false), /fictcn doctor/)
    child.stdin.end()
    assert.deepEqual(await closed, [0, null])
    stdout.write(`Verified ${Object.keys(expected).length} MCP tools over stdio\n`)
  } finally {
    if (child.exitCode === null && child.signalCode === null) child.kill()
    await closed
  }
}
