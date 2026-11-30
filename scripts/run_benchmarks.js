import { generateLevel, DIFFICULTY_PRESETS } from '../src/game/generator.js';
import { bfsSolve, aStarSolve, greedySolve } from '../src/game/solver.js';

const benchmarks = [
  { name: 'Easy', preset: DIFFICULTY_PRESETS.easy, seed: 10, label: '6x6, 1 box' },
  { name: 'Medium', preset: DIFFICULTY_PRESETS.medium, seed: 12, label: '7x7, 2 boxes' },
  { name: 'Hard', preset: DIFFICULTY_PRESETS.hard, seed: 7, label: '9x9, 3 boxes' },
];

console.log('='.repeat(78));
console.log('SHOVE ALGORITHM ANALYSIS CCP — REPRODUCIBLE BENCHMARK RUN');
console.log('='.repeat(78));

for (const b of benchmarks) {
  const lvl = generateLevel({ ...b.preset, seed: b.seed });
  const bfs = bfsSolve(lvl.grid, lvl.player, lvl.boxes, { instrument: true });
  const astar = aStarSolve(lvl.grid, lvl.player, lvl.boxes, { instrument: true, pruneDeadlocks: false });
  const pruned = aStarSolve(lvl.grid, lvl.player, lvl.boxes, { instrument: true, pruneDeadlocks: true });
  const greedy = greedySolve(lvl.grid, lvl.player, lvl.boxes, { instrument: true });

  console.log(`\nScenario: ${b.name} (${b.label}, Seed ${b.seed})`);
  console.log('-'.repeat(78));
  console.log(`BFS:          ${bfs.explored.toString().padStart(5)} explored | ${bfs.timeMs.toFixed(2).padStart(6)} ms | ${bfs.path.length.toString().padStart(2)} moves | Optimal: Yes`);
  console.log(`A* (Std):     ${astar.explored.toString().padStart(5)} explored | ${astar.timeMs.toFixed(2).padStart(6)} ms | ${astar.path.length.toString().padStart(2)} moves | Optimal: Yes`);
  console.log(`A* (Pruned):  ${pruned.explored.toString().padStart(5)} explored | ${pruned.timeMs.toFixed(2).padStart(6)} ms | ${pruned.path.length.toString().padStart(2)} moves | Optimal: Yes`);
  console.log(`Greedy (GBFS):${greedy.explored.toString().padStart(5)} explored | ${greedy.timeMs.toFixed(2).padStart(6)} ms | ${greedy.path.length.toString().padStart(2)} moves | Optimal: ${greedy.path.length === bfs.path.length ? 'Yes' : 'No (Suboptimal)'}`);
}

console.log('\n' + '='.repeat(78));
console.log('SUMMARY OF HARD BENCHMARK (Seed 7):');
const hardLvl = generateLevel({ ...DIFFICULTY_PRESETS.hard, seed: 7 });
const hardBfs = bfsSolve(hardLvl.grid, hardLvl.player, hardLvl.boxes, { instrument: true });
const hardAstar = aStarSolve(hardLvl.grid, hardLvl.player, hardLvl.boxes, { instrument: true, pruneDeadlocks: false });
const hardPruned = aStarSolve(hardLvl.grid, hardLvl.player, hardLvl.boxes, { instrument: true, pruneDeadlocks: true });
const astarRed = (((hardBfs.explored - hardAstar.explored) / hardBfs.explored) * 100).toFixed(1);
const prunedVsBfs = (((hardBfs.explored - hardPruned.explored) / hardBfs.explored) * 100).toFixed(1);
const prunedVsAstar = (((hardAstar.explored - hardPruned.explored) / hardAstar.explored) * 100).toFixed(1);
console.log(`A* State Reduction vs BFS:          ${astarRed}%`);
console.log(`A*+Pruned State Reduction vs BFS:   ${prunedVsBfs}%`);
console.log(`A*+Pruned State Reduction vs A*:    ${prunedVsAstar}%`);
console.log('='.repeat(78));
