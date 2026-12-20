// The barrow king: a heap of stones, until Wren is in the room. He walks at Wren and pounds the
// ground, and crystal bursts out around him; then he curls up and rolls, from wall to wall.
// Nothing cuts him, until his rolling leaves him dazed: then the heart of him shows. Three blows,
// and he is up again. He leaves the crown he was buried with.
import { animation, camera, find, map, number, random, screen, sound, spawn, sprite, time, until, use, wait, type Script, type ScriptHandle } from 'lucarne'
import { BarrowFoe } from '../code/barrow'
import { Puff, Rubble, Spark } from '../code/barrow-bits'
import Barrow from '../services/barrow'
import BarrowBat from './barrow-bat'
import BarrowCrown from './barrow-crown'
import BarrowShard from './barrow-shard'
import BarrowWren from './barrow-wren'

export default class BarrowKing extends BarrowFoe.with({ box: sprite('barrow-king-idle').box('walker'), health: number(12), speed: number(0.6) }) {
  barrow = use(Barrow)
  look = animation(sprite('barrow-king-wake'), { speed: 0 })  // asleep: the first frame of his waking
  home = { x: this.x, y: this.y }
  most = this.health
  dazed = false
  /** Getting up: it hurts nobody yet. */
  rising = false
  called = false
  fight: ScriptHandle | null = null

  body() {
    return this.look.sprite
  }

  get harmless() {
    return this.dazed || this.rising || this.health <= 0 || !this.barrow.foe
  }

  get wren(): BarrowWren {
    return find(BarrowWren)!
  }

  *wake(): Script {
    for (;;) {
      yield until(() => this.map === camera.map && this.near(78))
      this.fight = this.start(this.live())
      yield until(() => this.map !== camera.map)        // Wren lost: he lies down again
      this.fight.stop()
      this.health = this.most
      this.dazed = this.rising = this.called = false
      this.place(this.home.x, this.home.y)
      this.look.play(sprite('barrow-king-idle'))
      this.look.play(sprite('barrow-king-wake'), { speed: 0 })
      this.barrow.foe = null
    }
  }

  *live(): Script {
    const barrow = this.barrow
    barrow.play('barrow-king')
    this.look.speed = 1
    for (let i = 0; i < 4; i++) {
      barrow.shake(2 + i)
      sound('barrow-rumble').play(this)
      yield wait(13)
    }
    sound('barrow-roar').play(this)
    barrow.foe = { health: this.health, most: this.most }
    yield this.look.play(sprite('barrow-king-wake'))
    for (;;) {
      const angry = this.health <= this.most / 2
      if (angry && !this.called) {
        this.called = true
        for (const side of [-1, 1]) {
          spawn(BarrowBat, { x: this.x + side * 50, y: this.y - 20 })
          spawn(Puff, { x: this.x + side * 50, y: this.y - 34 })
        }
      }
      yield* this.stalk(70)
      yield* this.pound(0)
      if (angry) yield* this.pound(Math.PI / 8)
      yield* this.stalk(40)
      yield* this.roll(angry ? 3 : 2, angry ? 3 : 2.6)
      yield* this.daze()
    }
  }

  *stalk(ticks: number): Script {
    this.look.play(sprite('barrow-king-walk'))
    for (let t = 0; t < ticks; t++) {
      if (!this.near(34)) this.go(this.wren.x, this.wren.y, this.speed)
      if (t % 26 === 13) {
        sound('barrow-rumble').play(this)
        this.barrow.shake(1)
      }
      yield wait()
    }
  }

  /** Both fists on the ground: spikes run out from him, eight ways. */
  *pound(turned: number): Script {
    this.look.play(sprite('barrow-king-idle'))
    this.look.play(sprite('barrow-king-slam'))
    yield this.look.shows(5)
    this.barrow.shake(6)
    sound('barrow-slam').play(this)
    spawn(Rubble, { x: this.x, y: this.y })
    const room = map(this.map!)
    for (let ring = 0; ring < 5; ring++) {
      for (let k = 0; k < 8; k++) {
        const a = turned + (k * Math.PI) / 4
        const x = this.x + Math.cos(a) * (40 + ring * 27)
        const y = this.y - 6 + Math.sin(a) * (32 + ring * 24)
        if (x > room.x + 20 && x < room.x + room.width - 20 && y > room.y + 38 && y < room.y + room.height - 18) spawn(BarrowShard, { x, y })
      }
      yield wait(6)
    }
    yield this.look.play(sprite('barrow-king-slam'))
    this.look.play(sprite('barrow-king-idle'))
    yield wait(16)
  }

  /** Curled up: he shakes, then comes, and comes again from the wall that stopped him. */
  *roll(times: number, speed: number): Script {
    this.look.play(sprite('barrow-king-roll'))
    for (let i = 0; i < times; i++) {
      this.look.speed = 0.6
      for (let t = 0; t < (i ? 18 : 34); t++) {
        if (t % 10 === 0) sound('barrow-rumble').play(this)
        this.look.x = Math.round(Math.sin(time.ticks * 2))
        yield wait()
      }
      this.look.x = 0
      this.look.speed = 1.5
      const d = Math.hypot(this.wren.x - this.x, this.wren.y - this.y) || 1
      const dx = ((this.wren.x - this.x) / d) * speed
      const dy = ((this.wren.y - this.y) / d) * speed
      for (let t = 0; t < 150; t++) {
        const from = { x: this.x, y: this.y }
        this.move(dx, dy)
        if (t % 8 === 0) spawn(Puff, { x: this.x - dx * 4, y: this.y })
        if (Math.hypot(this.x - from.x, this.y - from.y) < speed * 0.5) break
        yield wait()
      }
      this.barrow.shake(6)
      sound('barrow-slam').play(this)
      spawn(Rubble, { x: this.x + dx * 8, y: this.y - 14 + dy * 5 })
    }
    this.look.speed = 1
  }

  *daze(): Script {
    const before = this.health
    this.dazed = true
    this.look.play(sprite('barrow-king-stun'))
    sound('barrow-unlock').play(this)
    for (let t = 0; t < 190 && this.health > before - 3; t++) yield wait()
    this.dazed = false
    this.rising = true
    sound('barrow-roar').play(this)
    yield this.look.play(sprite('barrow-king-wake'))
    this.look.play(sprite('barrow-king-idle'))
    yield wait(25)
    this.rising = false
  }

  struck(x: number, y: number): boolean {
    if (!this.dazed) {
      if (this.barrow.foe) {
        sound('barrow-clink').play(this)
        spawn(Spark, { x: (this.x + x) / 2, y: (this.y + y) / 2 - 12 })
      }
      return false
    }
    const hit = super.struck(x, y)
    this.thrown = { x: 0, y: 0 }
    if (this.barrow.foe) this.barrow.foe = { health: Math.max(0, this.health), most: this.most }
    return hit
  }

  die() {
    this.fight?.stop()
    this.dazed = false
    this.barrow.foe = null
    this.barrow.rest(this.wren)
    this.look.speed = 1
    this.start(this.end())
  }

  *end(): Script {
    sound('barrow-roar').play(this)
    this.look.play(sprite('barrow-king-stun'))
    for (let i = 0; i < 12; i++) {
      spawn(i % 3 ? Puff : Rubble, { x: this.x + (random() - 0.5) * 60, y: this.y - 6 - random() * 56 })
      this.barrow.shake(4)
      if (i % 3 === 0) sound('barrow-rumble').play(this)
      yield wait(8)
    }
    sound('barrow-slam').play(this)
    spawn(Rubble, { x: this.x - 16, y: this.y - 10 })
    spawn(Rubble, { x: this.x + 16, y: this.y - 24 })
    spawn(BarrowCrown, { x: this.x, y: this.y })
    this.remove()
  }

  draw() {
    if (this.dazed || this.health <= 0 ? !this.blinks : true) screen.sprite(this.look.sprite)
  }
}
