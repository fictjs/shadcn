import { ArchiveIcon, FileIcon, FolderIcon, Mail, Moon, Sun } from '@/lib/example-icons'

export default function ExampleIconsDemo() {
  return (
    <div class="flex flex-wrap items-center justify-center gap-5 text-xl">
      <FolderIcon title="Folder" />
      <FileIcon title="Document" />
      <ArchiveIcon title="Archive" />
      <Mail title="Mail" />
      <Sun title="Light" />
      <Moon title="Dark" />
    </div>
  )
}
