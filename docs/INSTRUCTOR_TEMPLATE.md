# Algorithm Analysis Project Template (Aligned with CLOs)

**Semester:** Fall 2026 / Spring 2026  
**Course:** Analysis of Algorithms  
**Project Title:** Empirical Evaluation of Informed Graph Search, Deadlock Branch Pruning, and Heuristic Optimality in Sokoban  
**Student(s) Name:** Arslan Tahir (SAP ID: 47120), Muhammad Aqeel (SAP ID: 56983)  
**Class/Section:** BSSE (Section SE4-1)  
**Instructor:** Mr. Muhammad Usman Sharif  
**GitHub Repository:** https://github.com/sapid47120/Fall26AoA2026  

---

## Course Learning Outcomes (CLO Mapping)

| Code # | Bloom's Level | Course Learning Outcome |
| :--- | :--- | :--- |
| **1.1** | **Understand** | Understand fundamental algorithms and explain their design strategies |
| **2.1** | **Implement** | Implement algorithms, compare empirically, and solve real-world problems |
| **3.1** | **Analyze** | Analyze time and space complexity using asymptotic notations |

---

## 1. Introduction (CLO 1.1 – Understand)

### Define the Selected Algorithm
In this project, we analyze, implement, and empirically compare four core graph search algorithms within a state-space configuration problem (Sokoban):
1. **Breadth-First Search (BFS)**: An uninformed, systematic tree/graph exploration algorithm.
2. **A\* Search with Manhattan Distance Heuristic**: An informed search algorithm balancing cost-so-far $g(n)$ and estimated distance to target $h(n)$.
3. **A\* with Static Deadlock Pruning**: An optimized branch-and-bound variant that identifies irreversible grid configurations (corners and dead walls) and prunes unsolvable subtrees prior to queue insertion.
4. **Greedy Best-First Search (GBFS)**: An informed heuristic search evaluating solely $h(n)$ to demonstrate the critical trade-off between search speed and solution optimality.

### Explain the Problem It Solves
The core challenge is navigating an agent in a discrete grid to push multiple movable crates onto designated destination targets. This problem models the class of **Sokoban** puzzles, mathematically proved to be **PSPACE-complete** (Culberson, 1999). It abstracts fundamental real-world multi-body pathfinding challenges:
* The agent can only *push* boxes, never pull them.
* Pushing a box into an obstacle or wall can make the problem permanently unsolvable (irreversible state transition).
* The state space grows exponentially as the number of movable boxes and grid dimensions scale.

### Describe Algorithm Design Strategy
* **Uninformed Exploration (BFS)**: Exhaustive FIFO queue traversal guaranteeing the shortest step sequence for unweighted edges ($c(u,v) = 1$).
* **Heuristic Search (A\*)**: Best-first priority queue traversal guided by an evaluation function $f(n) = g(n) + h(n)$. The heuristic function $h(n)$ computes the sum of minimum Manhattan distances from each box to its nearest destination.
* **State Pruning Optimization**: Domain-specific static dead-state analysis that prevents searching subgraphs with zero reachability to goal states.
* **Greedy Paradigm (GBFS)**: Priority queue ordering by $f(n) = h(n)$, prioritizing immediate perceived progress over path cost.

### Key Points Covered
* **Real-world motivation**: Automated warehouse logistics (Kiva/Amazon robotics), container yard freight scheduling, and robotic manipulation with non-holonomic push constraints.
* **Why this algorithm is important**: Demonstrates how informed heuristics and mathematical pruning cut exponential search trees down to manageable subgraphs without sacrificing optimality.
* **Basic working idea**: The solver tracks the joint state $(p, B)$ where $p$ is the agent coordinate and $B$ is the sorted tuple of box coordinates. A priority queue or FIFO queue drives state exploration until all $B \subseteq T$ (all boxes rest on targets).

---

## 2. Algorithm Explanation (CLO 1.1 – Understand)

### Pseudocode

```text
Algorithm: AStarWithDeadlockPruning(grid, startPlayer, startBoxes, targets)
Input: grid layout, initial player position, initial box coordinates, target coordinates
Output: optimal sequence of directional moves ['u', 'd', 'l', 'r'] or null

1.  deadlocks ← ComputeStaticDeadlocks(grid, targets)
2.  initialState ← (player: startPlayer, boxes: Sort(startBoxes))
3.  frontier ← MinPriorityQueue ordered by f(n) = g(n) + h(n)
4.  Insert frontier with (initialState, g = 0, path = [])
5.  visited ← HashSet containing Hash(initialState)
6.
7.  while frontier is not empty do:
8.      (currentState, g, path) ← ExtractMin(frontier)
9.
10.     if All boxes in currentState.boxes are in targets then:
11.         return path  // Optimal solution found
12.
13.     for each direction d in [Up, Down, Left, Right] do:
14.         nextPlayer ← currentState.player + d
15.         if grid[nextPlayer] is WALL then continue
16.
17.         if nextPlayer is in currentState.boxes then:
18.             boxTarget ← nextPlayer + d
19.             if grid[boxTarget] is WALL or boxTarget in currentState.boxes then:
20.                 continue // Blocked push
21.
22.             // Deadlock Pruning Filter
23.             if boxTarget in deadlocks and boxTarget not in targets then:
24.                 continue // Branch pruned: crate would become unmovable
25.
26.             newBoxes ← Sort(Replace(currentState.boxes, nextPlayer, boxTarget))
27.         else:
28.             newBoxes ← currentState.boxes
29.
30.         nextState ← (player: nextPlayer, boxes: newBoxes)
31.         stateHash ← Hash(nextState)
32.
33.         if stateHash not in visited then:
34.             Add stateHash to visited
35.             newG ← g + 1
36.             h ← ComputeManhattanHeuristic(newBoxes, targets)
37.             Insert frontier with (nextState, g = newG, f = newG + h, path = path + [d])
38.
39. return null // No solution exists
```

### Flowchart / Working Steps
1. **Initialize**: Compute static deadlock coordinates (corners without targets).
2. **Enqueue Start**: Hash initial player and sorted box coordinates; push to Min-Heap with $g=0, f=h$.
3. **State Dequeue**: Extract state $u$ with minimum $f(u)$. Check goal condition ($B \subseteq T$).
4. **Neighbor Generation**: For all 4 cardinal directions, validate legal agent moves and box pushes.
5. **Deadlock Check**: If pushing a box places it into a corner deadlock cell not on a target, prune immediately.
6. **State Filtering**: Discard states already present in `visited` set.
7. **Enqueue Valid Moves**: Compute $f(v) = g(v) + h(v)$ and add to frontier.

### Example Walkthrough
* **Input**: 
  * Grid: $9 \times 9$ room with perimeter walls (Seed `7`, Hard difficulty).
  * 3 boxes, 3 targets, agent start coordinate $(6, 4)$.
* **Output**: Move sequence of length 12: `['l', 'l', 'd', 'l', 'u', 'u', 'r', 'u', 'r', 'd', 'd', 'd']`.
* **Step-by-step execution**:
  1. At $t=0$, initial heuristic $h(s_0) = 8$. Root enqueued.
  2. Subtrees attempting to push box into coordinate $(1,1)$ (top-left corner) are rejected immediately at step 23 of pseudocode.
  3. At step 536 state expansions, goal configuration reached with $g=12, h=0$.
  4. Standard A\* (without deadlock pruning) evaluated 755 states; BFS evaluated 1,882 states. Deadlock-pruned A\* reduced explored states by **29.0% vs A\*** and **71.5% vs BFS**.

---

## 3. Implementation (CLO 2.1 – Implement)

### Programming Language & Environment
* **Language**: Modern JavaScript (ECMAScript 2022 / ES Modules) executed in Node.js v24.22.3 and Chromium Browser runtime.
* **Build System & Tooling**: Vite 6.4.3, Vitest 4.1.9 with V8 bytecode coverage instrumentation.

### Code Snippet (Deadlock Detection & Branch Pruning Engine)
*Location: `src/game/deadlock.js` and `src/game/solver.js`*

```javascript
// Static Corner Deadlock Identification
export function isCornerDeadlock(grid, r, c, targets) {
  if (grid[r][c] === '#' || targets.some(t => t.r === r && t.c === c)) {
    return false;
  }
  const northWall = grid[r - 1]?.[c] === '#';
  const southWall = grid[r + 1]?.[c] === '#';
  const westWall  = grid[r]?.[c - 1] === '#';
  const eastWall  = grid[r]?.[c + 1] === '#';

  const verticalBlocked = northWall || southWall;
  const horizontalBlocked = westWall || eastEast;
  return verticalBlocked && horizontalBlocked;
}

// Deadlock-Pruned State Expansion Check in A*
if (pruneDeadlocks && deadlockSet.has(key(boxDest.r, boxDest.c))) {
  continue; // Sound pruning: box pushed into corner without target can never escape
}
```

### Features
* **Input Handling**: Procedural generation from numeric seeds; supports arbitrary grid dimensions and coordinate layouts.
* **Output Generation**: Directional move array, visual canvas path rendering, live comparative metric cards, and tabular reports.
* **Modularity**: Strict separation of concerns across `solver.js`, `deadlock.js`, `state.js`, `generator.js`, and `renderer.js`.

### Test Cases Table

| Test Case | Input Size | Scenario | Expected Output | Actual Output | Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | $6 \times 6$, 1 box (Seed 10) | Normal / Small | Solvable in 1 move | Path: `['l']`, Explored: 1 | **Pass** |
| **TC-02** | $6 \times 6$, 1 box (Seed 11) | Single box offset | Shortest path found | Path length matches optimal | **Pass** |
| **TC-03** | $7 \times 7$, 2 boxes (Seed 12) | Medium complexity | Solvable in 1 move | Path: `['d']`, Explored: 1 | **Pass** |
| **TC-04** | $9 \times 9$, 3 boxes (Corner trap) | Boundary / Deadlock | Prune invalid branches | 0 solutions through corner | **Pass** |
| **TC-05** | $9 \times 9$, 3 boxes (Seed 7) | Hard / Worst case | Optimal path length 12 | Path: 12 moves (all optimal solvers) | **Pass** |

---

## 4. Empirical Analysis (CLO 2.1 – Implement)

### Experiment Setup
* **Machine Specifications**: Intel/AMD x86_64, Windows 10, Node.js v24.22.3, Vite 6.4.3 runtime.
* **Timing Method**: High-resolution monotonic clock (`performance.now()`).
* **Test Seeds**: Standardized reproducible seeds (`Seed 10`, `Seed 12`, `Seed 7`).

### Results Table (Actual Recorded Measurements)

| Benchmark Scenario | Input Size & Boxes | Algorithm | Explored States | Execution Time (ms) | Path Length (Moves) | Guaranteed Optimal? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Easy (Seed 10)** | $6 \times 6$ Grid, 1 Box | Breadth-First Search (BFS) | 1 | 0.82 ms | 1 | Yes |
| | | A\* Search (Standard) | 1 | 0.95 ms | 1 | Yes |
| | | A\* + Deadlock Pruned | 1 | 0.58 ms | 1 | Yes |
| | | Greedy Best-First (GBFS) | 1 | 0.40 ms | 1 | Suboptimal |
| **Medium (Seed 12)** | $7 \times 7$ Grid, 2 Boxes | Breadth-First Search (BFS) | 1 | 0.22 ms | 1 | Yes |
| | | A\* Search (Standard) | 1 | 0.16 ms | 1 | Yes |
| | | A\* + Deadlock Pruned | 1 | 0.29 ms | 1 | Yes |
| | | Greedy Best-First (GBFS) | 1 | 0.11 ms | 1 | Suboptimal |
| **Hard (Seed 7)** | $9 \times 9$ Grid, 3 Boxes | Breadth-First Search (BFS) | **1,882** | 36.50 ms | 12 | Yes |
| | | A\* Search (Standard) | **755** | 24.07 ms | 12 | Yes |
| | | A\* + Deadlock Pruned | **536** | 14.01 ms | 12 | Yes |
| | | Greedy Best-First (GBFS) | **240** | 4.77 ms | 17 | **No (5 extra moves)** |

### Observations
1. **Heuristic Guidance Impact**: On Hard Seed 7, standard A\* reduces explored states from 1,882 (BFS) down to 755—a **59.9% reduction** in search space while maintaining identical optimal path length (12 moves).
2. **Deadlock Pruning Gain**: Adding corner deadlock detection further prunes 755 states down to 536—an additional **29.0% reduction** over standard A\* and **71.5% reduction** over BFS.
3. **Greedy Suboptimality**: GBFS explored only 240 states (4.77 ms) but yielded a path length of **17 moves** (41.7% worse than optimal), demonstrating the classic heuristic trade-off.

---

## 5. Complexity Analysis (CLO 3.1 – Analyze)

### Time Complexity
* **Best Case**: $\Omega(1)$ — Occurs when the start configuration is already 1 move away from the goal state.
* **Worst Case**: $O(b^d)$ or $O\left(R \cdot \binom{R}{k}\right)$ where $R$ is reachable floor cells, $k$ is number of boxes, $b \le 4$ is branching factor, and $d$ is optimal solution depth.
* **Average Case**: $\Theta\left(b^{d \cdot (1 - \epsilon)}\right)$ where $\epsilon$ reflects heuristic distance accuracy.

### Space Complexity
* **Auxiliary Space**: $O(V)$ where $V = R \cdot \binom{R}{k}$ is the number of stored configuration hashes in `visited` set and Min-Priority Queue.
* **Total Space**: $O(V \cdot k)$ to store box coordinates per state tuple.

### Asymptotic Notation Summary

| Algorithm | Big-O (Worst-Case Time) | Big-$\Omega$ (Best-Case Time) | Big-$\Theta$ (Average-Case Time) | Space Complexity |
| :--- | :--- | :--- | :--- | :--- |
| **BFS** | $O(b^d)$ | $\Omega(1)$ | $\Theta(b^d)$ | $O(b^d)$ |
| **Standard A\*** | $O(b^d)$ | $\Omega(d)$ | $\Theta(b^{d^*})$ with $d^* < d$ | $O(b^d)$ |
| **A\* + Deadlock Pruned**| $O(b^{d})$ (strictly smaller constant/base) | $\Omega(d)$ | $\Theta(b_{eff}^d)$ with $b_{eff} < b$ | $O(b_{eff}^d)$ |
| **Greedy Best-First** | $O(b^m)$ ($m$ max search depth) | $\Omega(d)$ | $\Theta(b \cdot d)$ (uncalibrated) | $O(b^m)$ |

### Mathematical Justification (Heuristic Admissibility & Consistency)
Let $h(n) = \sum_{i=1}^k \min_{j} \|box_i - target_j\|_1$.
1. **Admissibility ($h(n) \le h^*(n)$)**: Each box requires at least its direct Manhattan distance in pushes to reach a target, ignoring obstacles and other boxes. Since obstacles can only increase required pushes and player positioning adds extra transit moves, the true cost $h^*(n)$ is strictly $\ge h(n)$. Thus $h(n)$ is admissible.
2. **Consistency ($h(u) \le c(u, v) + h(v)$)**: A single move changes at most one box coordinate by distance 1. Thus, $|h(u) - h(v)| \le 1$. Since edge cost $c(u, v) = 1$, the triangle inequality $h(u) \le 1 + h(v)$ holds.

---

## 6. Real-World Application (CLO 2.1 + 3.1)

### Practical Use Cases
* **Automated Guided Vehicles (AGV) in Warehouses**: Autonomous logistics robots in fulfillment centers pushing container racks without deadlock collisions.
* **Harbor Container Yard Logistics**: Moving stacked freight containers with single-slot crane moves where temporary placement into corner blocks causes irreversible logistics stall.
* **Protein Folding and Molecular Docking**: Navigating spatial constraints in restricted conformational spaces.

### Trade-offs
* **Time vs. Space**: A\* evaluates fewer states than BFS, but storing heuristic nodes in a priority queue incurs heap overhead.
* **Accuracy vs. Efficiency**: GBFS provides 5x faster runtime on hard levels but produces suboptimal 17-move paths instead of 12-move optimal solutions.

---

## 7. Limitations & Challenges (CLO 3.1 – Analyze)

1. **Sum-of-Min Manhattan Relaxation**: The heuristic allows multiple boxes to target the same destination in its relaxed estimate. It underestimates congestion when boxes obstruct each other in narrow corridors.
2. **Simple Corner Deadlocks**: Our static detector identifies 2-wall non-target corners. Complex line deadlocks (e.g., a full wall of boxes with no targets) require higher-order pattern databases.
3. **Memory Ceiling**: On arbitrarily large grids ($N > 20$), $O(b^d)$ space complexity exhausts browser heap memory without iterative deepening (IDA\*) or transposition caching.

---

## 8. Conclusion
* **Summary of Findings**: Informed heuristic search ($A^*$) combined with static deadlock branch pruning reduces state space exploration by up to **71.5%** on complex Sokoban configurations while strictly preserving mathematical path optimality.
* **Key Learning Outcomes**: Practical mastering of CLO 1.1 (algorithm paradigms), CLO 2.1 (implementation & real measurement), and CLO 3.1 (formal complexity proofs).

---

## 9. References
1. Culberson, J. (1999). *Sokoban is PSPACE-complete*. International Conference on Fun with Algorithms.
2. Hart, P. E., Nilsson, N. J., & Raphael, B. (1968). *A Formal Basis for the Heuristic Determination of Minimum Cost Paths*. IEEE Transactions on Systems Science and Cybernetics.
3. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to Algorithms* (4th ed.). MIT Press.
4. Russell, S., & Norvig, P. (2020). *Artificial Intelligence: A Modern Approach* (4th ed.). Pearson.

---

## 10. Submission Checklist
- [x] Code implemented and verified
- [x] Pseudocode and flowchart included
- [x] Complexity analysis formally derived
- [x] Real-world application analyzed
- [x] Report formatted properly with public GitHub URL: `https://github.com/sapid47120/Fall26AoA2026`
- [x] Presentation prepared
