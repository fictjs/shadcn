import assert from 'node:assert/strict'
import test from 'node:test'
import { staticReferences } from './static-references.mjs'

test('documentation code samples and JSON do not create links or example anchors', () => {
  const { paths, ids, previews } = staticReferences(`
    <code>&lt;Badge render={&lt;a href="/releases" /&gt;} /&gt;</code>
    <code>&lt;Item href="/guide" id="example-item" data-doc-preview-name="item" /&gt;</code>
    <script type="application/json">{"sample":"<a href='/missing'>"}</script>
    <!-- <img src="/asset"> -->
    <section data-href="/path" data-id="example-item"></section>
  `)
  assert.equal(paths.size, 0)
  assert.equal(ids.size, 0)
  assert.equal(previews.size, 0)
})

test('real unscoped links remain visible to validation alongside scoped references', () => {
  const { paths, ids, previews } = staticReferences(`
    <a href="/guide">Broken link</a>
    <img SRC='/shadcn/image.webp'>
    <form action=/search><button formaction=" /submit?x=1&amp;y=2 ">Send</button></form>
    <a href="//cdn.example.com">External</a>
    <a href="#example-item">Preview</a>
    <div id="example-item" data-doc-preview-name="item"></div>
  `)
  assert.deepEqual([...paths], ['/guide', '/shadcn/image.webp', '/search', '/submit?x=1&y=2'])
  assert.deepEqual([...ids], ['example-item'])
  assert.deepEqual([...previews], ['item'])
})
