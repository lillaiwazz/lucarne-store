// An urn, a small shadow of its own.
import { Actor, screen, sprite } from 'lucarne'

export default class CryptUrn extends Actor.with({ box: sprite('crypt-urn').box('solid') }) {
  draw() {
    screen.set({ solid: true })
    screen.sprite(sprite('crypt-urn'))
  }
}
