import { TILE } from './grid.js';

/**
 * Checks whether coordinate (x, y) forms a corner deadlock for a box.
 * A cell is in a corner deadlock if it is not a target and is bounded by two
 * perpendicular walls (e.g. North and West), rendering a box permanently unmovable.
 *
 * @param {number[][]} grid - Tile grid
 * @param {number} x - Column index
 * @param {number} y - Row index
 * @returns {boolean} True if (x, y) is a static corner deadlock
 */
export function isCornerDeadlock(grid, x, y) {
  if (grid[y]?.[x] === TILE.TARGET || grid[y]?.[x] === TILE.WALL) {
    return false;
  }

  const up = grid[y - 1]?.[x] === TILE.WALL;
  const down = grid[y + 1]?.[x] === TILE.WALL;
  const left = grid[y]?.[x - 1] === TILE.WALL;
  const right = grid[y]?.[x + 1] === TILE.WALL;

  return (up || down) && (left || right);
}

/**
 * Checks whether coordinate (x, y) forms a line/wall deadlock.
 * If a box sits against an outer boundary wall that contains zero targets,
 * the box can only slide along that wall and can never be pulled away,
 * guaranteeing unsolvability.
 *
 * @param {number[][]} grid - Tile grid
 * @param {number} x - Column index
 * @param {number} y - Row index
 * @returns {boolean} True if (x, y) is against a target-less outer boundary wall
 */
export function isWallDeadlock(grid, x, y) {
  if (grid[y]?.[x] === TILE.TARGET || grid[y]?.[x] === TILE.WALL) {
    return false;
  }

  const height = grid.length;
  const width = grid[0].length;

  // Top outer wall boundary (y = 1)
  if (y === 1 && grid[0]?.[x] === TILE.WALL) {
    let hasTarget = false;
    for (let cx = 1; cx < width - 1; cx += 1) {
      if (grid[1][cx] === TILE.TARGET) {
        hasTarget = true;
        break;
      }
    }
    if (!hasTarget) return true;
  }

  // Bottom outer wall boundary (y = height - 2)
  if (y === height - 2 && grid[height - 1]?.[x] === TILE.WALL) {
    let hasTarget = false;
    for (let cx = 1; cx < width - 1; cx += 1) {
      if (grid[height - 2][cx] === TILE.TARGET) {
        hasTarget = true;
        break;
      }
    }
    if (!hasTarget) return true;
  }

  // Left outer wall boundary (x = 1)
  if (x === 1 && grid[y]?.[0] === TILE.WALL) {
    let hasTarget = false;
    for (let cy = 1; cy < height - 1; cy += 1) {
      if (grid[cy][1] === TILE.TARGET) {
        hasTarget = true;
        break;
      }
    }
    if (!hasTarget) return true;
  }

  // Right outer wall boundary (x = width - 2)
  if (x === width - 2 && grid[y]?.[width - 1] === TILE.WALL) {
    let hasTarget = false;
    for (let cy = 1; cy < height - 1; cy += 1) {
      if (grid[cy][width - 2] === TILE.TARGET) {
        hasTarget = true;
        break;
      }
    }
    if (!hasTarget) return true;
  }

  return false;
}

/**
 * Returns whether coordinate (x, y) is a static deadlock tile.
 */
export function isDeadlockCell(grid, x, y) {
  return isCornerDeadlock(grid, x, y) || isWallDeadlock(grid, x, y);
}

/**
 * Scans the entire grid and returns all floor cells that are static deadlocks.
 *
 * @param {number[][]} grid - Tile grid
 * @returns {Array<{x: number, y: number}>} Array of deadlock tile coordinates
 */
export function findDeadlockCells(grid) {
  const deadlocks = [];
  for (let y = 0; y < grid.length; y += 1) {
    for (let x = 0; x < grid[y].length; x += 1) {
      if (grid[y][x] !== TILE.WALL && grid[y][x] !== TILE.TARGET) {
        if (isDeadlockCell(grid, x, y)) {
          deadlocks.push({ x, y });
        }
      }
    }
  }
  return deadlocks;
}
