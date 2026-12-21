// A crate: in the way, and in the light's way.
import { Actor, oneOf, screen, sprite } from 'lucarne'
import { drawLit } from '../code/light-kit'

const LOOKS = ['plain', 'fish'] as const

export default class HarborCrate extends Actor.with({ box: sprite('harbor-crate').box('solid'), looks: oneOf(...LOOKS) }) {
  draw() {
    screen.set({ solid: true })
    drawLit(sprite('harbor-crate', LOOKS.indexOf(this.looks)))
  }
}
