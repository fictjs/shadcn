import { createSignal } from 'fict/advanced'

type PageOptions = { reason?: string; jump?: boolean }
type PlayingOptions = { reason?: string }
type State = {
  page: number
  count: number | null
  progress: number
  playing: boolean
  canNext: boolean
  canPrevious: boolean
}

export type CarouselTarget = {
  state(): State
  select(page: number, options?: PageOptions): boolean
  setPlaying(playing: boolean, options?: PlayingOptions): boolean
}

const initial: State = { page: 1, count: null, progress: 0, playing: false, canNext: false, canPrevious: false }

/** A one-based page controller. The attached renderer owns measuring and scrolling. */
export function createCarouselController() {
  const state = createSignal(initial)
  const listeners = new Set<() => void>()
  let target: CarouselTarget | undefined

  function publish() {
    state(target?.state() ?? initial)
    for (const listener of listeners) listener()
  }

  function attach(renderer: CarouselTarget) {
    if (target && renderer !== target) throw new Error('Carousel controller is already attached')
    target = renderer
    publish()
    return () => {
      if (target !== renderer) return
      target = undefined
      publish()
    }
  }

  function setPage(page: number, options?: PageOptions) {
    const count = state().count
    if (!target || !count || !Number.isInteger(page)) return false
    const clamped = Math.max(1, Math.min(count, page))
    return clamped !== state().page && target.select(clamped, options)
  }

  function next(options?: PageOptions) {
    const { page, count, canNext } = state()
    return !!count && canNext && setPage(page === count ? 1 : page + 1, options)
  }

  function previous(options?: PageOptions) {
    const { page, count, canPrevious } = state()
    return !!count && canPrevious && setPage(page === 1 ? count : page - 1, options)
  }

  function setPlaying(playing: boolean, options?: PlayingOptions) {
    return !!target && playing !== state().playing && target.setPlaying(playing, options)
  }

  return {
    attach, publish, next, previous, setPage, setPlaying,
    play: (options?: PlayingOptions) => setPlaying(true, options),
    pause: (options?: PlayingOptions) => setPlaying(false, options),
    isPlaying: () => state().playing,
    getPage: () => state().page,
    getPageCount: () => state().count,
    canNext: () => state().canNext,
    canPrevious: () => state().canPrevious,
    getProgress: () => state().progress,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }
}

export type CarouselController = ReturnType<typeof createCarouselController>
