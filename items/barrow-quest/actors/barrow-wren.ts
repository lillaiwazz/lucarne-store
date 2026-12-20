// Wren. The arrows to walk, south or west to swing the sword once it is found, east to roll
// under what comes. Chests open, and ways are taken, by walking up to them.
import { Actor, animation, camera, game, input, press, screen, sound, spawn, sprite, time, until, use, wait, type Script } from 'lucarne'
import { BarrowFoe, Breakable, wayTo, type Way } from '../code/barrow'
import { Glint, Puff } from '../code/barrow-bits'
import { Prize } from '../code/barrow-prize'
import Barrow from '../services/barrow'
import BarrowCampfire from './barrow-campfire'
import BarrowChest from './barrow-chest'
import BarrowCrown from './barrow-crown'
import BarrowDoor from './barrow-door'
import BarrowPassage from './barrow-passage'
import BarrowShard from './barrow-shard'
import ThornSeed from './thorn-seed'

const WALK = 1.35
const ROLL = 2.7
/** Updates during which nothing hurts again. */
const SAFE = 70

export default class BarrowWren extends Actor.with({ box: sprite('wren-idle-down').box('walker') }) {
  barrow = use(Barrow)
  body = animation(sprite('wren-idle-down'))
  way: Way = 'down'
  hurtAt = -200
  thrown = { x: 0, y: 0 }
  rolling = false
  busy = false
  /** What this swing already hit: once each. */
  hit: Actor[] = []
  /** What is held up, just found. */
  prize: 'sword' | 'key' | 'heart' | 'crown' | null = null

  create() {
    camera.follow(this, () => ({ x: this.x, y: this.y - 10 }))
    this.barrow.camp ??= { x: this.x, y: this.y }
    this.start(this.day())
  }

  *day(): Script {
    if (!this.barrow.awake) {
      yield wait(12)
      yield until(() => input.pressed('south') || input.pressed('west') || input.pressed('east') || input.pressed('start') || input.x !== 0 || input.y !== 0)
      sound('barrow-found').play()
      this.barrow.awake = true
      this.barrow.playFor(this.map)
      yield wait()
    }
    this.start(this.meet())
    for (;;) {
      if (this.barrow.sword && (input.pressed('south') || input.pressed('west'))) yield* this.swing()
      else if (input.pressed('east')) yield* this.roll()
      else {
        this.walk()
        yield wait()
      }
    }
  }

  /** Looks where the arrows point: the way it already looks, when they point two ways. */
  face(x: number, y: number) {
    if (!x && !y) return
    if (x && y) {
      const kept = this.way === 'side' ? this.body.flipX === x < 0 : this.way === (y > 0 ? 'down' : 'up')
      if (!kept) this.way = 'side'
    } else this.way = wayTo(x, y)
    this.body.flipX = this.way === 'side' && x < 0
  }

  /** The way it looks, as a step. */
  get ahead() {
    if (this.way === 'side') return { x: this.body.flipX ? -1 : 1, y: 0 }
    return { x: 0, y: this.way === 'down' ? 1 : -1 }
  }

  walk() {
    const { x, y } = input
    const hurt = time.ticks - this.hurtAt < 16
    if (!hurt && (x || y)) {
      this.face(x, y)
      const k = x && y ? WALK * 0.7071 : WALK
      this.move(x * k, y * k)
      this.body.play(sprite(`wren-walk-${this.way}` as const))
    } else this.body.play(sprite(`wren-idle-${this.way}` as const))
  }

  *swing(): Script {
    this.face(input.x, input.y)
    this.hit = []
    sound('barrow-slash').play(this)
    const step = this.ahead
    const swing = this.start(this.lunge(step.x, step.y))
    this.body.play(sprite(`wren-idle-${this.way}` as const))
    this.body.play(sprite(`wren-slash-${this.way}` as const))
    yield this.body.shows(4)
    yield wait(4)
    swing.stop()
  }

  *lunge(x: number, y: number): Script {
    for (let i = 0; i < 9; i++) {
      this.move(x * 0.9, y * 0.9)
      yield wait()
    }
  }

  *roll(): Script {
    this.face(input.x, input.y)
    const two = input.x && input.y
    const x = input.x || input.y ? input.x : this.ahead.x
    const y = input.x || input.y ? input.y : this.ahead.y
    const k = two ? ROLL * 0.7071 : ROLL
    this.rolling = true
    sound('barrow-roll').play(this)
    spawn(Puff, { x: this.x, y: this.y })
    this.body.play(sprite(`wren-roll-${this.way}` as const))
    for (let i = 0; i < 18; i++) {
      this.move(x * k, y * k)
      yield wait()
    }
    this.rolling = false
    this.body.play(sprite(`wren-idle-${this.way}` as const))
    for (let i = 0; i < 5; i++) yield wait()
  }

  /** At every update: what it hits, what it takes, what hits it. */
  *meet(): Script {
    for (;;) {
      const barrow = this.barrow
      const now = this.body.sprite
      this.occupy('hurt', now.box('hurt'))
      this.occupy('pickup', now.box('hurt'))
      this.occupy('strike', now.box('strike'))
      if (Math.abs(this.thrown.x) + Math.abs(this.thrown.y) > 0.3) {
        this.move(this.thrown.x, this.thrown.y)
        this.thrown = { x: this.thrown.x * 0.82, y: this.thrown.y * 0.82 }
      }
      for (const b of this.touching(Breakable, 'strike', 'hurt')) {
        if (this.hit.includes(b) || b.removed) continue
        this.hit.push(b)
        if (b.struck(this.x, this.y) && b instanceof BarrowFoe) barrow.start(barrow.hold(3))
      }
      for (const s of this.touching(ThornSeed, 'strike', 'harm')) s.burst()
      if (!this.busy) {
        for (const p of this.touching(Prize, 'pickup', 'pickup')) p.take()
        for (const f of this.touching(BarrowCampfire, 'pickup', 'pickup')) f.light()
        for (const c of this.touching(BarrowCrown, 'pickup', 'pickup')) this.start(this.win(c))
        for (const d of this.touching(BarrowDoor, 'pickup', 'pickup')) {
          if (this.way === 'up' && input.y < 0) d.unlock()
        }
        for (const c of this.touching(BarrowChest, 'pickup', 'pickup')) {
          if (!c.open && this.way === 'up' && input.y < 0) this.start(this.find(c))
        }
        for (const p of this.touching(BarrowPassage, 'pickup', 'pickup')) if (p.to) this.start(this.enter(p.to))
      }
      if (!this.rolling && !this.busy && time.ticks - this.hurtAt > SAFE) this.ache()
      yield wait()
    }
  }

  ache() {
    for (const f of this.touching(BarrowFoe, 'hurt', 'hurt')) if (!f.harmless) return this.pushed(f.x, f.y)
    for (const f of this.touching(BarrowFoe, 'hurt', 'harm')) return this.pushed(f.x, f.y)
    for (const s of this.touching(BarrowShard, 'hurt', 'harm')) return this.pushed(s.x, s.y)
    for (const s of this.touching(ThornSeed, 'hurt', 'harm')) {
      s.burst()
      return this.pushed(s.x, s.y)
    }
  }

  /** Hit by something at (x, y): thrown back, a heart less. */
  pushed(x: number, y: number) {
    const d = Math.hypot(this.x - x, this.y - y) || 1
    this.thrown = { x: ((this.x - x) / d) * 3.4, y: ((this.y - y) / d) * 3.4 }
    this.hurtAt = time.ticks
    this.barrow.hearts--
    this.barrow.shake(3)
    sound('barrow-hurt').play(this)
    if (this.barrow.hearts <= 0) this.barrow.start(this.lost())
  }

  /** Run by the service, which the freeze leaves awake. */
  *dim(way: 1 | -1): Script {
    const barrow = this.barrow
    for (let i = 1; i <= 17; i++) {
      barrow.dark = way > 0 ? i / 17 : 1 - i / 17
      yield wait()
    }
  }

  *lost(): Script {
    const barrow = this.barrow
    this.busy = true
    game.frozen = true
    sound('barrow-lost').play(this)
    this.fallen = 1
    for (let i = 0; i < 4; i++) {
      this.fallen = i + 1
      yield wait(9)
    }
    yield wait(30)
    yield* this.dim(1)
    barrow.hearts = barrow.most
    this.fallen = 0
    this.arrive(barrow.camp!.x, barrow.camp!.y)
    barrow.foe = null
    yield* this.dim(-1)
  }

  /** The frames of its fall, while the world is frozen: 0 for none. */
  fallen = 0

  arrive(x: number, y: number) {
    this.place(x, y)
    this.thrown = { x: 0, y: 0 }
    this.hurtAt = time.ticks - SAFE
    this.busy = false
    this.barrow.playFor(this.map)
    game.frozen = false
  }

  *enter(to: { x: number; y: number }): Script {
    this.busy = true
    this.barrow.start(this.through(to))
  }

  *through(to: { x: number; y: number }): Script {
    game.frozen = true
    sound('barrow-steps').play()
    yield* this.dim(1)
    this.arrive(to.x, to.y)
    this.body.play(sprite(`wren-idle-${this.way}` as const))
    yield* this.dim(-1)
  }

  /** A chest: what was in it is held up, while everything waits. */
  *find(chest: BarrowChest): Script {
    this.busy = true
    const barrow = this.barrow
    barrow.start(this.show(chest))
  }

  *show(chest: BarrowChest): Script {
    const barrow = this.barrow
    game.frozen = true
    chest.lid = 1
    sound('barrow-chest').play(chest)
    for (; chest.lid < 3; chest.lid++) yield wait(6)
    chest.open = true
    yield wait(14)
    if (chest.holds === 'coins') {
      barrow.coins += 10
      sound('barrow-coin').play()
    } else {
      this.prize = chest.holds
      sound('barrow-found').play()
      if (chest.holds === 'sword') barrow.sword = true
      if (chest.holds === 'key') barrow.keys++
      if (chest.holds === 'heart') barrow.hearts = ++barrow.most
      spawn(Glint, { x: this.x, y: this.y - 38 })
      yield wait(80)
      this.prize = null
    }
    this.busy = false
    game.frozen = false
  }

  *win(crown: BarrowCrown): Script {
    this.busy = true
    const barrow = this.barrow
    crown.remove()
    this.prize = 'crown'
    barrow.won = true
    barrow.play('barrow-dawn')
    sound('barrow-found').play()
    barrow.start(this.end())
  }

  *end(): Script {
    game.frozen = true
    yield wait(100)
    yield press('south')
    game.restart()
  }

  draw() {
    if (this.fallen) {
      screen.sprite(sprite('wren-fall', this.fallen - 1))
      return
    }
    if (this.prize) {
      screen.sprite(sprite('wren-lift'))
      screen.sprite(sprite(`barrow-${this.prize}` as const).at(0, -31))
      return
    }
    const since = time.ticks - this.hurtAt
    if (!game.frozen && since > 16 && since < SAFE && since % 8 < 3) return
    if (since < 16) screen.sprite(sprite('wren-hurt', ['down', 'side', 'up'].indexOf(this.way)).at(0, 0, this.body.flipX))
    else screen.sprite(this.body.sprite)
  }
}
