import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { execPath, stdout } from 'node:process'

// Use the installed command parser, including aliases and global flags.
export function checkCliConsumer(cwd, binary, commands) {
  function flags(args) {
    const help = execFileSync(execPath, [binary, ...args, '--help'], { cwd, encoding: 'utf8', timeout: 15_000 })
    assert.match(help, /^Usage: fictcn /)
    const options = []
    for (const [, short, long] of help.matchAll(/^ {2}(?:(-\w), )?(--[\w-]+)\b/gm)) {
      if (short) options.push(short)
      options.push(long)
    }
    return options
  }
  const global = flags([])
  for (const [command, expected] of Object.entries(commands)) {
    const actual = new Set([...global, ...flags(command.split(' '))])
    for (const flag of expected) assert.ok(actual.has(flag), command + ' is missing ' + flag)
  }
  stdout.write(`Verified ${Object.keys(commands).length} CLI command paths and aliases\n`)
}
