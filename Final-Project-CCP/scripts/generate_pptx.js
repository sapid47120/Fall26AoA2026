import pptxgen from 'pptxgenjs';

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';

// Academic theme colors
const BG_DARK = '1E1712';
const TEXT_LIGHT = 'F3E8DC';
const AMBER = 'D97706';
const CARD_BG = '2A211B';
const ACCENT_GREEN = '10B981';

// Slide 1: Title & Overview
let slide = pres.addSlide();
slide.background = { color: BG_DARK };
slide.addText('ANALYSIS OF ALGORITHMS — SEMESTER CCP', { x: 0.8, y: 1.0, w: 11.5, h: 0.6, fontSize: 18, color: AMBER, bold: true });
slide.addText('Empirical Evaluation of Graph Search Paradigms,\nDeadlock Branch Pruning, and Heuristic Optimality in Sokoban', { x: 0.8, y: 1.8, w: 11.5, h: 1.5, fontSize: 26, color: TEXT_LIGHT, bold: true });
slide.addText('Course Instructor: Mr. Muhammad Usman Sharif\nProgram: BSSE [Section SE4-1]\nStudents: Arslan Tahir (SAP: 47120) & Muhammad Aqeel (SAP: 56983)\nGitHub: https://github.com/sapid47120/Fall26AoA2026', { x: 0.8, y: 4.0, w: 11.5, h: 2.0, fontSize: 16, color: 'D1C2B0' });

// Slide 2: Problem Identification & CCP Nature
slide = pres.addSlide();
slide.background = { color: BG_DARK };
slide.addText('1. Complex Computing Problem (CCP) Formulation', { x: 0.8, y: 0.6, w: 11.5, h: 0.6, fontSize: 22, color: AMBER, bold: true });
slide.addText([
  { text: '• Problem Definition: ', options: { bold: true, color: AMBER } },
  { text: 'Navigate an agent in a discrete grid to push movable crates onto destination targets.\n', options: { color: TEXT_LIGHT } },
  { text: '• Computational Complexity: ', options: { bold: true, color: AMBER } },
  { text: 'Mathematically proven PSPACE-complete (Culberson, 1999). State space explodes combinatorially: O(R * binom(R, k)).\n', options: { color: TEXT_LIGHT } },
  { text: '• Non-Holonomic Constraints: ', options: { bold: true, color: AMBER } },
  { text: 'Push-only motion (no pulling), single-box push limit, and irreversible dead-states.\n', options: { color: TEXT_LIGHT } },
  { text: '• Industrial Stakeholders: ', options: { bold: true, color: AMBER } },
  { text: 'Autonomous warehouse AGVs (e.g., Amazon Kiva systems), container yard gantry cranes, and micro-robotics.\n', options: { color: TEXT_LIGHT } },
  { text: '• Core Trade-Off: ', options: { bold: true, color: AMBER } },
  { text: 'Search speed vs. memory consumption vs. guaranteed path optimality.', options: { color: TEXT_LIGHT } }
], { x: 0.8, y: 1.4, w: 11.5, h: 4.8, fontSize: 16, bullet: false });

// Slide 3: Algorithm Design & Pruning Theory
slide = pres.addSlide();
slide.background = { color: BG_DARK };
slide.addText('2. Algorithmic Paradigms & Sound Deadlock Pruning', { x: 0.8, y: 0.6, w: 11.5, h: 0.6, fontSize: 22, color: AMBER, bold: true });
slide.addText([
  { text: '1. Breadth-First Search (BFS): ', options: { bold: true, color: AMBER } },
  { text: 'Uninformed exhaustive FIFO search. Expands states uniformly in concentric rings; guarantees shortest path but suffers state explosion.\n\n', options: { color: TEXT_LIGHT } },
  { text: '2. Informed A* (Manhattan Distance): ', options: { bold: true, color: AMBER } },
  { text: 'Evaluates f(n) = g(n) + h(n). Proved admissible and consistent; prunes exploration by guiding search directly toward target pads.\n\n', options: { color: TEXT_LIGHT } },
  { text: '3. A* + Static Deadlock Pruning: ', options: { bold: true, color: AMBER } },
  { text: 'Precomputes non-target corners in O(R*C). Prunes child transitions where a box enters a dead corner, saving exponential subtrees.\n\n', options: { color: TEXT_LIGHT } },
  { text: '4. Greedy Best-First Search (GBFS): ', options: { bold: true, color: AMBER } },
  { text: 'Evaluates f(n) = h(n) purely. Fast runtime but vulnerable to local traps, yielding suboptimal move sequences.', options: { color: TEXT_LIGHT } }
], { x: 0.8, y: 1.4, w: 11.5, h: 5.0, fontSize: 15 });

// Slide 4: Empirical Benchmark Results by Case Table
slide = pres.addSlide();
slide.background = { color: BG_DARK };
slide.addText('3. Controlled Empirical Benchmark Results (Single Seeds)', { x: 0.8, y: 0.5, w: 11.5, h: 0.6, fontSize: 22, color: AMBER, bold: true });

const benchTable = [
  [
    { text: 'Difficulty / Case', options: { bold: true, fill: CARD_BG, color: AMBER } },
    { text: 'Grid', options: { bold: true, fill: CARD_BG, color: AMBER } },
    { text: 'Boxes', options: { bold: true, fill: CARD_BG, color: AMBER } },
    { text: 'Seed', options: { bold: true, fill: CARD_BG, color: AMBER } },
    { text: 'Algorithm', options: { bold: true, fill: CARD_BG, color: AMBER } },
    { text: 'Explored', options: { bold: true, fill: CARD_BG, color: AMBER } },
    { text: 'Time (ms)', options: { bold: true, fill: CARD_BG, color: AMBER } },
    { text: 'Moves', options: { bold: true, fill: CARD_BG, color: AMBER } },
    { text: 'Optimality', options: { bold: true, fill: CARD_BG, color: AMBER } },
  ],
  ['Easy (1-move)', '6x6', '1', '10', 'BFS', '1', '0.69 ms', '1', 'Optimal'],
  ['Easy (1-move)', '6x6', '1', '10', 'A* (Std)', '1', '0.56 ms', '1', 'Optimal'],
  ['Easy (1-move)', '6x6', '1', '10', 'A* Pruned', '1', '0.76 ms', '1', 'Optimal'],
  ['Easy (1-move)', '6x6', '1', '10', 'Greedy', '1', '0.27 ms', '1', 'Optimal'],
  ['Medium (1-move)', '7x7', '2', '12', 'BFS', '1', '0.32 ms', '1', 'Optimal'],
  ['Medium (1-move)', '7x7', '2', '12', 'A* (Std)', '1', '0.21 ms', '1', 'Optimal'],
  ['Medium (1-move)', '7x7', '2', '12', 'A* Pruned', '1', '0.13 ms', '1', 'Optimal'],
  ['Medium (1-move)', '7x7', '2', '12', 'Greedy', '1', '0.15 ms', '1', 'Optimal'],
  ['Hard (Complex)', '9x9', '3', '7', 'BFS', '1,882', '53.83 ms', '12', 'Optimal'],
  ['Hard (Complex)', '9x9', '3', '7', 'A* (Std)', '755', '21.11 ms', '12', 'Optimal'],
  ['Hard (Complex)', '9x9', '3', '7', 'A* Pruned', '536', '13.56 ms', '12', 'Optimal'],
  ['Hard (Complex)', '9x9', '3', '7', 'Greedy (GBFS)', '240', '4.91 ms', '17', 'Suboptimal (+5 moves)'],
];

slide.addTable(benchTable, {
  x: 0.6, y: 1.2, w: 12.0, h: 5.2,
  fontSize: 10,
  color: TEXT_LIGHT,
  fill: '221A14',
  border: { color: '4A3E36', pt: 1 },
  align: 'center',
  valign: 'middle'
});

// Slide 5: Hard Seed 7 Comparison Graph
slide = pres.addSlide();
slide.background = { color: BG_DARK };
slide.addText('4. Hard Seed 7 Scaling & Heuristic Optimality Trade-Off', { x: 0.8, y: 0.5, w: 11.5, h: 0.6, fontSize: 22, color: AMBER, bold: true });

const chartData = [
  {
    name: 'Explored States',
    labels: ['BFS (Uninformed)', 'A* (Standard)', 'A* (Deadlock Pruned)', 'Greedy Best-First'],
    values: [1882, 755, 536, 240]
  }
];

slide.addChart(pres.ChartType.bar, chartData, {
  x: 0.8, y: 1.2, w: 6.5, h: 5.0,
  barDir: 'col',
  chartColors: ['D97706'],
  title: 'Explored States on Hard Seed 7 (Lower is Better)',
  titleColor: TEXT_LIGHT,
  valAxisLabelColor: TEXT_LIGHT,
  catAxisLabelColor: TEXT_LIGHT
});

slide.addText([
  { text: 'Key Scientific Findings:\n\n', options: { bold: true, color: AMBER, fontSize: 18 } },
  { text: '1. A* Heuristic Impact: ', options: { bold: true, color: AMBER } },
  { text: 'Cuts explored states from 1,882 to 755 (59.9% reduction) while preserving 12-move optimality.\n\n', options: { color: TEXT_LIGHT } },
  { text: '2. Deadlock Pruning Impact: ', options: { bold: true, color: AMBER } },
  { text: 'Cuts explored states further to 536 (71.5% reduction vs BFS, 29.0% vs A*).\n\n', options: { color: TEXT_LIGHT } },
  { text: '3. Greedy Suboptimality: ', options: { bold: true, color: AMBER } },
  { text: 'Explores only 240 states (4.91 ms), but takes 17 moves (41.7% longer path), proving greedy is unsuitable for mission-critical logistics.', options: { color: TEXT_LIGHT } }
], { x: 7.6, y: 1.4, w: 4.8, h: 4.8, fontSize: 14 });

// Slide 6: Live Viva Demonstration Protocol
slide = pres.addSlide();
slide.background = { color: BG_DARK };
slide.addText('5. Step-by-Step Live Viva Demonstration Protocol', { x: 0.8, y: 0.6, w: 11.5, h: 0.6, fontSize: 22, color: AMBER, bold: true });
slide.addText([
  { text: '1. Step 1 (Run BFS): ', options: { bold: true, color: AMBER } },
  { text: 'Show Sir uniform exhaustive expansion (1,882 states on Hard Seed 7).\n\n', options: { color: TEXT_LIGHT } },
  { text: '2. Step 2 (Run A*): ', options: { bold: true, color: AMBER } },
  { text: 'Show Manhattan distance guidance cutting state expansions down to 755.\n\n', options: { color: TEXT_LIGHT } },
  { text: '3. Step 3 (Highlight Deadlocks & A* Pruned): ', options: { bold: true, color: AMBER } },
  { text: 'Show red corner markers and demonstrate branch pruning reducing states to 536.\n\n', options: { color: TEXT_LIGHT } },
  { text: '4. Step 4 (Compare Solvers - Live Race): ', options: { bold: true, color: AMBER } },
  { text: 'Race all 4 algorithms on the active puzzle and point out Greedy\'s 17-move suboptimality.\n\n', options: { color: TEXT_LIGHT } },
  { text: '5. Step 5 (Run Automated Benchmark Suite): ', options: { bold: true, color: AMBER } },
  { text: 'Show the "Benchmark Results by Case" table and comparison bars generated live in browser.', options: { color: TEXT_LIGHT } }
], { x: 0.8, y: 1.4, w: 11.5, h: 5.0, fontSize: 15 });

// Slide 7: Team Contributions & AI Reflection
slide = pres.addSlide();
slide.background = { color: BG_DARK };
slide.addText('6. Individual Team Contributions & AI Critical Reflection', { x: 0.8, y: 0.6, w: 11.5, h: 0.6, fontSize: 22, color: AMBER, bold: true });
slide.addText([
  { text: '• Arslan Tahir (47120) Responsibilities: ', options: { bold: true, color: AMBER } },
  { text: 'Breadth-First Search (bfsSolve), Standard Informed A* Search (aStarSolve, MinHeap), canonical state serialization, and formal Manhattan heuristic proofs.\n\n', options: { color: TEXT_LIGHT } },
  { text: '• Muhammad Aqeel (56983) Responsibilities: ', options: { bold: true, color: AMBER } },
  { text: 'A* with Static Deadlock Pruning (deadlock.js), Greedy Best-First Search (greedySolve), and the multi-seed empirical benchmark UI.\n\n', options: { color: TEXT_LIGHT } },
  { text: '• Critical AI Reflection: ', options: { bold: true, color: AMBER } },
  { text: 'Rejected AI\'s initial claim of "85% pruning everywhere" when our empirical tests proved it was 29% on open layouts. Caught and corrected AI heuristic consistency assumptions with formal step-count proofs.\n\n', options: { color: TEXT_LIGHT } },
  { text: '• Quality Verification: ', options: { bold: true, color: AMBER } },
  { text: '100% test coverage across 243 passing tests; zero fabricated measurements.', options: { color: TEXT_LIGHT } }
], { x: 0.8, y: 1.4, w: 11.5, h: 5.0, fontSize: 15 });

pres.writeFile({ fileName: 'docs/PRESENTATION.pptx' }).then((fileName) => {
  console.log(`Successfully generated ${fileName}`);
});
