type IconRow = Record<'lucide' | 'tabler' | 'phosphor' | 'remixicon' | 'hugeicons', string>
export function iconKey(row: IconRow): string
export function referenceIconRows(file: string, code: string): IconRow[]
export function referenceDocumentIcons(file: string, code: string): Set<string>
export function renderedIconKeys(
  file: string,
  code: string,
  catalog: Record<string, IconRow>,
  controls?: Map<string, Set<string>>,
): Set<string>
export function documentIconNames(keys: Iterable<string>): Set<string>
