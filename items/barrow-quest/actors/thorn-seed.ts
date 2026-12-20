// What the spitter spits: straight on, until something stops it.
import { Actor, animation, screen, sound, spawn, sprite, wait, type Script } from 'lucarne'
import { Puff } from '../code/barrow-bits'

export default class ThornSeed extends Actor.with({ box: sprite('thorn-seed').box('flyer') }) {
  look = animation(sprite('thorn-seed'))

  fly(dx: number, dy: number) {
    this.start(this.on(dx, dy))
  }

  *on(dx: number, dy: number): Script {
    for (let t = 0; t < 150; t++) {
      this.occupy('harm', { ...this.look.sprite.box('harm')!, y: -12 })
      if (!this.move(dx, dy)) break
      yield wait()
    }
    this.burst()
  }

  burst() {
    spawn(Puff, { x: this.x, y: this.y - 6 })
    this.remove()
  }

  draw() {
    screen.sprite(this.look.sprite.at(0, -8))
  }
}
