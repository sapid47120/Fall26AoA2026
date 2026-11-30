import { DIRECTIONS, findTargets, isBoardSolved, isWalkable } from './state.js';
import { isDeadlockCell } from './deadlock.js';

/** Canonical key for a (player, boxes) search node, order-independent on boxes. */
export function serialize(player, boxes) {
  const sorted = [...boxes].sort((a, b) => a.y - b.y || a.x - b.x);
  return `${player.x},${player.y}|${sorted.map((b) => `${b.x},${b.y}`).join(';')}`;
}

/**
 * Computes the neighboring search states reachable from `node` by one
 * player move, including box pushes. Shared by the BFS and A* solvers so
 * they can never disagree on what a legal move is.
 *
 * @param {number[][]} grid - Board grid
 * @param {object} node - Current state node
 * @param {object} [options] - Configuration options
 * @param {boolean} [options.pruneDeadlocks=false] - Discard transitions that create deadlocks
 */
export function* neighbors(grid, node, { pruneDeadlocks = false } = {}) {
  for (const [direction, delta] of Object.entries(DIRECTIONS)) {
    const nx = node.player.x + delta.dx;
    const ny = node.player.y + delta.dy;
    if (!isWalkable(grid, nx, ny)) {
      continue;
    }

    const pushedIdx = node.boxes.findIndex((box) => box.x === nx && box.y === ny);
    let boxes = node.boxes;
    if (pushedIdx !== -1) {
      const bx = nx + delta.dx;
      const by = ny + delta.dy;
      if (!isWalkable(grid, bx, by) || node.boxes.some((box) => box.x === bx && box.y === by)) {
        continue;
      }
      if (pruneDeadlocks && isDeadlockCell(grid, bx, by)) {
        continue;
      }
      boxes = node.boxes.map((box, i) => (i === pushedIdx ? { x: bx, y: by } : box));
    }

    yield { direction, player: { x: nx, y: ny }, boxes };
  }
}

/**
 * Breadth-first search over (player, boxes) states. Optimal in move count
 * and simple, but its frontier grows with the full state space — best
 * suited to small boards.
 */
export function bfsSolve(
  grid,
  player,
  boxes,
  { maxStates = 200000, instrument = false, pruneDeadlocks = false } = {},
) {
  const startTime = performance.now();

  const wrapResult = (path, explored, visitedCount, queueSize) => {
    if (!instrument) {
      return path;
    }
    const timeMs = Math.max(0.01, performance.now() - startTime);
    const memoryBytes = visitedCount * 64 + queueSize * 96;
    return {
      path,
      explored,
      timeMs: Number(timeMs.toFixed(3)),
      memoryBytes,
      visitedCount,
      algorithm: pruneDeadlocks ? 'BFS (Pruned)' : 'BFS',
    };
  };

  if (isBoardSolved(grid, boxes)) {
    return wrapResult([], 0, 1, 0);
  }

  const start = { player, boxes };
  const visited = new Set([serialize(player, boxes)]);
  const queue = [{ ...start, path: [] }];

  let explored = 0;
  for (let head = 0; head < queue.length && head < maxStates; head += 1) {
    explored += 1;
    const current = queue[head];
    for (const next of neighbors(grid, current, { pruneDeadlocks })) {
      const key = serialize(next.player, next.boxes);
      if (visited.has(key)) {
        continue;
      }
      visited.add(key);

      const path = [...current.path, next.direction];
      if (isBoardSolved(grid, next.boxes)) {
        return wrapResult(path, explored, visited.size, queue.length - head);
      }
      queue.push({ player: next.player, boxes: next.boxes, path });
    }
  }

  return wrapResult(null, explored, visited.size, queue.length);
}

export function manhattan(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/**
 * Sum, over each box, of the Manhattan distance to its nearest target.
 * Admissible and monotonic (consistent).
 */
export function boxToTargetHeuristic(boxes, targets) {
  let total = 0;
  for (const box of boxes) {
    let best = Infinity;
    for (const target of targets) {
      const d = manhattan(box, target);
      if (d < best) {
        best = d;
      }
    }
    total += best;
  }
  return total;
}

/** Minimal binary min-heap keyed by `priority`, used by the A* frontier. */
export class MinHeap {
  constructor() {
    this.items = [];
  }

  get size() {
    return this.items.length;
  }

  push(priority, value) {
    this.items.push({ priority, value });
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.items[parent].priority <= this.items[i].priority) {
        break;
      }
      [this.items[parent], this.items[i]] = [this.items[i], this.items[parent]];
      i = parent;
    }
  }

  pop() {
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      for (;;) {
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        let smallest = i;
        if (left < this.items.length && this.items[left].priority < this.items[smallest].priority) {
          smallest = left;
        }
        if (right < this.items.length && this.items[right].priority < this.items[smallest].priority) {
          smallest = right;
        }
        if (smallest === i) {
          break;
        }
        [this.items[i], this.items[smallest]] = [this.items[smallest], this.items[i]];
        i = smallest;
      }
    }
    return top.value;
  }
}

/**
 * A* search using the box-to-target Manhattan heuristic.
 */
export function aStarSolve(
  grid,
  player,
  boxes,
  { maxStates = 200000, instrument = false, pruneDeadlocks = false } = {},
) {
  const startTime = performance.now();

  const wrapResult = (path, explored, visitedCount, frontierSize) => {
    if (!instrument) {
      return path;
    }
    const timeMs = Math.max(0.01, performance.now() - startTime);
    const memoryBytes = visitedCount * 64 + frontierSize * 96;
    return {
      path,
      explored,
      timeMs: Number(timeMs.toFixed(3)),
      memoryBytes,
      visitedCount,
      algorithm: pruneDeadlocks ? 'A* (Deadlock-Pruned)' : 'A*',
    };
  };

  if (isBoardSolved(grid, boxes)) {
    return wrapResult([], 0, 1, 0);
  }

  const targets = findTargets(grid);
  const gScore = new Map();
  const startKey = serialize(player, boxes);
  gScore.set(startKey, 0);

  const frontier = new MinHeap();
  frontier.push(boxToTargetHeuristic(boxes, targets), { player, boxes, path: [] });

  let explored = 0;
  while (frontier.size > 0 && explored < maxStates) {
    const current = frontier.pop();
    explored += 1;
    const currentKey = serialize(current.player, current.boxes);
    if (current.path.length > gScore.get(currentKey)) {
      continue;
    }

    for (const next of neighbors(grid, current, { pruneDeadlocks })) {
      const key = serialize(next.player, next.boxes);
      const g = current.path.length + 1;
      if (g >= (gScore.get(key) ?? Infinity)) {
        continue;
      }
      gScore.set(key, g);

      const path = [...current.path, next.direction];
      if (isBoardSolved(grid, next.boxes)) {
        return wrapResult(path, explored, gScore.size, frontier.size);
      }
      const f = g + boxToTargetHeuristic(next.boxes, targets);
      frontier.push(f, { player: next.player, boxes: next.boxes, path });
    }
  }

  return wrapResult(null, explored, gScore.size, frontier.size);
}

/**
 * Greedy Best-First Search (GBFS) using f(n) = h(n).
 * Demonstrates a non-optimal, heuristic-only alternative search paradigm.
 */
export function greedySolve(
  grid,
  player,
  boxes,
  { maxStates = 200000, instrument = false, pruneDeadlocks = false } = {},
) {
  const startTime = performance.now();

  const wrapResult = (path, explored, visitedCount, frontierSize) => {
    if (!instrument) {
      return path;
    }
    const timeMs = Math.max(0.01, performance.now() - startTime);
    const memoryBytes = visitedCount * 64 + frontierSize * 96;
    return {
      path,
      explored,
      timeMs: Number(timeMs.toFixed(3)),
      memoryBytes,
      visitedCount,
      algorithm: pruneDeadlocks ? 'Greedy (Pruned)' : 'Greedy BFS',
    };
  };

  if (isBoardSolved(grid, boxes)) {
    return wrapResult([], 0, 1, 0);
  }

  const targets = findTargets(grid);
  const visited = new Set([serialize(player, boxes)]);
  const frontier = new MinHeap();
  frontier.push(boxToTargetHeuristic(boxes, targets), { player, boxes, path: [] });

  let explored = 0;
  while (frontier.size > 0 && explored < maxStates) {
    const current = frontier.pop();
    explored += 1;

    for (const next of neighbors(grid, current, { pruneDeadlocks })) {
      const key = serialize(next.player, next.boxes);
      if (visited.has(key)) {
        continue;
      }
      visited.add(key);

      const path = [...current.path, next.direction];
      if (isBoardSolved(grid, next.boxes)) {
        return wrapResult(path, explored, visited.size, frontier.size);
      }
      const h = boxToTargetHeuristic(next.boxes, targets);
      frontier.push(h, { player: next.player, boxes: next.boxes, path });
    }
  }

  return wrapResult(null, explored, visited.size, frontier.size);
}
