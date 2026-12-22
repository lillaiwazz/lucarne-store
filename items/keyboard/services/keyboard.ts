import { Service, font, game, players, screen, sprite, time, wait, type Player, type Script } from 'lucarne'

// An on-screen keyboard: a player writes a name or a code with a pad, the arrow keys, a finger or
// the mouse.
//
// 1. Draw it last in services/game.ts, over the rest:
//
//      ui() { …; use(Keyboard).render() }
//
// 2. Ask from any script:
//
//      const name = yield* use(Keyboard).ask({ title: 'Your name?' })
//      if (name !== null) saves.write('name', name)          // null: they went back
//
// The arrows choose a key, south presses it, east erases (goes back when nothing is written),
// north or select is shift, west is a space, start is OK. It writes with the game's font: a game
// needs one in fonts/. Its look is sprites/keyboard-key (a key, the chosen one, shift when it is
// on) and sprites/keyboard-panel, and the colors below.

const TEXT = '#f4f4f4'
const TEXT_LIT = '#1a1c2c'
const TITLE = '#94b0c2'

/** The keys: digits, then letters. Shift turns the digits into SIGNS. */
const DIGITS = '1234567890'
const SIGNS = `!?.,-'&+:/`
const LETTERS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']

/** Updates an arrow or the eraser is held before it repeats, then between two repeats. */
const HOLD = 20
const REPEAT = 5

export interface Question {
  /** Written above the text. */
  title?: string
  /** What is written already. */
  value?: string
  /** The most characters it takes (12). */
  most?: number
  /** More letters, for a language: 'ÅÄÖ', 'ÆØÅ', 'ÄÖÜß'. */
  letters?: string
  /** Capitals and digits only, without shift or space: for a code. */
  capitals?: boolean
}

type Kind = 'write' | 'shift' | 'space' | 'erase' | 'ok'
interface Key { kind: Kind; char: string; row: number; x: number; y: number; width: number; height: number }
interface Writing {
  title: string
  text: string
  most: number
  capitals: boolean
  shift: boolean
  keys: Key[]
  pick: Key
  answer: string | null
}

export default class Keyboard extends Service {
  /** What each player writes now. */
  writing = new Map<Player, Writing>()
  private wasFrozen = false;                      // the ; keeps `false * ask()` from being read

  /** Shows the keyboard to a player (player 1) and gives what they wrote, or null when they went back. */
  *ask(question: Question = {}, player: Player = players[0]): Script<string | null> {
    if (this.writing.has(player)) throw new Error('The keyboard is open for this player already.')
    const { title = '', value = '', most = 12, letters = '', capitals = false } = question
    const keys = layout(letters, capitals)
    const w: Writing = { title, text: value.slice(0, most), most, capitals, shift: true, keys, pick: keys.find((k) => k.row === 1)!, answer: null }
    w.shift = capitals || !w.text
    // The keyboard's own script: the actor who asks freezes with the others.
    yield this.start(this.write(w, player))
    return w.answer
  }

  /** Call it last in the game service's ui(). */
  render() {
    const w = this.writing.get(screen.viewer)
    if (!w) return
    const top = w.keys[0].y - headHeight()
    const left = Math.min(...w.keys.map((k) => k.x))
    const right = Math.max(...w.keys.map((k) => k.x + k.width))
    screen.panel(sprite('keyboard-panel'), left - 4, top - 4, right - left + 8, screen.height - top + 2)
    const line = font().lineHeight
    if (w.title) screen.text(w.title, left + 4, top + 3, TITLE)
    // The end of the text is what is seen when it is too long.
    let shown = w.text
    while (shown && font().measure(shown).width > right - left - 16) shown = shown.slice(1)
    screen.text(shown, left + 4, top + 3 + line, TEXT)
    const caret = left + 5 + (shown ? advance(shown) : 0)
    if (w.text.length < w.most && time.ticks % 60 < 36) screen.rect(caret, top + 2 + line, 1, capHeight() + 2, TEXT)
    for (const k of w.keys) this.renderKey(w, k)
  }

  private renderKey(w: Writing, k: Key) {
    const lit = k === w.pick
    const on = k.kind === 'shift' && w.shift
    screen.panel(sprite('keyboard-key', lit ? 1 : on ? 2 : 0), k.x, k.y, k.width - 1, k.height - 1)
    const color = lit ? TEXT_LIT : TEXT
    const label = labelOf(w, k)
    const x = k.x + Math.floor((k.width - 1) / 2)
    const y = k.y + Math.floor((k.height - 1) / 2)
    if (label) {
      const size = font().measure(label)
      screen.text(label, x - Math.floor(size.width / 2), y - Math.ceil(size.height / 2), color)
    } else if (k.kind === 'space') {
      screen.rect(x - 8, y + 2, 16, 1, color)
      screen.rect(x - 8, y, 1, 2, color)
      screen.rect(x + 7, y, 1, 2, color)
    } else if (k.kind === 'shift') {
      // An arrow up, then an arrow to the left: drawn, so that any font will do.
      for (let i = 0; i < 4; i++) screen.rect(x - i, y - 4 + i, i * 2 + 1, 1, color)
      screen.rect(x - 1, y, 3, 3, color)
    } else {
      for (let i = 0; i < 4; i++) screen.rect(x - 4 + i, y - i, 1, i * 2 + 1, color)
      screen.rect(x, y - 1, 4, 3, color)
    }
  }

  private *write(w: Writing, player: Player): Script {
    if (this.writing.size === 0) this.wasFrozen = game.frozen
    this.writing.set(player, w)
    game.frozen = true
    try {
      const { input } = player
      let moving = 0
      let erasing = 0
      const seen = new Map<number, { x: number; y: number }>()
      for (;;) {
        // The press that opened the keyboard is not for it.
        yield wait()
        if (!players.includes(player)) return

        const dx = input.x
        const dy = input.y
        moving = dx || dy ? moving + 1 : 0
        if (repeats(moving)) w.pick = beside(w.keys, w.pick, dx, dy)

        let pressed: Key | null = input.pressed('south') ? w.pick : null
        let rubbing = input.down('east') || (input.down('south') && w.pick.kind === 'erase')
        let rubbed = input.pressed('east')
        for (const p of input.pointers) {
          const key = w.keys.find((k) => p.x >= k.x && p.x < k.x + k.width && p.y >= k.y && p.y < k.y + k.height)
          const before = seen.get(p.id)
          seen.set(p.id, { x: p.x, y: p.y })
          if (!key) continue
          if (p.pressed) pressed = key
          if (p.pressed || (before && (before.x !== p.x || before.y !== p.y))) w.pick = key
          if (p.down && key.kind === 'erase') rubbing = true
        }
        if (pressed?.kind === 'erase') rubbed = true

        // Held, it erases on; what is held since before the keyboard opened does nothing.
        erasing = rubbed ? 1 : rubbing && erasing ? erasing + 1 : 0
        if (rubbed && !w.text) return
        if (repeats(erasing)) {
          w.text = w.text.slice(0, -1)
          if (!w.text) w.shift = true
        }

        if (!w.capitals && (input.pressed('north') || input.pressed('select') || pressed?.kind === 'shift')) w.shift = !w.shift
        if (!w.capitals && (input.pressed('west') || pressed?.kind === 'space')) this.add(w, ' ')
        if (pressed?.kind === 'write') this.add(w, labelOf(w, pressed))
        if ((input.pressed('start') || pressed?.kind === 'ok') && w.text.trim()) {
          w.answer = w.text.trim()
          return
        }
      }
    } finally {
      this.writing.delete(player)
      if (this.writing.size === 0) game.frozen = this.wasFrozen
    }
  }

  private add(w: Writing, char: string) {
    // No space first, nor two in a row.
    if (w.text.length >= w.most || (char === ' ' && (!w.text || w.text.endsWith(' ')))) return
    w.text += char
    // A name: a capital, then small letters, a capital again after a space.
    if (!w.capitals) w.shift = char === ' '
  }
}

const repeats = (held: number) => held === 1 || (held > HOLD && (held - HOLD) % REPEAT === 0)

/** What a key writes now, and shows. */
function labelOf(w: Writing, k: Key): string {
  if (k.kind === 'ok') return 'OK'
  if (k.kind !== 'write') return ''
  const digit = DIGITS.indexOf(k.char)
  if (digit >= 0) return w.shift && !w.capitals ? SIGNS[digit] : k.char
  return w.shift ? k.char : k.char.toLowerCase()
}

const capHeight = () => font().measure('H').height
/** Where the next character starts after a text: its spaces at the end count. */
const advance = (text: string) => font().measure(`${text}.`).width - font().measure('.').width
/** The title and the text, over the keys. */
const headHeight = () => font().lineHeight * 2 + 4

/** Places the keys, at the bottom of the screen, as large as fits: a finger needs about 20 pixels. */
function layout(letters: string, capitals: boolean): Key[] {
  const rows = LETTERS.map((r) => [...r])
  // The language's letters go together at the end of the last row, then of the one above.
  for (const c of letters) {
    const char = c.toUpperCase().length === 1 ? c.toUpperCase() : c
    if (!rows.flat().includes(char)) (rows.slice(1).reverse().find((r) => r.length < DIGITS.length) ?? rows[2]).push(char)
  }
  const all = [[...DIGITS], ...rows]
  const columns = Math.max(...all.map((r) => r.length))
  const width = Math.min(28, Math.floor((screen.width - 8) / columns))
  const height = Math.min(24, Math.floor((screen.height - 10 - headHeight()) / (all.length + 1)))
  const left = Math.floor((screen.width - columns * width) / 2)
  const top = screen.height - 4 - (all.length + 1) * height
  const keys: Key[] = []
  all.forEach((chars, row) => {
    const x = left + Math.floor(((columns - chars.length) * width) / 2)
    chars.forEach((char, i) => keys.push({ kind: 'write', char, row, x: x + i * width, y: top + row * height, width, height }))
  })
  // The last row, as wide as the widest: the space takes what the others leave.
  const last: [Kind, number][] = capitals ? [['erase', 2], ['ok', 2]] : [['shift', 2], ['space', 0], ['erase', 2], ['ok', 2]]
  const wide = last.reduce((n, [, units]) => n + units, 0)
  let x = capitals ? left + Math.floor(((columns - wide) * width) / 2) : left
  for (const [kind, units] of last) {
    const w = (units || columns - wide) * width
    keys.push({ kind, char: '', row: all.length, x, y: top + all.length * height, width: w, height })
    x += w
  }
  return keys
}

/** The key next to one, around the end of a row; up and down go to the nearest of the row. */
function beside(keys: Key[], from: Key, dx: number, dy: number): Key {
  const rows = keys[keys.length - 1].row + 1
  if (dx) {
    const row = keys.filter((k) => k.row === from.row)
    return row[(row.indexOf(from) + dx + row.length) % row.length]
  }
  const row = keys.filter((k) => k.row === (from.row + dy + rows) % rows)
  const middle = (k: Key) => k.x + k.width / 2
  return row.reduce((a, b) => (Math.abs(middle(b) - middle(from)) < Math.abs(middle(a) - middle(from)) ? b : a))
}
