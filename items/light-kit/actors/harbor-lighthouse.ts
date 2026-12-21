// The lighthouse: its beam turns over the harbor, a long narrow spotlight, and every crate,
// barrel and post it passes casts a shadow that sweeps around them.
import { Actor, animation, screen, sprite, time } from 'lucarne'
import { drawLit } from '../code/light-kit'

/** Degrees the beam turns each update. */
const TURN = 0.75

export default class HarborLighthouse extends Actor.with({ box: sprite('harbor-lighthouse').box('solid') }) {
  lamp = animation(sprite('harbor-lighthouse'))

  draw() {
    screen.set({ light: '#fff0c8', reach: 340, rise: 68, aim: (time.ticks * TURN) % 360, spread: 26, solid: true })
    drawLit(this.lamp.sprite)
  }
}
