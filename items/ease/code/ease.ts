// Easing curves, and scripts that play a change over a few updates.
//
//   yield* tween(30, (t) => (this.alpha = t), outQuad)      // half a second, 0 to 1
//   yield* glide(this, 120, 64, 45, outBack)                 // the actor slides there
//
// A curve takes t from 0 to 1 and gives where the change is: 0 at the start, 1 at the end (some
// overshoot on the way, as outBack and outElastic do).
import { wait, type Actor, type Script } from 'lucarne'

export type Ease = (t: number) => number

export const linear: Ease = (t) => t
export const inQuad: Ease = (t) => t * t
export const outQuad: Ease = (t) => 1 - (1 - t) * (1 - t)
export const inOutQuad: Ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
export const outCubic: Ease = (t) => 1 - (1 - t) ** 3
export const outBack: Ease = (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2

export const outBounce: Ease = (t) => {
  const n = 7.5625
  const d = 2.75
  if (t < 1 / d) return n * t * t
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375
  return n * (t -= 2.625 / d) * t + 0.984375
}

export const outElastic: Ease = (t) =>
  t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1

/** The value a part `t` of the way from `a` to `b`. */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * Calls `apply` once per update for `updates` updates, with where the change is (the curve of
 * t, from just past 0 to exactly 1): the last call is always `apply(ease(1))`.
 */
export function* tween(updates: number, apply: (t: number) => void, ease: Ease = outQuad): Script {
  const n = Math.max(1, Math.round(updates))
  for (let i = 1; i <= n; i++) {
    yield wait()
    apply(ease(i / n))
  }
}

/**
 * Moves the actor to (x, y) over `updates` updates, along the curve. It moves as `move` does,
 * so walls stop it: what it could not reach is left behind. Returns whether it got there.
 */
export function* glide(actor: Actor, x: number, y: number, updates: number, ease: Ease = outQuad): Script<boolean> {
  const fromX = actor.x
  const fromY = actor.y
  let whole = true
  yield* tween(updates, (t) => {
    whole = actor.move(lerp(fromX, x, t) - actor.x, lerp(fromY, y, t) - actor.y) && whole
  }, ease)
  return whole
}
