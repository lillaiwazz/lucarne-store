// The fox: left and right to run, south to jump (longer for higher), west or east to spin its
// tail. It can jump on what is soft. Left alone, it sits down and sleeps.
import { animation, camera, game, input, map, press, screen, sound, spawn, sprite, time, until, use, wait, type Script } from 'lucarne'
import { Creature, Foe, thornAt } from '../code/woods'
import { Dust } from '../code/woods-bits'
import Woods from '../services/woods'
import WoodsFirefly from './woods-firefly'
import WoodsHeart from './woods-heart'
import CampLantern from './camp-lantern'
import SpringCap from './spring-cap'
import HollowDoor from './hollow-door'
import GoldenAcorn from './golden-acorn'
import OwlFeather from './owl-feather'

const RUN = 1.9
const JUMP = 6

export default class WoodsFox extends Creature.with({ box: sprite('woods-fox-idle').box('jumper') }) {
  woods = use(Woods)
  body = animation(sprite('woods-fox-idle'))
  vx = 0
  /** Since when it has left the ground, wanted to jump, been hurt, done nothing: in updates. */
  aired = 0
  wanted = 99
  hurtAt = -200
  still = 0
  spinning = false
  /** What its spin already hit: once each. */
  hit: Foe[] = []
  look = { x: 0, y: 0 }

  create() {
    this.look = { x: this.x, y: this.y - 46 }
    camera.follow(this, () => this.look)
    this.woods.camp ??= { x: this.x, y: this.y }
    this.start(this.day())
    this.start(this.see())
  }

  *day(): Script {
    if (!this.woods.awake) {
      this.body.play(sprite('woods-fox-rest'))
      yield until(() => input.pressed('south') || input.pressed('west') || input.pressed('east') || input.pressed('start') || input.x !== 0)
      sound('woods-start').play()
      this.woods.awake = true
      this.woods.play('woods-walk')
    }
    yield* this.control()
  }

  *control(): Script {
    for (;;) {
      this.run(input.x)
      this.leap()
      if ((input.pressed('west') || input.pressed('east')) && !this.spinning) this.start(this.spin())
      this.meet()
      this.show()
      if (this.fallen() || this.pricked()) yield* this.hurt(null)
      yield wait()
    }
  }

  run(way: number) {
    const most = way * RUN
    const change = this.grounded ? 0.22 : 0.14
    this.vx += Math.max(-change, Math.min(change, most - this.vx))
    if (Math.abs(this.vx) < 0.05) this.vx = 0
    if (way && !this.spinning) this.body.flipX = way < 0
    if (!this.walk(this.vx)) this.vx = 0
  }

  leap() {
    // A press a little early, or a little after the edge, still jumps.
    this.wanted = input.pressed('south') ? 0 : this.wanted + 1
    if (this.wanted < 7 && this.aired < 7) {
      this.vy = -JUMP
      this.wanted = this.aired = 99
      sound('woods-jump').play(this)
      spawn(Dust, { x: this.x, y: this.y })
    }
    if (this.vy < -2 && !input.down('south') && !this.thrown) this.vy = -2
    const speed = this.vy
    this.fall()
    if (this.grounded) {
      this.thrown = false
      if (this.aired > 6 && speed > 2) {
        sound('woods-land').play(this)
        spawn(Dust, { x: this.x, y: this.y })
      }
      this.aired = 0
    } else this.aired++
  }

  /** Thrown up by a spring: letting go of the button does not cut it. */
  thrown = false
  bounce(speed: number) {
    this.vy = -speed
    this.thrown = true
    this.grounded = false
    this.aired = 99
  }

  *spin(): Script {
    this.spinning = true
    this.hit = []
    sound('woods-strike').play(this)
    yield this.body.play(sprite('woods-fox-strike'))
    this.spinning = false
  }

  /** Everything it touches: what it picks up, what it fights. */
  meet() {
    this.occupy('hurt', this.body.sprite.box('hurt'))
    this.occupy('pickup', this.body.sprite.box('hurt'))
    if (this.spinning) this.occupy('strike', this.body.sprite.box('strike'))
    for (const f of this.touching(WoodsFirefly, 'pickup', 'pickup')) f.collect()
    for (const h of this.touching(WoodsHeart, 'pickup', 'pickup')) h.collect()
    for (const l of this.touching(CampLantern, 'pickup', 'pickup')) l.light()
    for (const a of this.touching(GoldenAcorn, 'pickup', 'pickup')) if (this.grounded) this.start(this.win(a))
    for (const d of this.touching(HollowDoor, 'pickup', 'pickup')) if (this.grounded && d.to) this.start(this.enter(d))
    for (const s of this.touching(SpringCap, 'pickup', 'pickup')) {
      if (this.vy > 0 && !this.grounded) {
        s.push()
        this.bounce(8.2)
      }
    }
    for (const f of this.touching(OwlFeather, 'strike', 'harm')) f.burst()
    for (const f of this.touching(Foe, 'strike', 'hurt')) {
      if (!this.hit.includes(f) && f.struck()) this.hit.push(f)
    }
    if (time.ticks - this.hurtAt < 80) return
    for (const f of this.touching(Foe, 'hurt', 'hurt')) {
      if (f.removed || this.hit.includes(f)) continue
      if (f.soft && this.vy > 0.5 && this.y < f.y - 5) {
        if (f.stomped()) this.bounce(input.down('south') ? 6 : 4.2)
        this.hurtAt = Math.max(this.hurtAt, time.ticks - 72)
        return
      }
      if (f.harmless) continue
      this.start(this.pushed(f.x))
      return
    }
    for (const f of this.touching(OwlFeather, 'hurt', 'harm')) {
      f.burst()
      this.start(this.pushed(f.x))
      return
    }
  }

  /** Hit by something at `x`: thrown back, a heart less. */
  *pushed(x: number): Script {
    this.vx = x > this.x ? -2.6 : 2.6
    this.vy = -2.6
    this.hurtAt = time.ticks
    this.woods.hearts--
    sound('woods-hurt').play(this)
    if (this.woods.hearts <= 0) yield* this.hurt(this)
  }

  fallen(): boolean {
    const here = this.map ? map(this.map) : null
    return !!here && this.y > here.y + here.height - 4
  }

  /** On thorns, or under them. */
  pricked(): boolean {
    for (const dx of [-3, 3]) {
      for (const dy of [-3, -16]) {
        if (thornAt(this.x + dx, this.y + dy)) return true
      }
    }
    return false
  }

  /** The dark closes: back to the last lantern, with a heart less, or all of them again when none was left. */
  *hurt(spent: WoodsFox | null): Script {
    const woods = this.woods
    if (!spent) woods.hearts--
    const gone = woods.hearts <= 0
    sound(gone ? 'woods-lost' : 'woods-hurt').play(this)
    this.body.play(sprite('woods-fox-hurt'))
    game.frozen = true
    this.woods.start(this.back(gone))
    yield until(() => !game.frozen)
    yield wait()
  }

  /** Run by the service, which the freeze leaves awake. */
  *back(gone: boolean): Script {
    const woods = this.woods
    yield wait(20)
    for (woods.dark = 0; woods.dark < 1; woods.dark = Math.min(1, woods.dark + 0.06)) yield wait()
    if (gone) woods.hearts = woods.most
    const camp = woods.camp!
    this.place(camp.x, camp.y)
    this.vx = this.vy = 0
    this.hurtAt = time.ticks
    this.look = { x: this.x, y: this.y - 46 }
    if (gone && woods.foe) {
      woods.foe = null
      woods.play('woods-walk')
    }
    this.body.play(sprite('woods-fox-idle'))
    yield wait(10)
    game.frozen = false
    for (; woods.dark > 0; woods.dark = Math.max(0, woods.dark - 0.06)) yield wait()
  }

  entering = false;

  *enter(door: HollowDoor): Script {
    if (this.entering) return
    this.entering = true
    const to = door.to!
    this.woods.start(this.through(to))
  }

  *through(to: { x: number; y: number }): Script {
    const woods = this.woods
    game.frozen = true
    for (woods.dark = 0; woods.dark < 1; woods.dark = Math.min(1, woods.dark + 0.06)) yield wait()
    this.place(to.x, to.y)
    this.vx = this.vy = 0
    this.look = { x: this.x, y: this.y - 46 }
    this.entering = false
    yield wait(10)
    game.frozen = false
    for (; woods.dark > 0; woods.dark = Math.max(0, woods.dark - 0.06)) yield wait()
  }

  *win(acorn: GoldenAcorn): Script {
    if (this.woods.won) return
    this.woods.won = true
    acorn.take()
    this.woods.play('woods-dawn')
    yield wait(90)
    yield press('south')
    game.restart()
  }

  show() {
    this.still = this.grounded && !input.x && !this.spinning ? this.still + 1 : 0
    if (this.spinning) return
    const hurt = time.ticks - this.hurtAt < 22
    if (hurt) this.body.play(sprite('woods-fox-hurt'))
    else if (this.woods.won) this.body.play(sprite('woods-fox-cheer'))
    else if (!this.grounded && this.aired > 3) this.body.play(sprite(this.vy < 0 ? 'woods-fox-jump' : 'woods-fox-fall'))
    else if (Math.abs(this.vx) > 0.4) this.body.play(sprite('woods-fox-run'))
    else this.body.play(sprite(this.still > 600 ? 'woods-fox-rest' : 'woods-fox-idle'))
  }

  /** The camera looks ahead of it, and follows up and down only as much as it must. */
  *see(): Script {
    for (;;) {
      const ahead = this.x + (this.body.flipX ? -28 : 28) * Math.min(1, Math.abs(this.vx))
      this.look = { x: this.look.x + (ahead - this.look.x) * 0.09, y: this.look.y + (this.y - 46 - this.look.y) * 0.12 }
      yield wait()
    }
  }

  draw() {
    const since = time.ticks - this.hurtAt
    if (since >= 0 && since < 80 && since > 22 && since % 8 < 3) return
    screen.sprite(this.body.sprite)
  }
}
