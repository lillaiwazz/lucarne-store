// Small math that games keep writing, and dice from the game's seeded `random()`, so that the
// same seed plays the same game.
//
//   this.speed = approach(this.speed, input.x * 2, 0.25)     // speeds up and slows down
//   if (chance(0.1)) spawn(Coin, { x: this.x, y: this.y })
//   const loot = pick(['gem', 'coin', 'heart'])
import { random } from 'lucarne'

/** `v` kept between `min` and `max`. */
export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

/** `v` moved toward `target` by `step` at most, never past it. */
export function approach(v: number, target: number, step: number): number {
  return v < target ? Math.min(v + step, target) : Math.max(v - step, target)
}

/** -1, 0 or 1. */
export function sign(v: number): number {
  return v > 0 ? 1 : v < 0 ? -1 : 0
}

/** The distance between two points: actors, or anything with x and y. */
export function dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

/** The angle from `a` to `b`, in radians: 0 to the right, π/2 down (y goes down). */
export function angle(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.atan2(b.y - a.y, b.x - a.x)
}

/** True with the odds `p`, from 0 (never) to 1 (always). */
export function chance(p: number): boolean {
  return random() < p
}

/** A whole number from `a` to `b`, both included: a die is `between(1, 6)`. */
export function between(a: number, b: number): number {
  return a + Math.floor(random() * (b - a + 1))
}

/** One of the list, each as likely. Throws on an empty list, which has nothing to pick. */
export function pick<T>(list: readonly T[]): T {
  if (!list.length) throw new Error('pick() was given an empty list: give it at least one thing to pick.')
  return list[Math.floor(random() * list.length)]
}

/** A shuffled copy of the list (the list itself is left as it is). */
export function shuffle<T>(list: readonly T[]): T[] {
  const out = list.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
