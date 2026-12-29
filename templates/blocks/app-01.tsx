import { onDestroy, onMount } from 'fict'
import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'

type Task = { id: number; name: string; done: boolean }
const key = 'fict:app-01:tasks:v1'

function decode(raw: string | null): Task[] {
  if (raw === null) return []
  const tasks: unknown = JSON.parse(raw)
  if (Array.isArray(tasks) &&
    tasks.every(task => task && Number.isSafeInteger(task.id) && task.id > 0 &&
      typeof task.name === 'string' && typeof task.done === 'boolean') &&
    new Set(tasks.map(task => task.id)).size === tasks.length) return tasks
  throw new Error('Invalid task list')
}

export function App01Block() {
  const tasks = createSignal<Task[]>([])
  const ready = createSignal(false)
  const notice = createSignal('')
  const draft = createSignal('')
  const remaining = () => tasks().filter(task => !task.done).length
  let writable = false

  function load() {
    try {
      tasks(decode(window.localStorage.getItem(key)))
      writable = true
      notice('')
    } catch {
      writable = false
      notice('Saved tasks are unavailable. Changes will stay in this tab.')
    }
    ready(true)
  }
  function refresh(event: StorageEvent) {
    if ((event.key === null || event.key === key) && writable) load()
  }
  onMount(() => {
    if (typeof window === 'undefined') return
    load()
    window.addEventListener('storage', refresh)
  })
  onDestroy(() => {
    if (typeof window !== 'undefined') window.removeEventListener('storage', refresh)
  })

  function save(next: Task[]) {
    tasks(next)
    if (!writable) return
    try {
      window.localStorage.setItem(key, JSON.stringify(next))
    } catch {
      writable = false
      notice('Could not save. Changes will stay in this tab.')
    }
  }
  function add(event: SubmitEvent) {
    event.preventDefault()
    const name = draft().trim()
    if (!name || !ready()) return
    const ids = new Set(tasks().map(task => task.id))
    let id = 1
    while (ids.has(id)) id++
    save([...tasks(), { id, name, done: false }])
    draft('')
    const form = event.currentTarget as HTMLFormElement
    form.querySelector('input')?.focus()
  }
  function toggle(id: number, done: boolean) {
    save(tasks().map(task => task.id === id ? { ...task, done } : task))
  }

  return (
    <Card class="mx-auto w-full max-w-lg gap-5">
      <CardHeader>
        <CardTitle>Tasks</CardTitle>
        <CardDescription>Organize a list on this device.</CardDescription>
      </CardHeader>
      <CardContent class="grid gap-4 pb-6">
        <form class="flex items-end gap-2" onSubmit={add}>
          <Label class="grid min-w-0 flex-1 gap-2">
            New task
            <Input value={draft()} onInput={event => draft(event.currentTarget.value)}
              required maxLength={160} placeholder="What needs doing?" />
          </Label>
          <Button type="submit" disabled={!ready() || !draft().trim()}>Add task</Button>
        </form>
        {!ready() ? <Skeleton class="h-12 w-full" /> : !tasks().length ? (
          <p class="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No tasks yet</p>
        ) : (
          <ul class="divide-y" aria-label="Task list">
            {tasks().map(task => (
              <li key={task.id} class="flex items-center gap-2 py-2">
                <Checkbox checked={task.done} aria-label={task.name}
                  onCheckedChange={checked => toggle(task.id, checked === true)} />
                <span class={task.done ? 'min-w-0 flex-1 wrap-anywhere text-muted-foreground line-through' : 'min-w-0 flex-1 wrap-anywhere'}>
                  {task.name}
                </span>
                <Button type="button" size="sm" variant="ghost" aria-label={'Delete ' + task.name}
                  onClick={() => save(tasks().filter(row => row.id !== task.id))}>
                  Delete
                </Button>
              </li>
            ))}
          </ul>
        )}
        <div class="flex items-center justify-between gap-2">
          <output class="text-sm text-muted-foreground">{remaining()} remaining</output>
          <Button type="button" size="sm" variant="outline" disabled={remaining() === tasks().length}
            onClick={() => save(tasks().filter(task => !task.done))}>Clear completed</Button>
        </div>
        <p role="status" class="text-xs text-muted-foreground">{notice()}</p>
      </CardContent>
    </Card>
  )
}
