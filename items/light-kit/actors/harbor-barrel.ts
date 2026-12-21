// A barrel: in the way, and in the light's way.
import { Actor, oneOf, screen, sprite } from 'lucarne'
import { drawLit } from '../code/light-kit'

const LOOKS = ['oak', 'tarred'] as const

export default class HarborBarrel extends Actor.with({ box: sprite('harbor-barrel').box('solid'), looks: oneOf(...LOOKS) }) {
  draw() {
    screen.set({ solid: true })
    drawLit(sprite('harbor-barrel', LOOKS.indexOf(this.looks)))
  }
}
