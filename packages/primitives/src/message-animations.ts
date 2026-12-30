// Animate the contents of a message, leaving the measured scroll item stationary.
type Motion = {
  id: string
  name: string
  from: Keyframe
  exit: Keyframe
  duration: number
  easing: string
  spring?: { stiffness: number; damping: number; mass: number; scale: number; y: number }
}

const easeOut = 'cubic-bezier(0.16, 1, 0.3, 1)'
export const MESSAGE_ANIMATIONS = {
  fade: {
    id: 'fade', name: 'Fade', duration: 220, easing: 'ease-out',
    from: { opacity: 0 }, exit: { opacity: 0 },
  },
  'slide-up': {
    id: 'slide-up', name: 'Slide Up', duration: 260, easing: easeOut,
    from: { opacity: 0, transform: 'translateY(10px)' },
    exit: { opacity: 0, transform: 'translateY(4px)' },
  },
  'slide-side': {
    id: 'slide-side', name: 'Slide Side', duration: 280, easing: easeOut,
    from: { opacity: 0, transform: 'translateX(18px)' },
    exit: { opacity: 0, transform: 'translateX(8px)' },
  },
  pop: {
    id: 'pop', name: 'Pop', duration: 320, easing: 'linear',
    spring: { stiffness: 500, damping: 34, mass: 0.7, scale: 0.94, y: 6 },
    from: { opacity: 0, transform: 'translateY(6px) scale(0.94)' },
    exit: { opacity: 0, transform: 'scale(0.98)' },
  },
  'spring-bounce': {
    id: 'spring-bounce', name: 'Spring Bounce', duration: 360, easing: 'linear',
    spring: { stiffness: 520, damping: 30, mass: 0.7, scale: 0.96, y: 12 },
    from: { opacity: 0, transform: 'translateY(12px) scale(0.96)' },
    exit: { opacity: 0, transform: 'scale(0.98)' },
  },
  'blur-fade': {
    id: 'blur-fade', name: 'Blur Fade', duration: 280, easing: 'ease-out',
    from: { opacity: 0, filter: 'blur(4px)', transform: 'translateY(6px)' },
    exit: { opacity: 0, filter: 'blur(2px)' },
  },
  'scale-fade': {
    id: 'scale-fade', name: 'Scale Fade', duration: 240, easing: 'ease-out',
    from: { opacity: 0, transform: 'scale(0.98)' },
    exit: { opacity: 0, transform: 'scale(0.99)' },
  },
} as const satisfies Record<string, Motion>

export type MessageAnimationId = keyof typeof MESSAGE_ANIMATIONS
export type MessageAnimationPreset = (typeof MESSAGE_ANIMATIONS)[MessageAnimationId]

// Sample the two underdamped presets with zero initial velocity. No layout
// reads, timers or per-frame JavaScript are needed during playback.
function springFrames(spring: NonNullable<Motion['spring']>, duration: number): Keyframe[] {
  const decay = spring.damping / (2 * spring.mass)
  const frequency = Math.sqrt(spring.stiffness / spring.mass - decay * decay)
  const count = Math.ceil(duration / 1000 * 60)
  return Array.from({ length: count + 1 }, (_, index) => {
    const time = duration * index / (1000 * count)
    const offset = index === count ? 0 : Math.exp(-decay * time) *
      (Math.cos(frequency * time) + decay / frequency * Math.sin(frequency * time))
    return {
      opacity: Math.min(1, 1 - offset),
      transform: `translateY(${spring.y * offset}px) scale(${1 - (1 - spring.scale) * offset})`,
      transformOrigin: 'right bottom',
    }
  })
}

export function animateMessage(
  element: Element | null,
  preset: MessageAnimationId = 'slide-up',
  phase: 'enter' | 'exit' = 'enter',
): Animation | undefined {
  if (!element || typeof element.animate !== 'function') return
  const view = element.ownerDocument.defaultView
  if (!view || view.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const motion: Motion = MESSAGE_ANIMATIONS[preset]
  const exit = phase === 'exit'
  const edge = exit ? motion.exit : motion.from
  const rest: Keyframe = { opacity: 1 }
  if ('transform' in edge) rest.transform = 'none'
  if ('filter' in edge) rest.filter = 'none'
  const frames = exit ? [rest, edge] : motion.spring ? springFrames(motion.spring, motion.duration) : [edge, rest]
  return element.animate(frames, {
    duration: exit ? (motion.spring || preset === 'scale-fade' ? 120 : 150) : motion.duration,
    easing: exit ? 'ease-out' : motion.easing,
  })
}
