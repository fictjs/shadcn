import { applyEdits, modify, parse, type ParseError } from 'jsonc-parser'

import utilities from '../../templates/tailwind.css.txt?raw'
import { getTsconfigTarget } from './layout'

// Existing Fict tokens hold HSL channels. SVG presentation attributes and
// standalone sidebar utilities need complete CSS colors in both themes.
export const COMPONENT_COLORS = `  --chart-tick: hsl(var(--muted-foreground));
  --chart-grid: hsl(var(--border));
  --chart-surface: hsl(var(--background));
  --chart-muted: hsl(var(--muted));
  --chart-popover: hsl(var(--popover));
  --chart-popover-foreground: hsl(var(--popover-foreground));
  --sidebar-foreground: hsl(var(--foreground));
  --sidebar-primary: hsl(var(--primary));
  --sidebar-primary-foreground: hsl(var(--primary-foreground));
  --sidebar-accent: hsl(var(--accent));
  --sidebar-accent-foreground: hsl(var(--accent-foreground));
  --sidebar-border: hsl(var(--border));
  --sidebar-ring: hsl(var(--ring));`

const themeColors = [
  'background', 'foreground', 'border', 'input', 'ring', 'destructive',
  ...['card', 'popover', 'primary', 'secondary', 'muted', 'accent'].flatMap(name => [name, name + '-foreground']),
].map(name => `  --color-${name}: var(--fictcn-${name}, hsl(var(--${name})));`).join('\n')

const DESIGN_TOKENS_BLOCK = `/* @fictcn tokens:start */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
  --popover: 0 0% 100%;
  --popover-foreground: 222.2 84% 4.9%;
  --primary: 222.2 47.4% 11.2%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96.1%;
  --secondary-foreground: 222.2 47.4% 11.2%;
  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --accent: 210 40% 96.1%;
  --accent-foreground: 222.2 47.4% 11.2%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 40% 98%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 222.2 84% 4.9%;
  --radius: 0.5rem;
  --chart-1: #2563eb;
  --chart-2: #0d9488;
  --chart-3: #d97706;
  --chart-4: #9333ea;
  --chart-5: #e11d48;
  --sidebar: #f8fafc;
${COMPONENT_COLORS}
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: 222.2 84% 4.9%;
  --card-foreground: 210 40% 98%;
  --popover: 222.2 84% 4.9%;
  --popover-foreground: 210 40% 98%;
  --primary: 210 40% 98%;
  --primary-foreground: 222.2 47.4% 11.2%;
  --secondary: 217.2 32.6% 17.5%;
  --secondary-foreground: 210 40% 98%;
  --muted: 217.2 32.6% 17.5%;
  --muted-foreground: 215 20.2% 65.1%;
  --accent: 217.2 32.6% 17.5%;
  --accent-foreground: 210 40% 98%;
  --destructive: 0 62.8% 30.6%;
  --destructive-foreground: 210 40% 98%;
  --border: 217.2 32.6% 17.5%;
  --input: 217.2 32.6% 17.5%;
  --ring: 212.7 26.8% 83.9%;
  --chart-1: #60a5fa;
  --chart-2: #2dd4bf;
  --chart-3: #fbbf24;
  --chart-4: #c084fc;
  --chart-5: #fb7185;
  --sidebar: #0f172a;
${COMPONENT_COLORS}
}
/* @fictcn tokens:end */`

export function createGlobalsCss(tailwindConfigPath: string): string {
  return `@import "tailwindcss";
@config ${JSON.stringify(tailwindConfigPath)};

@theme inline {
${themeColors}
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);
}

@layer base {
${DESIGN_TOKENS_BLOCK.replace(/^(?=.)/gm, '  ')}

  * {
    border-color: var(--fictcn-border, hsl(var(--border)));
  }

  body {
    background-color: var(--fictcn-background, hsl(var(--background)));
    color: var(--fictcn-foreground, hsl(var(--foreground)));
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}

${utilities.trim()}
`
}

export function createCnUtility(): string {
  return `import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
`
}

export function createVariantsUtility(): string {
  return `export { cva, type VariantProps } from 'class-variance-authority'
`
}

export type TailwindConfigModuleFormat = 'esm' | 'cjs'

export function createTailwindConfig(
  contentGlobs: string[] = ['./src/**/*.{ts,tsx}'],
  moduleFormat: TailwindConfigModuleFormat = 'esm',
): string {
  const content = contentGlobs.map(glob => `'${glob}'`).join(', ')
  if (moduleFormat === 'cjs') {
    return `/** @type {import('tailwindcss').Config} */
const config = {
  darkMode: 'class',
  content: [${content}],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

module.exports = config
`
  }

  return `import type { Config } from 'tailwindcss'
import animate from 'tailwindcss-animate'

const config: Config = {
  darkMode: 'class',
  content: [${content}],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [animate],
}

export default config
`
}

export function createPostcssConfig(): string {
  return `export default {
  plugins: {
    '@tailwindcss/postcss': { base: import.meta.dirname },
    autoprefixer: {},
  },
}
`
}

export function createTsconfigPathPatch(
  tsconfigContent: string,
  aliasPathKey = '@/*',
  aliasPathTarget = 'src/*',
): string | null {
  try {
    const errors: ParseError[] = []
    const parsed = parse(tsconfigContent, errors, {
      allowTrailingComma: true,
      disallowComments: false,
    }) as
      | {
          compilerOptions?: {
            baseUrl?: string
            paths?: Record<string, string[]>
          }
        }
      | null

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || errors.length > 0) {
      return null
    }

    const options = parsed.compilerOptions
    const target = getTsconfigTarget(aliasPathTarget, options?.baseUrl)
    const existing = options?.paths?.[aliasPathKey]
    if (existing?.length === 1 && existing[0] === target) return tsconfigContent

    const edits = modify(tsconfigContent, ['compilerOptions', 'paths', aliasPathKey], [target], {
      formattingOptions: { tabSize: 2, insertSpaces: true },
    })
    return applyEdits(tsconfigContent, edits)
  } catch {
    return null
  }
}

export function patchTailwindConfig(
  current: string,
  requiredContentGlobs: string[] = ['./src/**/*.{ts,tsx}'],
  moduleFormat: TailwindConfigModuleFormat = 'esm',
): string {
  // A single-item class tuple was emitted by earlier fictcn versions. Keep custom selectors intact.
  let patched = current.replace(/^(\s*darkMode\s*:\s*)\[\s*(['"])class\2\s*\]/m, "$1'class'")
  const pluginExpression = moduleFormat === 'esm' ? 'animate' : "require('tailwindcss-animate')"

  const missingContentGlobs = requiredContentGlobs.filter(glob => !containsContentGlob(patched, glob))
  if (missingContentGlobs.length > 0) {
    const contentMatch = patched.match(/content\s*:\s*\[(?<content>[\s\S]*?)\]/)
    if (contentMatch?.index !== undefined) {
      const content = contentMatch.groups?.content ?? ''
      const nextContent = appendArrayEntries(
        content,
        missingContentGlobs.map(glob => `'${glob}'`),
      )
      patched =
        patched.slice(0, contentMatch.index) +
        contentMatch[0].replace(content, nextContent) +
        patched.slice(contentMatch.index + contentMatch[0].length)
    }
  }

  if (moduleFormat === 'esm' && !patched.includes('tailwindcss-animate')) {
    patched = `import animate from 'tailwindcss-animate'\n${patched}`
  }

  if (patched.includes('plugins: [')) {
    patched = patched.replace(/plugins\s*:\s*\[(?<plugins>[\s\S]*?)\]/m, (_, plugins: string) => {
      if (hasTailwindAnimatePlugin(plugins)) return `plugins: [${plugins}]`
      const normalized = plugins.trim()
      return normalized.length > 0
        ? `plugins: [${normalized}, ${pluginExpression}]`
        : `plugins: [${pluginExpression}]`
    })
  } else {
    patched = patched.replace(/theme\s*:\s*\{[\s\S]*?\},/, match => `${match}\n  plugins: [${pluginExpression}],`)
  }

  return patched
}

function containsContentGlob(content: string, glob: string): boolean {
  return content.includes(`'${glob}'`) || content.includes(`"${glob}"`)
}

function hasTailwindAnimatePlugin(plugins: string): boolean {
  return plugins.includes('tailwindcss-animate') || /(^|[^\w$])animate([^\w$]|$)/.test(plugins)
}

function appendArrayEntries(existing: string, entries: string[]): string {
  if (entries.length === 0) return existing
  if (existing.trim().length === 0) return entries.join(', ')

  const withoutTrailing = existing.replace(/\s+$/, '')
  const trailing = existing.slice(withoutTrailing.length)
  const separator = withoutTrailing.trimEnd().endsWith(',') ? ' ' : ', '
  return `${withoutTrailing}${separator}${entries.join(', ')}${trailing}`
}
