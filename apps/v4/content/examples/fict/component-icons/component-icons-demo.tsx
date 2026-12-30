import { CheckIcon, CopyIcon, PanelLeftIcon, SearchIcon, SelectorIcon } from '@/lib/component-icons'

export default function ComponentIconsDemoExample() {
  return (
    <div class="flex items-center gap-5 text-xl">
      <PanelLeftIcon title="Sidebar" />
      <SearchIcon title="Search" />
      <SelectorIcon title="Select" />
      <CopyIcon title="Copy" />
      <CheckIcon title="Saved" />
    </div>
  )
}
