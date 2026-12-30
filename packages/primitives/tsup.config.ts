import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/message-scroller.tsx', 'src/message-animations.ts', 'src/questionnaire.tsx', 'src/render-element.ts', 'src/drawer.ts', 'src/resizable.ts', 'src/command.ts', 'src/qr-code.tsx', 'src/sortable.ts', 'src/toast.ts', 'src/calendar.ts', 'src/carousel.ts', 'src/combobox.ts', 'src/overlay-branches.ts'],
  format: ['esm', 'cjs'],
  platform: 'neutral',
  target: 'es2022',
  external: ['fict'],
  clean: true,
  dts: true,
  sourcemap: true,
})
