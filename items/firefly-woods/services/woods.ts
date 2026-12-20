// What a play of Firefly woods remembers: the fox's hearts, its fireflies, the last lantern it
// lit, the owl it fights. The HUD (code/woods-hud.ts) shows it.
import { Service, Actor, players, song, type Place } from 'lucarne'

export default class Woods extends Service {
  /** False while the fox sleeps at its camp: the title shows until a button wakes it. */
  awake = false
  hearts = 4
  most = 4
  fireflies = 0
  /** Where the fox comes back when its hearts are gone. */
  camp: { x: number; y: number } | null = null
  /** The owl while it fights: what its bar shows. */
  foe: { health: number; most: number } | null = null
  won = false
  /** How dark the screen is, 0 to 1: through a door, and back to a camp. */
  dark = 0

  create() {
    this.play('woods-night')
  }

  play(name: 'woods-night' | 'woods-walk' | 'woods-owl' | 'woods-dawn') {
    for (const p of players) p.music = song(name)
  }

  /** Remembers this lantern's light. */
  rest(at: Actor | Place) {
    this.camp = { x: at.x, y: at.y }
    this.hearts = this.most
  }
}
