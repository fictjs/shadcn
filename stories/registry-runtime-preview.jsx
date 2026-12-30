/** @jsxImportSource fict */

import { renderFict } from './render-fict'

const previews = import.meta.glob('./generated/runtime/items/**/*.js')

export function createRegistryStory(kind, name) {
  return {
    name: kind + '/' + name,
    loaders: [
      async () => {
        const load = previews['./generated/runtime/items/' + name + '.js']
        if (!load) throw new Error('Missing generated runtime module for ' + name)
        return { preview: await load() }
      },
    ],
    render: (_, context) => renderRegistryEntryPreview(kind, context.loaded.preview),
  }
}

function renderRegistryEntryPreview(kind, { entry, Demo }) {
  const files = entry.files
  return renderFict(() => (
    <div class='min-h-screen w-full bg-background p-6 text-foreground'>
      <div class='mx-auto grid w-full max-w-6xl gap-4'>
        <header class='rounded-lg border bg-card p-4'>
          <p class='text-xs uppercase tracking-wider text-muted-foreground'>{kind}</p>
          <h1 class='mt-1 text-xl font-semibold'>{entry.name}</h1>
          <p class='mt-1 text-sm text-muted-foreground'>{entry.description}</p>
          <div class='mt-3 flex flex-wrap gap-2'>
            <span class='rounded border px-2 py-1 text-xs'>version: {entry.version}</span>
            <span class='rounded border px-2 py-1 text-xs'>files: {files.length}</span>
            <span class='rounded border px-2 py-1 text-xs'>deps: {entry.dependencies.length}</span>
            <span class='rounded border px-2 py-1 text-xs'>registry deps: {entry.registryDependencies.length}</span>
          </div>
        </header>

        <section class='overflow-hidden rounded-lg border bg-card'>
          <div class='border-b px-4 py-2 text-xs text-muted-foreground' data-live-heading>live preview</div>
          <div class='p-4' data-live-preview={entry.name}>
            {kind === 'font' ? renderFontPreview(entry) : kind === 'theme' ? renderThemePreview(entry.name) : <Demo />}
          </div>
        </section>

        {files.map(file => (
          <section key={file.path} class='overflow-hidden rounded-lg border bg-card'>
            <div class='border-b px-4 py-2 text-xs text-muted-foreground'>{file.path}</div>
            <pre class='max-h-[500px] overflow-auto p-4 text-xs leading-relaxed'>
              <code>{file.content}</code>
            </pre>
          </section>
        ))}
      </div>
    </div>
  ))
}

function renderFontPreview({ font }) {
  return (
    <article class='grid gap-3'>
      <code class='text-xs text-muted-foreground'>{font.variable} · {font.family}</code>
      <div data-font-specimen={font.variable} style={{ fontFamily: font.family }}>
        <h2 class='text-4xl'>A print studio in the city</h2>
        <p class='mt-3 max-w-prose text-lg'>The quiet hours before the presses start are the best time to compare a pair of proofs.</p>
        <p class='mt-3 text-2xl'>Aa Bb Cc Gg Jj Qq Rr Ss · 0123456789</p>
      </div>
    </article>
  )
}

function renderThemePreview(name) {
  if (name === 'init') {
    return (
      <div class='grid gap-3 md:grid-cols-2'>
        <div class='rounded-md border bg-card p-4'>
          <h3 class='text-sm font-semibold'>Light</h3>
          <p class='mt-1 text-sm text-muted-foreground'>
            init theme writes base token variables to <code>:root</code>.
          </p>
          <button class='mt-4 inline-flex h-9 items-center rounded-md bg-primary px-4 text-primary-foreground'>
            Primary Action
          </button>
        </div>
        <div class='dark rounded-md border bg-card p-4'>
          <h3 class='text-sm font-semibold'>Dark</h3>
          <p class='mt-1 text-sm text-muted-foreground'>Dark tokens are also included in the init entry.</p>
          <button class='mt-4 inline-flex h-9 items-center rounded-md bg-primary px-4 text-primary-foreground'>
            Primary Action
          </button>
        </div>
      </div>
    )
  }

  const className = name
  return (
    <div class='grid gap-3 md:grid-cols-2'>
      <div class={className + ' rounded-md border bg-card p-4'}>
        <h3 class='text-sm font-semibold'>Light</h3>
        <p class='mt-1 text-sm text-muted-foreground'>{name}</p>
        <button class='mt-4 inline-flex h-9 items-center rounded-md bg-primary px-4 text-primary-foreground'>
          Primary Action
        </button>
      </div>
      <div class={'dark ' + className + ' rounded-md border bg-card p-4'}>
        <h3 class='text-sm font-semibold'>Dark</h3>
        <p class='mt-1 text-sm text-muted-foreground'>{name}</p>
        <button class='mt-4 inline-flex h-9 items-center rounded-md bg-primary px-4 text-primary-foreground'>
          Primary Action
        </button>
      </div>
    </div>
  )
}
