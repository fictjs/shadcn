import { createContext, createEffect, onDestroy, onMount, untrack, useContext, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import EmblaCarousel, { type EmblaCarouselType, type EmblaEventType, type EmblaOptionsType, type EmblaPluginType } from 'embla-carousel'
import { createCarouselController, type CarouselController } from '@fictjs/shadcn-primitives/carousel'

import { useDirection } from '@/components/ui/direction'
import { ChevronLeftIcon, ChevronRightIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'

export { createCarouselController }
export type { CarouselController }

type Listener = (api: CarouselApi, event: EmblaEventType) => void
export interface CarouselApi extends Omit<EmblaCarouselType, 'on' | 'off'> {
  on: (event: EmblaEventType, listener: Listener) => () => void
  off: (event: EmblaEventType, listener: Listener) => void
}

type DivProps = JSX.IntrinsicElements['div']
type ButtonProps = JSX.IntrinsicElements['button'] & { size?: 'sm' | 'default' | 'icon'; variant?: 'outline' | 'ghost' | 'default' }
type ChangeDetails = { reason: string; cancel: () => void }
type CarouselProps = DivProps & {
  orientation?: 'horizontal' | 'vertical'
  align?: 'start' | 'center' | 'end'
  loop?: boolean
  opts?: EmblaOptionsType
  plugins?: EmblaPluginType[]
  setApi?: (api: CarouselApi) => void
  onSlideChange?: (index: number, count: number) => void
  autoplayMs?: number
  stopOnInteraction?: boolean
  controller?: CarouselController
  defaultPage?: number
  page?: number
  playing?: boolean
  defaultPlaying?: boolean
  interval?: number
  disabled?: boolean
  drag?: boolean
  slidesPerPage?: number | 'auto'
  onPageChange?: (page: number, details: ChangeDetails) => void
  onPageChangeComplete?: (page: number) => void
  onPlayingChange?: (playing: boolean, details: ChangeDetails) => void
}

// Keep Fict's unsubscribe return value while forwarding all Embla methods and events.
function publicApi(embla: EmblaCarouselType): CarouselApi {
  const listeners = new Map<EmblaEventType, Map<Listener, () => void>>()
  const api: CarouselApi = {
    ...embla,
    on(event, listener) {
      const callbacks = listeners.get(event) ?? new Map<Listener, () => void>()
      listeners.set(event, callbacks)
      if (!callbacks.has(listener)) {
        const callback = () => listener(api, event)
        callbacks.set(listener, callback)
        embla.on(event, callback)
      }
      return () => api.off(event, listener)
    },
    off(event, listener) {
      const callbacks = listeners.get(event)
      const callback = callbacks?.get(listener)
      if (callback) embla.off(event, callback)
      callbacks?.delete(listener)
    },
  }
  embla.on('destroy', () => listeners.clear())
  return api
}

function createCarousel(props: CarouselProps, inheritedDirection: () => 'ltr' | 'rtl') {
  const controller = props.controller ?? createCarouselController()
  const api = createSignal<CarouselApi | undefined>(undefined)
  const requested = createSignal(props.defaultPlaying ?? !!props.autoplayMs)
  const paused = createSignal(false)
  const viewport = { current: null as HTMLDivElement | null }
  let root: HTMLDivElement | null = null
  let detach: (() => void) | undefined
  let disposed = false
  let programmatic = false
  const orientation = () => props.orientation ?? (props.opts?.axis === 'y' ? 'vertical' : 'horizontal')
  const direction = () => props.opts?.direction ??
    (props.dir === 'rtl' || props.dir === 'ltr' ? props.dir : inheritedDirection())
  const playing = () => !props.disabled && (props.playing ?? requested())
  const options = (): EmblaOptionsType => ({
    ...props.opts,
    axis: orientation() === 'vertical' ? 'y' : 'x',
    direction: direction(),
    align: props.align ?? props.opts?.align ?? 'start',
    loop: props.loop ?? props.opts?.loop ?? false,
    watchDrag: props.disabled ? false : props.drag ?? props.opts?.watchDrag ?? true,
    slidesToScroll: props.slidesPerPage ?? props.opts?.slidesToScroll ?? 1,
  })
  function setPlaying(next: boolean, options?: { reason?: string }) {
    if (props.disabled || next === playing()) return false
    let canceled = false
    props.onPlayingChange?.(next, { reason: options?.reason ?? 'imperative', cancel() { canceled = true } })
    if (canceled) return false
    if (props.playing === undefined) requested(next)
    controller.publish()
    return true
  }

  function connect() {
    if (typeof window === 'undefined' || !root || !viewport.current || disposed) return
    const initial = props.page ?? props.defaultPage
    const embla = EmblaCarousel(viewport.current, {
      ...options(), startIndex: initial === undefined ? props.opts?.startIndex ?? 0 : Math.max(0, initial - 1),
    }, props.plugins)
    const instance = publicApi(embla)

    function updateProgress() {
      root?.style.setProperty('--carousel-progress', String(embla.scrollProgress()))
      controller.publish()
    }
    function sync() {
      if (!root) return
      const count = embla.scrollSnapList().length
      const index = embla.selectedScrollSnap()
      root.dataset.carouselCount = String(count)
      root.dataset.carouselIndex = String(index)
      updateProgress()
    }
    function select() {
      if (!root) return
      const index = embla.selectedScrollSnap()
      const count = embla.scrollSnapList().length
      if (!programmatic) {
        let canceled = false
        props.onPageChange?.(index + 1, { reason: 'scroll', cancel() { canceled = true } })
        if (canceled || (props.page !== undefined && props.page !== index + 1)) {
          scroll(canceled ? embla.previousScrollSnap() : (props.page ?? 1) - 1, true)
          return
        }
      }
      sync()
      props.onSlideChange?.(index, count)
      root.dispatchEvent(new CustomEvent('carousel:select', { detail: { index, count } }))
    }
    function scroll(index: number, jump = false) {
      programmatic = true
      try { embla.scrollTo(index, jump) }
      finally { programmatic = false }
    }
    detach = controller.attach({
      state: () => ({
        page: embla.selectedScrollSnap() + 1, count: embla.scrollSnapList().length,
        canPrevious: !props.disabled && embla.canScrollPrev(), canNext: !props.disabled && embla.canScrollNext(),
        progress: embla.scrollProgress(), playing: playing(),
      }),
      select(page, navigation) {
        if (props.disabled) return false
        let canceled = false
        props.onPageChange?.(page, { reason: navigation?.reason ?? 'imperative', cancel() { canceled = true } })
        if (canceled) return false
        if (props.page === undefined) scroll(page - 1, navigation?.jump)
        return true
      },
      setPlaying,
    })
    embla.on('select', select).on('reInit', sync).on('scroll', updateProgress)
      .on('settle', () => props.onPageChangeComplete?.(embla.selectedScrollSnap() + 1))
      .on('pointerDown', () => { if (props.stopOnInteraction !== false) paused(true) })
      .on('pointerUp', () => paused(false))
    sync()
    api(instance)
    props.setApi?.(instance)
  }

  function watch() {
    let previous: EmblaOptionsType | undefined
    createEffect(() => {
      const next = options()
      const plugins = props.plugins
      if (previous && api()) untrack(() => api()?.reInit(next, plugins))
      previous = next
    })
    createEffect(() => {
      const instance = api()
      const page = props.page
      if (!instance || page == null || !Number.isInteger(page)) return
      if (instance.selectedScrollSnap() !== page - 1) {
        programmatic = true
        try { instance.scrollTo(page - 1) }
        finally { programmatic = false }
      }
    })
    createEffect(() => {
      const instance = api()
      const enabled = playing()
      const delay = props.interval ?? props.autoplayMs ?? 4000
      if (!instance) return
      untrack(() => controller.publish())
      if (!enabled || paused() || !(delay > 0)) return
      const timer = setInterval(() => {
        if (!controller.next({ reason: 'timeout' }) && !controller.canNext()) controller.setPage(1, { reason: 'timeout' })
      }, delay)
      return () => clearInterval(timer)
    })
  }

  return {
    controller, viewport, direction, watch, connect,
    get orientation() { return orientation() },
    carouselRef: viewport,
    get api() { return api() },
    get opts() { return props.opts },
    get canScrollPrev() { return controller.canPrevious() },
    get canScrollNext() { return controller.canNext() },
    scrollPrev: () => controller.previous({ reason: 'previous-press' }),
    scrollNext: () => controller.next({ reason: 'next-press' }),
    pause(value: boolean) { if (props.stopOnInteraction !== false) paused(value) },
    ref(node: HTMLDivElement | null) {
      root = node
      if (typeof props.ref === 'function') props.ref(node)
      else if (props.ref) props.ref.current = node
    },
    dispose() {
      disposed = true
      detach?.()
      untrack(() => api()?.destroy())
      root = null
    },
  }
}

const CarouselContext = createContext<ReturnType<typeof createCarousel> | null>(null)

export function useCarousel() {
  const value = useContext(CarouselContext)
  if (!value) throw new Error('useCarousel requires a Carousel')
  return value
}

export function Carousel(props: CarouselProps) {
  const inheritedDirection = useDirection()
  const state = untrack(() => createCarousel(props, () => inheritedDirection()))
  state.watch()
  onMount(() => { queueMicrotask(state.connect) })
  onDestroy(state.dispose)
  const {
    class: classProp, className = classProp, dir, opts, plugins, orientation, align, loop, setApi, onSlideChange, autoplayMs,
    stopOnInteraction, onKeyDown, onMouseEnter, onMouseLeave, onFocus, onBlur, controller, ref,
    defaultPage, page, playing, defaultPlaying, interval, disabled, drag, slidesPerPage, onPageChange,
    onPageChangeComplete, onPlayingChange, ...rest
  } = props

  return (
    <CarouselContext.Provider value={state}>
      <div
        ref={state.ref}
        data-slot='carousel'
        data-orientation={state.orientation}
        data-loop={loop ?? opts?.loop ?? false}
        data-align={align ?? opts?.align ?? 'start'}
        data-carousel-index='0'
        dir={state.direction()}
        role='region'
        aria-roledescription='carousel'
        tabIndex={0}
        class={cn('group/carousel relative w-full', className)}
        onKeyDown={event => {
          onKeyDown?.(event)
          if (event.defaultPrevented || disabled || (event.target as Element).closest('input,textarea,select,[contenteditable=true]')) return
          const vertical = state.orientation === 'vertical'
          const rtl = state.direction() === 'rtl'
          if (event.key === (vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft')) state.scrollPrev()
          else if (event.key === (vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight')) state.scrollNext()
          else if (event.key === 'Home') state.controller.setPage(1)
          else if (event.key === 'End') state.controller.setPage(state.controller.getPageCount() ?? 1)
          else return
          event.preventDefault()
        }}
        onMouseEnter={event => { onMouseEnter?.(event); state.pause(true) }}
        onMouseLeave={event => { onMouseLeave?.(event); state.pause(false) }}
        onFocus={event => { onFocus?.(event); state.pause(true) }}
        onBlur={event => { onBlur?.(event); state.pause(false) }}
        {...rest}
      />
    </CarouselContext.Provider>
  )
}

export function CarouselContent(props: DivProps) {
  const state = useCarousel()
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <div ref={state.viewport} class='overflow-hidden' data-slot='carousel-viewport'>
      <div
        data-slot='carousel-content'
        class={cn(
          'flex group-data-[orientation=vertical]/carousel:flex-col',
          state.orientation === 'horizontal' ? '-ms-4 touch-pan-y' : '-mt-4 touch-pan-x',
          className,
        )}
        {...rest}
      />
    </div>
  )
}

export function CarouselItem(props: DivProps) {
  const state = useCarousel()
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <div
      role='group'
      aria-roledescription='slide'
      data-slot='carousel-item'
      class={cn('min-w-0 shrink-0 grow-0 basis-full', state.orientation === 'horizontal' ? 'ps-4' : 'pt-4', className)}
      {...rest}
    />
  )
}

function CarouselButton(props: ButtonProps & { previous?: boolean }) {
  const state = useCarousel()
  const { class: classProp, className = classProp, previous, onClick, disabled, variant = 'outline', size = 'icon', children, ...rest } = props
  return (
    <button
      type='button'
      data-slot={previous ? 'carousel-previous' : 'carousel-next'}
      aria-label={previous ? 'Previous slide' : 'Next slide'}
      disabled={disabled || (previous ? !state.canScrollPrev : !state.canScrollNext)}
      class={cn(
        'absolute z-10 inline-flex items-center justify-center rounded-full text-sm disabled:pointer-events-none disabled:opacity-50',
        variant === 'outline' ? 'border bg-background shadow-sm' : variant === 'default' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
        size === 'sm' ? 'size-7' : 'size-8',
        state.orientation === 'vertical' ? 'left-1/2 -translate-x-1/2' : 'top-1/2 -translate-y-1/2',
        previous ? 'cn-carousel-previous' : 'cn-carousel-next',
        state.orientation === 'vertical' ? previous ? 'top-2' : 'bottom-2' : previous ? 'start-2' : 'end-2',
        className,
      )}
      onClick={event => {
        onClick?.(event)
        if (!event.defaultPrevented) {
          if (previous) state.scrollPrev()
          else state.scrollNext()
        }
      }}
      {...rest}
    >
      {children ?? (previous
        ? <ChevronLeftIcon class={cn('size-4', state.orientation === 'vertical' ? 'rotate-90' : 'rtl:rotate-180')} />
        : <ChevronRightIcon class={cn('size-4', state.orientation === 'vertical' ? 'rotate-90' : 'rtl:rotate-180')} />)}
    </button>
  )
}

export function CarouselPrevious(props: ButtonProps) {
  return <CarouselButton previous {...props} />
}

export function CarouselNext(props: ButtonProps) {
  return <CarouselButton {...props} />
}
