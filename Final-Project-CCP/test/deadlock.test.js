import { describe, expect, it } from 'vitest';
import { TILE, createEmptyGrid } from '../src/game/grid.js';
import {
  findDeadlockCells,
  isCornerDeadlock,
  isDeadlockCell,
  isWallDeadlock,
} from '../src/game/deadlock.js';
import { aStarSolve, bfsSolve, greedySolve, neighbors } from '../src/game/solver.js';
import { drawDeadlocks, drawSolutionTrail, drawState } from '../src/game/renderer.js';

function makeBorderedGrid(w = 6, h = 6) {
  const grid = createEmptyGrid(w, h);
  for (let x = 0; x < w; x += 1) {
    grid[0][x] = TILE.WALL;
    grid[h - 1][x] = TILE.WALL;
  }
  for (let y = 0; y < h; y += 1) {
    grid[y][0] = TILE.WALL;
    grid[y][w - 1] = TILE.WALL;
  }
  return grid;
}

describe('deadlock.js', () => {
  it('identifies perimeter corners as corner deadlocks when not targets', () => {
    const grid = makeBorderedGrid(6, 6);
    expect(isCornerDeadlock(grid, 1, 1)).toBe(true);
    expect(isCornerDeadlock(grid, 4, 1)).toBe(true);
    expect(isCornerDeadlock(grid, 1, 4)).toBe(true);
    expect(isCornerDeadlock(grid, 4, 4)).toBe(true);

    expect(isCornerDeadlock(grid, 2, 2)).toBe(false);
  });

  it('exempts target cells and wall cells from corner deadlocks', () => {
    const grid = makeBorderedGrid(6, 6);
    grid[1][1] = TILE.TARGET;
    expect(isCornerDeadlock(grid, 1, 1)).toBe(false);
    expect(isCornerDeadlock(grid, 0, 0)).toBe(false);
  });

  it('detects wall deadlocks on perimeter rows/cols without targets and exempts when targets exist', () => {
    const grid = makeBorderedGrid(6, 6);
    // Top row y=1
    expect(isWallDeadlock(grid, 2, 1)).toBe(true);
    grid[1][3] = TILE.TARGET;
    expect(isWallDeadlock(grid, 2, 1)).toBe(false);

    // Bottom row y=4
    expect(isWallDeadlock(grid, 2, 4)).toBe(true);
    grid[4][3] = TILE.TARGET;
    expect(isWallDeadlock(grid, 2, 4)).toBe(false);

    // Left col x=1
    expect(isWallDeadlock(grid, 1, 2)).toBe(true);
    grid[3][1] = TILE.TARGET;
    expect(isWallDeadlock(grid, 1, 2)).toBe(false);

    // Right col x=4
    expect(isWallDeadlock(grid, 4, 2)).toBe(true);
    grid[3][4] = TILE.TARGET;
    expect(isWallDeadlock(grid, 4, 2)).toBe(false);
  });

  it('exempts interior cells, targets, and walls from wall deadlocks', () => {
    const grid = makeBorderedGrid(6, 6);
    expect(isWallDeadlock(grid, 2, 2)).toBe(false);
    expect(isWallDeadlock(grid, 0, 1)).toBe(false);
  });

  it('findDeadlockCells scans and locates all deadlock cells', () => {
    const grid = makeBorderedGrid(5, 5);
    const deadlocks = findDeadlockCells(grid);
    expect(deadlocks.length).toBeGreaterThan(0);
    expect(deadlocks.some((d) => d.x === 1 && d.y === 1)).toBe(true);
  });

  it('isDeadlockCell combines corner and wall deadlock detection', () => {
    const grid = makeBorderedGrid(6, 6);
    expect(isDeadlockCell(grid, 1, 1)).toBe(true);
    expect(isDeadlockCell(grid, 2, 2)).toBe(false);
  });
});

describe('solver.js enhancements', () => {
  it('instruments BFS with execution time and explored state metrics', () => {
    const grid = makeBorderedGrid(6, 6);
    grid[3][4] = TILE.TARGET;
    const player = { x: 1, y: 3 };
    const boxes = [{ x: 2, y: 3 }];

    const result = bfsSolve(grid, player, boxes, { instrument: true });
    expect(result).toHaveProperty('path');
    expect(result).toHaveProperty('explored');
    expect(result).toHaveProperty('timeMs');
    expect(result).toHaveProperty('memoryBytes');
    expect(result.algorithm).toContain('BFS');
    expect(result.explored).toBeGreaterThan(0);
  });

  it('instruments A* with execution time and deadlock pruning option', () => {
    const grid = makeBorderedGrid(6, 6);
    grid[3][4] = TILE.TARGET;
    const player = { x: 1, y: 3 };
    const boxes = [{ x: 2, y: 3 }];

    const resStd = aStarSolve(grid, player, boxes, { instrument: true, pruneDeadlocks: false });
    const resPruned = aStarSolve(grid, player, boxes, { instrument: true, pruneDeadlocks: true });

    expect(resStd.path).not.toBeNull();
    expect(resPruned.path).not.toBeNull();
    expect(resPruned.path.length).toBe(resStd.path.length);
    expect(resPruned.algorithm).toBe('A* (Deadlock-Pruned)');
  });

  it('prunes deadlock moves in neighbors generator', () => {
    const grid = makeBorderedGrid(6, 6);
    // Player at (3, 1), box at (2, 1). Pushing left moves box to (1, 1), a corner deadlock.
    const node = { player: { x: 3, y: 1 }, boxes: [{ x: 2, y: 1 }] };
    const regular = [...neighbors(grid, node, { pruneDeadlocks: false })];
    const pruned = [...neighbors(grid, node, { pruneDeadlocks: true })];

    expect(regular.some((n) => n.direction === 'left')).toBe(true);
    expect(pruned.some((n) => n.direction === 'left')).toBe(false);

    // Also run instrumented BFS with pruneDeadlocks to cover true branch
    const prunedBfs = bfsSolve(grid, { x: 3, y: 1 }, [{ x: 2, y: 1 }], {
      instrument: true,
      pruneDeadlocks: true,
      maxStates: 5,
    });
    expect(prunedBfs.algorithm).toBe('BFS (Pruned)');
  });

  it('implements greedySolve as a heuristic search alternative', () => {
    const grid = makeBorderedGrid(6, 6);
    grid[3][4] = TILE.TARGET;
    const player = { x: 1, y: 3 };
    const boxes = [{ x: 2, y: 3 }];

    const res = greedySolve(grid, player, boxes, { instrument: true });
    expect(res.path).not.toBeNull();
    expect(res.algorithm).toContain('Greedy');

    const resRaw = greedySolve(grid, player, boxes);
    expect(Array.isArray(resRaw)).toBe(true);
  });

  it('handles already solved boards in instrumented mode', () => {
    const grid = makeBorderedGrid(6, 6);
    grid[2][2] = TILE.TARGET;
    const resBfs = bfsSolve(grid, { x: 1, y: 1 }, [{ x: 2, y: 2 }], { instrument: true });
    const resAstar = aStarSolve(grid, { x: 1, y: 1 }, [{ x: 2, y: 2 }], { instrument: true });
    const resGreedy = greedySolve(grid, { x: 1, y: 1 }, [{ x: 2, y: 2 }], { instrument: true });

    expect(resBfs.path).toEqual([]);
    expect(resAstar.path).toEqual([]);
    expect(resGreedy.path).toEqual([]);
  });

  it('handles maxStates exhaustion in instrumented mode', () => {
    const grid = makeBorderedGrid(6, 6);
    grid[3][4] = TILE.TARGET;
    const player = { x: 1, y: 3 };
    const boxes = [{ x: 2, y: 3 }];

    const resBfs = bfsSolve(grid, player, boxes, { instrument: true, maxStates: 1 });
    const resAstar = aStarSolve(grid, player, boxes, { instrument: true, maxStates: 1 });
    const resGreedy = greedySolve(grid, player, boxes, { instrument: true, maxStates: 1 });
    const resGreedyPruned = greedySolve(grid, player, boxes, { instrument: true, maxStates: 1, pruneDeadlocks: true });

    expect(resBfs.path).toBeNull();
    expect(resAstar.path).toBeNull();
    expect(resGreedy.path).toBeNull();
    expect(resGreedyPruned.algorithm).toBe('Greedy (Pruned)');
  });

  it('handles unsolvable boards in instrumented mode', () => {
    const grid = makeBorderedGrid(4, 4);
    grid[2][2] = TILE.TARGET;
    const res = aStarSolve(grid, { x: 2, y: 1 }, [{ x: 1, y: 1 }], { instrument: true });
    expect(res.path).toBeNull();
  });
});

describe('renderer visual enhancements', () => {
  it('renders deadlocks and solution trail with full canvas context support', () => {
    const grid = makeBorderedGrid(6, 6);
    const calls = [];
    const ctx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      globalAlpha: 1,
      fillRect() { calls.push('fillRect'); },
      strokeRect() { calls.push('strokeRect'); },
      save() { calls.push('save'); },
      restore() { calls.push('restore'); },
      translate() {},
      rotate() {},
      beginPath() { calls.push('beginPath'); },
      arc() {},
      fill() { calls.push('fill'); },
      stroke() { calls.push('stroke'); },
      moveTo() { calls.push('moveTo'); },
      lineTo() { calls.push('lineTo'); },
      setLineDash() { calls.push('setLineDash'); },
    };

    drawDeadlocks(ctx, [{ x: 1, y: 1 }], 40);
    drawSolutionTrail(ctx, [{ x: 1, y: 1 }, { x: 2, y: 1 }], 40);
    expect(calls).toContain('strokeRect');
    expect(calls).toContain('setLineDash');

    drawState(
      ctx,
      { grid, player: { x: 1, y: 1 }, boxes: [{ x: 2, y: 2 }], moves: 0 },
      40,
      {
        deadlockCells: [{ x: 1, y: 1 }],
        solutionTrail: [{ x: 1, y: 1 }, { x: 2, y: 1 }],
      },
    );
  });
});
