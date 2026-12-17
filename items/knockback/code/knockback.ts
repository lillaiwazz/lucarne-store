// Pushes an actor away from where a hit came from, fast at first and slowing down. It moves
// with `move`, so walls stop it instead of pushing it through.
//
//   *hurtBy(blade: Actor): Script {
//     yield* knockback(this, blade.x, blade.y, 3, 12)
//   }
//
// Run it in the script that owns the actor's movement (or stop that one first), so the two
// never push it at the same time.
import { wait, type Actor, type Script } from 'lucarne'

/**
 * Pushes the actor away from (fromX, fromY) at `strength` pixels per update, slowing to a stop
 * over `updates` updates. Hit from the very spot it stands on, it goes right. Returns whether it went the whole way (false: it hit a wall).
 */
export function* knockback(actor: Actor, fromX: number, fromY: number, strength: number, updates: number): Script<boolean> {
  const dx = actor.x - fromX
  const dy = actor.y - fromY
  const d = Math.hypot(dx, dy)
  const ux = d > 0 ? dx / d : 1
  const uy = d > 0 ? dy / d : 0
  const n = Math.max(1, Math.round(updates))
  for (let i = 0; i < n; i++) {
    const speed = strength * (1 - i / n)
    if (!actor.move(ux * speed, uy * speed)) return false
    yield wait()
  }
  return true
}
