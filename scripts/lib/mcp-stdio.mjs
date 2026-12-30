import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { execPath } from 'node:process'
import { createInterface } from 'node:readline'
import { clearTimeout, setTimeout } from 'node:timers'
import { fileURLToPath, URL } from 'node:url'

export async function checkMcp(cwd) {
  const cli = fileURLToPath(new URL('../../dist/bin/fictcn.js', import.meta.url))
  const child = spawn(execPath, [cli, 'mcp', '-c', cwd], { stdio: ['pipe', 'pipe', 'inherit'] })
  const closed = once(child, 'close')
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]()
  const timer = setTimeout(() => child.kill(), 30000)
  let sequence = 0
  function send(message) {
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n')
  }
  async function request(method, params) {
    const id = ++sequence
    send({ id, method, params })
    const line = await lines.next()
    assert.ok(!line.done, 'MCP transport closed during ' + method)
    const response = JSON.parse(line.value)
    assert.equal(response.id, id)
    assert.ok(!response.error, JSON.stringify(response.error))
    return response.result
  }
  async function call(name, args = {}, error = false) {
    const result = await request('tools/call', { name, arguments: args })
    const text = result.content[0].text
    assert.equal(!!result.isError, error, name + ' ' + text.slice(0, 160))
    return text
  }
  try {
    const handshake = await request('initialize', {
      protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'fict-test', version: '1' },
    })
    assert.equal(handshake.serverInfo.name, 'fictcn')
    send({ method: 'notifications/initialized' })
    const { tools } = await request('tools/list', {})
    assert.equal(tools.length, 7)
    assert.ok(tools.every(tool => tool.annotations.readOnlyHint))
    const info = JSON.parse(await call('get_project_registries'))
    assert.ok(info.initialized && info.registries.includes('@fict'))
    const list = JSON.parse(await call('list_items_in_registries', { types: ['registry:block'], limit: 2, offset: 1 }))
    assert.equal(list.items.length, 2)
    assert.equal(list.pagination.offset, 1)
    const hits = JSON.parse(await call('search_items_in_registries', { query: 'btton', types: ['ui'], limit: 1 }))
    assert.equal(hits.items[0].name, '@fict/button')
    const manifest = JSON.parse(await call('view_items_in_registries', { items: ['@fict/button'] }))
    assert.match(manifest[0].files[0].content, /function Button/)
    const usage = JSON.parse(await call('get_item_examples_from_registries', { query: 'button-demo' }))
    assert.equal(usage.items[0].type, 'registry:example')
    assert.match(usage.items[0].files[0].content, /<Button/)
    assert.match(await call('get_add_command_for_items', { items: ['button', 'card'] }), / add button card$/)
    assert.match(await call('get_audit_checklist'), /fictcn doctor/)
    await call('view_items_in_registries', { items: ['file:///tmp/package.json'] }, true)
    await call('get_add_command_for_items', { items: ['--overwrite'] }, true)
    await call('list_items_in_registries', { registries: ['https://example.org'] }, true)
    child.stdin.end()
    const [code] = await closed
    assert.equal(code, 0)
  } finally {
    clearTimeout(timer)
    if (child.exitCode === null) child.kill()
  }
}
