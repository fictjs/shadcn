import type { FictcnConfig, FictcnLock } from './types'

export const CONFIG_FILE = 'fictcn.json'
export const LOCK_FILE = 'fictcn.lock.json'

export const DEFAULT_CONFIG: FictcnConfig = {
  $schema: 'https://fictjs.github.io/shadcn/schema.json',
  version: 1,
  style: 'tailwind-css-vars',
  componentsDir: 'src/components/ui',
  libDir: 'src/lib',
  css: 'src/styles/globals.css',
  tailwindConfig: 'tailwind.config.ts',
  registry: 'builtin',
  aliases: {
    base: '@',
  },
}

export const DEFAULT_LOCK: FictcnLock = {
  $schema: 'https://fictjs.github.io/shadcn/schema/fictcn-lock.json',
  version: 1,
  registry: 'builtin',
  components: {},
  blocks: {},
  themes: {},
}

export const CN_PACKAGE = 'cn@0.5.2'

export const RUNTIME_DEPENDENCIES = [
  '@fictjs/radix-ui',
  'class-variance-authority',
  'cn',
]

export const DEV_DEPENDENCIES = ['autoprefixer', 'postcss', '@tailwindcss/postcss', 'tailwindcss', 'tailwindcss-animate']
