// An iron bollard: in the way, and in the light's way.
import { Actor, screen, sprite } from 'lucarne'
import { drawLit } from '../code/light-kit'

export default class HarborBollard extends Actor.with({ box: sprite('harbor-bollard').box('solid') }) {
  draw() {
    screen.set({ solid: true })
    drawLit(sprite('harbor-bollard'))
  }
}
