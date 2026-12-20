// The sky and the far trees behind a map: place one anywhere on it. Each picture is an actor of
// its own that follows the camera, slower the farther it is: the engine then draws it as
// smoothly as everything else that moves.
import { Actor, camera, number, screen, spawn, sprite, until, wait, type Script } from 'lucarne'

const LAYERS = [
  { name: 'woods-sky', speed: 0.02, under: '#94b0c2' },
  { name: 'woods-far', speed: 0.12, under: '#41a6f6' },
  { name: 'woods-mid', speed: 0.28, under: '#257179' },
  { name: 'woods-near', speed: 0.55, under: '#1a1c2c' },
] as const

export default class WoodsBackdrop extends Actor {
  create() {
    this.start(this.hang())
  }

  *hang(): Script {
    const home = this.map
    for (;;) {
      yield until(() => camera.map === home)
      const hung = LAYERS.map((_, i) => spawn(Far, { x: camera.x, y: camera.y, depth: i }))
      yield until(() => camera.map !== home)
      for (const far of hung) far.remove()
    }
  }
}

class Far extends Actor.with({ depth: number(0), layer: 'woods-sky' }) {
  create() {
    this.start(this.follow())
  }

  *follow(): Script {
    for (;;) {
      // In the world it goes nearly as fast as the camera: on the screen it hardly moves.
      const x = camera.x * (1 - LAYERS[this.depth]!.speed)
      if (Math.abs(camera.y - this.y) > 60 || Math.abs(x - this.x) > 60) this.place(x, camera.y)
      else this.move(x - this.x, camera.y - this.y)
      yield wait()
    }
  }

  draw() {
    const { name, under } = LAYERS[this.depth]!
    const art = sprite(name)
    const first = Math.floor((screen.viewer.camera.x - this.x) / art.width) - (this.depth ? 1 : 0)
    for (let i = first; i <= first + 3; i++) {
      screen.sprite(art.at(i * art.width, 0))
      screen.rect(i * art.width, art.height, art.width, 24, under)
      if (!this.depth) screen.rect(i * art.width, -24, art.width, 24, '#1a1c2c')
    }
  }
}
