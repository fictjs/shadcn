import { Calendar03Block } from '@/components/blocks/calendar-03'
import { Calendar27Block } from '@/components/blocks/calendar-27'
import { Calendar31Block } from '@/components/blocks/calendar-31'
import { Calendar32Block } from '@/components/blocks/calendar-32'

export default function CalendarBlockFixture() {
  return (
    <div>
      <section id="multiple"><Calendar03Block /></section>
      <section id="filter"><Calendar27Block /></section>
      <section id="events"><Calendar31Block /></section>
      <section id="drawer"><Calendar32Block /></section>
    </div>
  )
}
