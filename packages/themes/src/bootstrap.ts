export type ColorMode = 'light' | 'dark'
export type Theme = ColorMode | 'system'
export interface ThemeOptions {
  defaultTheme?: Theme
  /** Set to null to avoid reading or writing the browser's storage. */
  storageKey?: string | null
  enableColorScheme?: boolean
}

export const systemQuery = '(prefers-color-scheme: dark)'

export function isTheme(value: unknown): value is Theme {
  return value === 'system' || value === 'light' || value === 'dark'
}

export function settings(options: ThemeOptions) {
  return {
    defaultTheme: isTheme(options.defaultTheme) ? options.defaultTheme : 'system' as const,
    storageKey: options.storageKey === undefined ? 'fict-ui-theme' : options.storageKey,
    colorScheme: options.enableColorScheme !== false,
  }
}

/** Optional inline script for the document head, before stylesheets load. */
export function getThemeScript(options: ThemeOptions = {}): string {
  const config = JSON.stringify(settings(options)).replaceAll('<', '\\u003c')
  return `(function(o){
var t=o.defaultTheme,r=document.documentElement;
try{var v=o.storageKey===null?null:localStorage.getItem(o.storageKey);
if(v==="light"||v==="dark"||v==="system")t=v}catch{}
if(t==="system")t=window.matchMedia&&window.matchMedia("${systemQuery}").matches?"dark":"light";
r.classList.toggle("dark",t==="dark");r.classList.toggle("light",t==="light");
if(o.colorScheme)r.style.colorScheme=t;
})(${config});`
}
