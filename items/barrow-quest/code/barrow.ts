// What lives and stands in Barrow quest, seen from above.
//
// Boxes: `solid` stops everything, `water` only who walks: feet are a `walker`'s, wings and what
// is thrown a `flyer`'s. What is hurt, or hurts, are areas: `hurt` (a body), `strike` (Wren's
// sword), `harm` (a foe's blade, a seed, a spike), `pickup` (what is taken, opened or entered).
import { Actor, camera, find, number, place, random, sound, spawn, sprite, time, until, use, wait, type Script, type Sprite } from 'lucarne'
import Barrow from '../services/barrow'
import BarrowCoin from '../actors/barrow-coin'
import BarrowHeart from '../actors/barrow-heart'
import BarrowWren from '../actors/barrow-wren'
import { Bones, Puff, Spark } from './barrow-bits'

export type Way = 'down' | 'side' | 'up'

/** Which of its three pictures faces (x, y); `side` is mirrored to face left. */
export function wayTo(x: number, y: number): Way {
  if (Math.abs(x) >= Math.abs(y)) return 'side'
  return y > 0 ? 'down' : 'up'
}

/** What a sword breaks: it says how in `struck`. */
export abstract class Breakable extends Actor {
  /** Wren's sword hit it, from (x, y): false when it does not count. */
  abstract struck(x: number, y: number): boolean

  /** Sometimes a coin, sometimes a heart. */
  spill(luck: number) {
    if (random() > luck) return
    const { hearts, most } = use(Barrow)
    if (hearts < most && random() < 0.55) spawn(BarrowHeart, { x: this.x, y: this.y })
    else spawn(BarrowCoin, { x: this.x, y: this.y })
  }
}

/** What hurts Wren when touched. Its file (actors/) says how it lives. */
export abstract class BarrowFoe extends Breakable.with({ health: number(2), speed: number(0.5) }) {
  hurtAt = -100
  /** How a blow throws it, less at each update. */
  thrown = { x: 0, y: 0 }

  abstract live(): Script
  /** Its body, where it can be hit, now. */
  abstract body(): Sprite

  /** Whether touching it does nothing to Wren. */
  get harmless(): boolean {
    return false
  }

  create() {
    this.start(this.wake())
    this.start(this.stand())
  }

  /** It starts when Wren first comes near: until then it costs nothing. */
  *wake(): Script {
    yield until(() => this.map === camera.map && this.near(200))
    yield* this.live()
  }

  *stand(): Script {
    for (;;) {
      this.occupy('hurt', this.body().box('hurt'))
      this.occupy('harm', this.body().box('harm'))
      if (Math.abs(this.thrown.x) + Math.abs(this.thrown.y) > 0.2) {
        this.move(this.thrown.x, this.thrown.y)
        this.thrown = { x: this.thrown.x * 0.8, y: this.thrown.y * 0.8 }
      }
      yield wait()
    }
  }

  near(distance: number): boolean {
    const wren = find(BarrowWren)
    return !!wren && Math.hypot(wren.x - this.x, wren.y - this.y) < distance
  }

  /** One update towards (x, y): false when something is in the way. */
  go(x: number, y: number, speed = this.speed): boolean {
    const d = Math.hypot(x - this.x, y - this.y)
    if (d < speed) return true
    return this.move(((x - this.x) / d) * speed, ((y - this.y) / d) * speed)
  }

  struck(x: number, y: number): boolean {
    if (time.ticks - this.hurtAt < 16) return false
    this.hurtAt = time.ticks
    this.health--
    const d = Math.hypot(this.x - x, this.y - y) || 1
    this.thrown = { x: ((this.x - x) / d) * 3, y: ((this.y - y) / d) * 3 }
    spawn(Spark, { x: this.x, y: this.y - 9 })
    sound('barrow-hit').play(this)
    if (this.health <= 0) this.die()
    return true
  }

  die() {
    spawn(Puff, { x: this.x, y: this.y - 8 })
    this.spill(0.6)
    this.remove()
  }

  /** Not drawn at all, now and then, just after a blow. */
  get blinks(): boolean {
    const since = time.ticks - this.hurtAt
    return since < 16 && since % 6 < 2
  }
}

/** A bony foe falls to bones. */
export function fallToBones(foe: Actor) {
  spawn(Bones, { x: foe.x, y: foe.y - 10 })
  sound('barrow-bones').play(foe)
}

/** A way to another place: `to` is set with its arrow on the World page. */
