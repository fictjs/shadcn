import { RangeCalendar, type CalendarCellRenderProps } from '@/components/ui/range-calendar'

function booked(day: Date) { return day.getDate() === 10 }
function disabled(day: Date) { return day.getDate() === 20 }

function renderRate(props: CalendarCellRenderProps) {
  const { date, defaultChildren, isDisabled, isUnavailable, isToday, isOutsideMonth,
    isOutsideVisibleRange, isSelectionStart, isSelectionEnd, isSelected } = props
  return (
    <span className="flex flex-col" data-boundary={isOutsideVisibleRange ? 'outside' : 'visible'}>
      {defaultChildren}
      {!isOutsideMonth && (
        <small>{isUnavailable ? 'Booked' : isDisabled ? 'Off' : isToday ? 'Today'
          : isSelectionStart ? 'Arrive' : isSelectionEnd ? 'Leave' : isSelected ? 'Stay'
            : date.getDay() === 6 ? 'Weekend' : 'Weekday'}</small>
      )}
    </span>
  )
}

export default function CalendarRates() {
  return (
    <RangeCalendar
      className="[--cell-size:4rem]" defaultMonth="2024-02-01" today="2024-02-12" weeksInMonth={6}
      isDateUnavailable={booked} disabled={disabled}
      formatters={{ formatDay: date => 'Day ' + date.getDate() }} renderCell={renderRate}
    />
  )
}
