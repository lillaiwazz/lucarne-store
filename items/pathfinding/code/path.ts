// A* on the tile grid: the shortest way from one point of the world to another, through the
// cells the game says are open. The engine has no question for "is there a wall here": the game
// knows what blocks its walkers (a tile on a layer, water, a door it keeps shut).
//
//   const open = (cx: number, cy: number) => !tileAt(cx * 16 + 8, cy * 16 + 8, 'walls')
//   const path = findPath(this, hero, open, 16)
//   if (path) yield* followPath(this, path, 1)
//
// Cells are tiles: cell (cx, cy) covers the world from (cx * size, cy * size). The path is the
// middles of the cells to walk through, the start's left out and the goal itself last.
import { wait, type Actor, type Script } from 'lucarne'

type Spot = { x: number; y: number }

/**
 * The way from `from` to `to` (world points) through open cells, moving to the 8 cells around,
 * never cutting a corner between two closed ones; null when there is none, or when looking
 * took more than `most` cells (a far goal behind walls costs no more than that).
 */
export function findPath(from: Spot, to: Spot, open: (cx: number, cy: number) => boolean, size = 16, most = 2000): Spot[] | null {
  const sx = Math.floor(from.x / size)
  const sy = Math.floor(from.y / size)
  const gx = Math.floor(to.x / size)
  const gy = Math.floor(to.y / size)
  if (!open(gx, gy)) return null
  const key = (x: number, y: number) => `${x},${y}`
  const guess = (x: number, y: number) => {
    const dx = Math.abs(x - gx)
    const dy = Math.abs(y - gy)
    return Math.max(dx, dy) + 0.41421356 * Math.min(dx, dy)
  }
  type Node = { x: number; y: number; g: number; f: number; parent: Node | null }
  const start: Node = { x: sx, y: sy, g: 0, f: guess(sx, sy), parent: null }
  const waiting: Node[] = [start]
  const best = new Map<string, number>([[key(sx, sy), 0]])
  const shut = new Set<string>()
  const openAt = new Map<string, boolean>()
  const isOpen = (x: number, y: number) => {
    const k = key(x, y)
    let v = openAt.get(k)
    if (v === undefined) openAt.set(k, (v = open(x, y)))
    return v
  }
  while (waiting.length) {
    // The waiting node with the smallest f: a list is enough for the few hundred cells of a room.
    let at = 0
    for (let i = 1; i < waiting.length; i++) if (waiting[i].f < waiting[at].f) at = i
    const node = waiting.splice(at, 1)[0]
    if (node.x === gx && node.y === gy) {
      const out: Spot[] = [{ x: to.x, y: to.y }]
      for (let n = node.parent; n && n.parent; n = n.parent) out.unshift({ x: n.x * size + size / 2, y: n.y * size + size / 2 })
      return out
    }
    const k = key(node.x, node.y)
    if (shut.has(k)) continue
    shut.add(k)
    if (shut.size > most) return null
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue
      const x = node.x + dx
      const y = node.y + dy
      if (shut.has(key(x, y)) || !isOpen(x, y)) continue
      if (dx && dy && (!isOpen(node.x + dx, node.y) || !isOpen(node.x, node.y + dy))) continue
      const g = node.g + (dx && dy ? 1.41421356 : 1)
      if (g >= (best.get(key(x, y)) ?? Infinity)) continue
      best.set(key(x, y), g)
      waiting.push({ x, y, g, f: g + guess(x, y), parent: node })
    }
  }
  return null
}

/**
 * Walks the actor along a path at `speed` pixels per update, going straight to the furthest
 * point it can reach (`canReach`) so it never zigzags from cell to cell. Returns false when
 * something stopped it on the way (another actor, a wall the path did not know): find a new
 * path then.
 */
export function* followPath(actor: Actor, path: readonly Spot[], speed = 1): Script<boolean> {
  let next = 0
  while (next < path.length) {
    let far = next
    while (far + 1 < path.length && actor.canReach(path[far + 1].x, path[far + 1].y)) far++
    const p = path[far]
    const dx = p.x - actor.x
    const dy = p.y - actor.y
    const d = Math.hypot(dx, dy)
    if (d <= speed) {
      if (!actor.move(dx, dy)) return false
      next = far + 1
    } else if (!actor.move((dx / d) * speed, (dy / d) * speed)) return false
    yield wait()
  }
  return true
}
