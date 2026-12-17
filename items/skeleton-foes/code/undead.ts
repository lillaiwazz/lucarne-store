// What the three skeletons share: they hunt what can be hurt, strike it, stagger when hit and
// fall into a pile of bones. Each skeleton (actors/skeleton*.ts) says only how it fights.
//
// What the game gives them, as any foe needs:
// - Something to hunt: an actor that occupies a 'hurt' area every update (where it can be hit),
//   that is no skeleton. They go after the nearest one within `sight`.
// - A way to hurt it: its method `hurtBy(from: Actor)`, which a blade, an arrow or a bolt calls
//   once per hit. Without one, the hit does nothing.
// - A way to hurt them: the hero calls `skeleton.hurtBy(this)` on what its blade touches,
//   `for (const s of this.touching(Undead, 'blade', 'hurt')) s.hurtBy(this)`.
//
// They walk as a top-down game walks: toward the target in x and y, sliding along walls.
import { Actor, actorsIn, animation, number, screen, sprite, time, wait, type Animation, type Script, type ScriptHandle } from 'lucarne'

/** The names of a skeleton's four animations. */
export interface Look {
  idle: string
  walk: string
  attack: string
  death: string
}

/** Hurts `target` if it can be: calls its `hurtBy(from)`. Says whether it had one. */
export function hurt(target: Actor, from: Actor): boolean {
  const hurtBy = (target as Actor & { hurtBy?: unknown }).hurtBy
  if (typeof hurtBy !== 'function') return false
  hurtBy.call(target, from)
  return true
}

export abstract class Undead extends Actor.with({ health: number(3), sight: number(112), speed: number(0.5) }) {
  body: Animation = animation(sprite(this.look().idle))
  dead = false
  /** Until this update it blinks, and takes no other hit. */
  hurtUntil = -1
  /** What its swing under way already struck: one hit each. */
  struck: Actor[] = []
  /** What it is doing: fighting, staggering or dying. */
  mind: ScriptHandle | null = null

  /** Its animations. */
  abstract look(): Look
  /** How it fights, while it stands. */
  abstract act(): Script

  create() {
    this.start(this.areas())
    this.mind = this.start(this.act())
  }

  /** Called by whatever hits it: a blade, an arrow. */
  hurtBy(from: Actor, damage = 1) {
    if (this.dead || time.ticks < this.hurtUntil) return
    this.health -= damage
    this.hurtUntil = time.ticks + 30
    this.mind?.stop()
    this.mind = this.start(this.health > 0 ? this.stagger(from) : this.die())
  }

  /** The nearest actor it can hurt within its sight, that is no skeleton: null when none. */
  target(): Actor | null {
    const r = this.sight
    let best: Actor | null = null
    let near = r
    for (const a of actorsIn({ x: this.x - r, y: this.y - r, width: r * 2, height: r * 2 }, Actor, 'hurt')) {
      if (a instanceof Undead) continue
      const d = Math.hypot(a.x - this.x, a.y - this.y)
      if (d <= near) {
        best = a
        near = d
      }
    }
    return best
  }

  /** Takes a step toward (dx, dy) from where it is, at its speed: false when something stopped it. */
  step(dx: number, dy: number): boolean {
    const d = Math.hypot(dx, dy)
    if (d < 0.5) {
      this.rest()
      return true
    }
    if (Math.abs(dx) > 0.5) this.body.flipX = dx < 0
    this.body.play(sprite(this.look().walk))
    const s = Math.min(this.speed, d)
    return this.move((dx / d) * s, (dy / d) * s)
  }

  /** Stands still. */
  rest() {
    this.body.play(sprite(this.look().idle))
  }

  /** Turns toward an actor. */
  face(a: Actor) {
    if (Math.abs(a.x - this.x) > 1) this.body.flipX = a.x < this.x
  }

  /** Plays its attack once, then stands. */
  *attack(): Script {
    yield this.body.play(sprite(this.look().attack))
    this.rest()
  }

  /** Pushed back from the hit, then back to fighting. */
  *stagger(from: Actor): Script {
    this.face(from)
    this.rest()
    const dx = this.x - from.x
    const dy = this.y - from.y
    const d = Math.hypot(dx, dy) || 1
    for (let i = 0; i < 10; i++) {
      const push = 2 * (1 - i / 10)
      this.move((dx / d) * push, (dy / d) * push)
      yield wait()
    }
    yield wait(10)
    yield* this.act()
  }

  /** Falls apart, and stays a pile of bones: no box, nothing to hit. */
  *die(): Script {
    this.dead = true
    this.box = null
    const death = sprite(this.look().death)
    this.body.play(death)
    yield this.body.shows(death.frames - 1, death)
    this.body.speed = 0
  }

  /** Where it can be hurt, and its blade when a frame has one: every update, from its art. */
  *areas(): Script {
    while (!this.dead) {
      const s = this.body.sprite
      this.occupy('hurt', s.box('hurt'))
      const blade = s.box('hit')
      this.occupy('hit', blade)
      if (!blade) this.struck = []
      else {
        for (const a of this.touching(Actor, 'hit', 'hurt')) {
          if (a instanceof Undead || this.struck.includes(a)) continue
          this.struck.push(a)
          hurt(a, this)
        }
      }
      yield wait()
    }
  }

  draw() {
    // It blinks while it takes no hit.
    if (!this.dead && time.ticks < this.hurtUntil && Math.floor(time.ticks / 3) % 2) return
    screen.sprite(this.body.sprite)
  }
}
