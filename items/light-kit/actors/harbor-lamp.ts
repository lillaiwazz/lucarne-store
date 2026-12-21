// A street lamp: a warm light from its lantern, its post casting a thin shadow from the others.
import { Actor, animation, screen, sprite, time } from 'lucarne'
import { drawLit } from '../code/light-kit'

export default class HarborLamp extends Actor.with({ box: sprite('harbor-lamp').box('solid') }) {
  glass = animation(sprite('harbor-lamp'))

  draw() {
    const t = time.ticks + this.x * 3
    screen.set({ light: '#ffc874', reach: 104 + Math.sin(t * 0.13) * 2, rise: 32, solid: true })
    drawLit(this.glass.sprite)
  }
}
