// What a play of Barrow quest remembers: the hero's hearts, coins and keys, whether the sword is
// found, the last campfire lit, the king while he fights. The HUD (code/barrow-hud.ts) shows it.
import { Service, Actor, camera, game, players, song, time, wait, type Place, type Script } from 'lucarne'

export default class Barrow extends Service {
  /** False until the first button: the title shows, and Wren sits by the tent. */
  awake = false
  hearts = 4
  most = 4
  coins = 0
  keys = 0
  sword = false
  /** Where Wren comes back when the hearts are gone. */
  camp: { x: number; y: number } | null = null
  /** The king while he fights: what his bar shows. */
  foe: { health: number; most: number } | null = null
  won = false
  /** How dark the screen is, 0 to 1: through a door, and back to a campfire. */
  dark = 0
  shaking = 0

  create() {
    this.play('barrow-dusk')
    this.start(this.shiver())
  }

  play(name: 'barrow-dusk' | 'barrow-meadow' | 'barrow-halls' | 'barrow-king' | 'barrow-dawn') {
    for (const p of players) p.music = song(name)
  }

  /** The song of the place a map is. */
  playFor(map: string | null) {
    if (map === 'barrow-meadow') this.play('barrow-meadow')
    if (map === 'barrow-halls') this.play('barrow-halls')
    if (map === 'barrow-throne') this.play('barrow-dusk')
  }

  rest(at: Actor | Place) {
    this.camp = { x: at.x, y: at.y }
    this.hearts = this.most
  }

  /** A blow lands: the world holds its breath for so many updates. */
  *hold(ticks: number): Script {
    if (game.frozen) return
    game.frozen = true
    yield wait(ticks)
    game.frozen = false
  }

  /** Shakes the picture, the stronger the more pixels. */
  shake(pixels: number) {
    this.shaking = Math.max(this.shaking, pixels)
  }

  *shiver(): Script {
    for (;;) {
      const s = this.shaking
      camera.offset = { x: Math.round(Math.sin(time.ticks * 2.3) * s), y: Math.round(Math.cos(time.ticks * 3.1) * s * 0.6) }
      this.shaking = s > 0.3 ? s * 0.88 : 0
      yield wait()
    }
  }
}
