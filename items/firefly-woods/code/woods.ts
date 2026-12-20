// What walks, jumps and falls in Firefly woods, seen from the side.
//
// Boxes: the ground is `solid` and stops everything. A branch or a leaf is `platform`: it
// carries what comes down on it and lets through what comes from below. So a creature is a
// `walker` (both stop it) while it falls, and a `jumper` (only the ground does) the rest of the
// time. What it can be hurt by, or strikes with, are areas: `hurt`, `strike`, `harm`.
import { Actor, camera, number, sound, spawn, tileAt, time, until, type Script, type ScriptHandle } from 'lucarne'
import { Burst } from './woods-bits'

const GRAVITY = 0.32
const FASTEST = 5
/** Sideways by nothing that shows: the engine helps round corners only what moves along one way, and feet on an edge must stay there. */
const STRAIGHT = 1e-6

export abstract class Creature extends Actor {
  vy = 0
  grounded = false

  /** Sideways: false when a wall stopped it. */
  walk(dx: number): boolean {
    if (!dx) return true
    const x = this.x
    this.move(dx, -STRAIGHT)
    return Math.abs(this.x - x - dx) < 1e-6
  }

  /** One update of its fall (or its jump, while `vy` is negative). */
  fall(gravity = GRAVITY) {
    this.vy = Math.min(this.vy + gravity, FASTEST)
    const down = this.vy > 0
    const y = this.y
    if (down) this.box = this.box!.as('walker')
    this.move(STRAIGHT, this.vy)
    if (down) this.box = this.box!.as('jumper')
    const stopped = Math.abs(this.y - y - this.vy) > 1e-6
    this.grounded = down && stopped
    if (stopped) this.vy = 0
  }
}

/** What hurts the fox when touched. Its file (actors/) says how it lives. */
export abstract class Foe extends Creature.with({ health: number(1), speed: number(0.5) }) {
  facing = -1
  hurtAt = -100
  mind: ScriptHandle | null = null

  /** Whether the fox may jump on it. */
  get soft(): boolean {
    return true
  }

  /** Whether touching it does nothing to the fox. */
  get harmless(): boolean {
    return false
  }

  abstract live(): Script

  create() {
    this.mind = this.start(this.wake())
  }

  /** It starts when the fox first comes near: until then it costs nothing. */
  *wake(): Script {
    yield until(() => this.map === camera.map && Math.abs(this.x - camera.x - 160) < 260)
    yield* this.live()
  }

  /** The fox's tail, or its feet, hit it: false when it was hit just before. */
  struck(damage = 1): boolean {
    if (time.ticks - this.hurtAt < 24) return false
    this.hurtAt = time.ticks
    this.health -= damage
    sound('woods-hit').play(this)
    if (this.health <= 0) this.die()
    return true
  }

  stomped(): boolean {
    return this.struck()
  }

  die() {
    spawn(Burst, { x: this.x, y: this.y - 10 })
    this.remove()
  }

  /** One update of walking: it turns at walls, before holes and before thorns. */
  pace() {
    this.fall()
    if (!this.grounded) return
    const ahead = this.x + this.facing * 9
    const safe = tileAt(ahead, this.y + 4, 'woods-ground') && !thornAt(ahead, this.y - 3)
    if (!safe || !this.walk(this.facing * this.speed)) this.facing *= -1
  }
}

/** Are there thorns at this point: the first two tiles of `woods-plants`? */
export function thornAt(x: number, y: number): boolean {
  const t = tileAt(x, y, 'woods-back')
  return !!t && 'col' in t && t.tileset === 'woods-plants' && t.row === 0 && t.col < 2
}
