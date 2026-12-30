/**
 * A style group is a separate string literal starting with its cn-* marker.
 * Its remaining utilities are the Fict defaults. Structural classes and
 * consumer overrides stay in their own cn() arguments.
 */
export function mapStyleGroups(
  source: string,
  render: (key: `cn-${string}`, literal: string, offset: number) => string | undefined,
): string {
  return source.replace(/(["'])(cn-[\w-]+)(?: [^"'\\\r\n]*)?\1/g, (literal, _quote, key, offset) =>
    render(key, literal, offset) ?? literal)
}
