/** Keep project names safe both as directory names and as unquoted CLI arguments. */
export function isProjectName(name: string): boolean {
  return /^[a-z0-9][a-z0-9._-]{0,127}$/i.test(name) && !/^(node_modules|favicon\.ico)$/i.test(name)
}

export function isProjectTemplate(name: string): name is 'vite' | 'kit' | 'start' {
  return name === 'vite' || name === 'kit' || name === 'start'
}
