// A pillar: in the way, and in the light's way: it casts a shadow from every light.
import { Actor, screen, sprite } from 'lucarne'

export default class CryptPillar extends Actor.with({ box: sprite('crypt-pillar').box('solid') }) {
  draw() {
    screen.set({ solid: true })
    screen.sprite(sprite('crypt-pillar'))
  }
}
