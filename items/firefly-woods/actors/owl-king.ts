// The owl king. It sleeps on the ground of its hollow until the fox is in; then it flies, fans
// out feathers, swoops along the ground, and lands to screech feathers down. Tired after each
// screech, it stands dizzy: the time to strike. It leaves the golden acorn it stole.
import { actorsIn, animation, camera, find, map, number, random, screen, sound, spawn, sprite, time, until, use, wait, type Script, type ScriptHandle } from 'lucarne'
import { Foe } from '../code/woods'
import { Burst } from '../code/woods-bits'
import Woods from '../services/woods'
import GoldenAcorn from './golden-acorn'
import OwlFeather from './owl-feather'
import WoodsFox from './woods-fox'

export default class OwlKing extends Foe.with({ health: number(9) }) {
  woods = use(Woods)
  body = animation(sprite('owl-king-perch'))
  home = { x: this.x, y: this.y }
  most = this.health
  fox: WoodsFox | null = null
  fight: ScriptHandle | null = null;

  *wake(): Script {
    this.start(this.area())
    for (;;) {
      yield until(() => this.map === camera.map)
      this.health = this.most
      this.fox = find(WoodsFox)
      yield wait(50)
      this.fight = this.start(this.live())
      yield until(() => this.map !== camera.map)      // the fox lost: the owl sits down again
      this.fight.stop()
      camera.offset = { x: 0, y: 0 }
      this.place(this.home.x, this.home.y)
      this.body.play(sprite('owl-king-perch'))
      this.woods.foe = null
      this.dizzy = false
    }
  }

  *area(): Script {
    for (;;) {
      this.occupy('hurt', this.body.sprite.box('hurt'))
      yield wait()
    }
  }

  *live(): Script {
    this.woods.play('woods-owl')
    yield* this.screech(0)
    this.woods.foe = { health: this.health, most: this.most }
    for (;;) {
      yield* this.hover()
      yield* this.fan()
      yield* this.swoop()
      if (this.health <= this.most / 2) {
        yield* this.fan()
        yield* this.swoop()
      }
      yield* this.land()
      yield* this.screech(this.health <= this.most / 2 ? 9 : 6)
      yield* this.reel()
    }
  }

  /** Dizzy: the only time it can be struck. Three blows, and it flies off again. */
  dizzy = false;

  *reel(): Script {
    const before = this.health
    this.dizzy = true
    this.body.play(sprite('owl-king-stun'))
    for (let t = 0; t < 150 && this.health > before - 3; t++) yield wait()
    this.dizzy = false
  }

  get soft() {
    return this.dizzy
  }

  get harmless() {
    return this.dizzy || this.health <= 0
  }

  face() {
    if (this.fox) this.body.flipX = this.fox.x < this.x
  }

  /** Flies to (x, y), in so many updates. */
  *glide(x: number, y: number, ticks: number): Script {
    const from = { x: this.x, y: this.y }
    for (let i = 1; i <= ticks; i++) {
      const u = i / ticks
      const k = u * u * (3 - 2 * u)
      this.move(from.x + (x - from.x) * k - this.x, from.y + (y - from.y) * k - this.y)
      yield wait()
    }
  }

  /** Up to the side the fox is not on. */
  *hover(): Script {
    this.body.play(sprite('owl-king-fly'))
    this.face()
    const room = map(this.map!)
    const left = this.fox ? this.fox.x > room.x + room.width / 2 : random() < 0.5
    yield* this.glide(left ? room.x + 76 : room.x + room.width - 76, this.home.y - 66, 60)
    this.face()
    yield wait(16)
  }

  /** Five feathers at the fox. */
  *fan(): Script {
    const fox = this.fox!
    const aim = Math.atan2(fox.y - 12 - (this.y - 40), fox.x - this.x)
    for (let i = -2; i <= 2; i++) {
      const a = aim + i * 0.26
      sound('woods-feather').play(this)
      spawn(OwlFeather, { x: this.x, y: this.y - 40 }).fly(Math.cos(a) * 2.1, Math.sin(a) * 2.1)
      yield wait(5)
    }
    yield wait(34)
  }

  /** Down, along the ground, and up again on the other side. */
  *swoop(): Script {
    this.face()
    const room = map(this.map!)
    const way = this.body.flipX ? -1 : 1
    const from = { x: this.x, y: this.y }
    const to = way > 0 ? room.x + room.width - 70 : room.x + 70
    this.body.play(sprite('owl-king-fly'))
    yield* this.glide(this.x - way * 14, this.y - 12, 26)
    this.body.play(sprite('owl-king-dive'))
    sound('woods-swoop').play(this)
    const start = { x: this.x, y: this.y }
    for (let i = 1; i <= 64; i++) {
      const u = i / 64
      const dip = Math.min(1, Math.sin(Math.PI * u) * 1.35)
      this.move(start.x + (to - start.x) * u - this.x, start.y + (from.y - start.y) * u + (this.home.y - from.y - 2) * dip - this.y)
      yield wait()
    }
    this.body.play(sprite('owl-king-fly'))
    this.face()
    yield wait(24)
  }

  *land(): Script {
    const room = map(this.map!)
    yield* this.glide(room.x + room.width / 2, this.home.y - 70, 46)
    yield* this.glide(room.x + room.width / 2, this.home.y, 18)
    sound('woods-thump').play(this)
    this.body.play(sprite('owl-king-perch'))
    yield* this.shake(10, 3)
  }

  /** Its cry, and as many feathers from above. */
  *screech(feathers: number): Script {
    this.face()
    this.body.play(sprite('owl-king-screech'))
    yield wait(16)
    sound('woods-screech').play(this)
    yield* this.shake(34, 2)
    const room = map(this.map!)
    for (let i = 0; i < feathers; i++) {
      const near = i % 2 === 0 && this.fox ? this.fox.x : room.x + 30 + random() * (room.width - 60)
      spawn(OwlFeather, { x: near, y: room.y + 4 }).fly(0, 1.7)
      yield wait(13)
    }
    this.body.play(sprite('owl-king-perch'))
    yield wait(12)
  }

  *shake(ticks: number, most: number): Script {
    for (let i = ticks; i > 0; i--) {
      camera.offset = { x: Math.round(Math.sin(time.ticks * 2.3) * most * (i / ticks)), y: 0 }
      yield wait()
    }
    camera.offset = { x: 0, y: 0 }
  }

  struck(): boolean {
    if (!this.dizzy || !super.struck()) return false
    if (this.woods.foe) this.woods.foe = { health: this.health, most: this.most }
    return true
  }

  die() {
    this.mind?.stop()
    this.fight?.stop()
    this.dizzy = false
    this.woods.foe = null
    if (this.fox) this.woods.rest(this.fox)
    this.start(this.end())
  }

  *end(): Script {
    for (const f of this.feathers()) f.burst()
    this.body.play(sprite('owl-king-stun'))
    sound('woods-owl-down').play(this)
    yield* this.glide(this.x, this.home.y, 20)
    for (let i = 0; i < 9; i++) {
      spawn(Burst, { x: this.x + (random() - 0.5) * 44, y: this.y - 8 - random() * 50 })
      camera.offset = { x: i % 2 ? 2 : -2, y: 0 }
      yield wait(8)
    }
    camera.offset = { x: 0, y: 0 }
    spawn(GoldenAcorn, { x: this.x, y: this.y - 34 })
    this.remove()
  }

  feathers(): OwlFeather[] {
    const room = map(this.map!)
    return actorsIn({ x: room.x, y: room.y, width: room.width, height: room.height }, OwlFeather)
  }

  draw() {
    const since = time.ticks - this.hurtAt
    if (since < 24 && since % 6 < 2) return
    screen.sprite(this.body.sprite)
  }
}
