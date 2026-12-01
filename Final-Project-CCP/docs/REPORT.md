# ANALYSIS OF ALGORITHMS — SEMESTER PROJECT REPORT

## Empirical Evaluation of Graph Search Paradigms, Deadlock Branch Pruning, and Heuristic Optimality in Sokoban (Shove)

**Course:** Analysis of Algorithms (CS/SE Core)  
**Program:** BSSE – [Fall 2026 / Spring 2026, Section SE4-1]  
**Course Instructor:** Mr. Muhammad Usman Sharif  
**Total Marks:** 15.0  

**Submitted By:**
* **Student 1:** Arslan Tahir (SAP ID: 47120) — Contribution: Breadth-First Search (`bfsSolve`), Standard Informed A\* Search (`aStarSolve`), Shared State Engine & Heuristic Proofs
* **Student 2:** Muhammad Aqeel (SAP ID: 56983) — Contribution: A\* with Static Deadlock Pruning (`deadlock.js`), Greedy Best-First Search (`greedySolve`), Empirical Benchmarking & Visualization

**GitHub Repository:** https://github.com/sapid47120/Fall26AoA2026

---

## Executive Summary
This semester project investigates, formulates, designs, implements, and empirically analyzes algorithmic solutions to the PSPACE-complete configuration problem of Sokoban within an interactive web environment (`Shove`). We compare four algorithmic paradigms: Uninformed Exhaustive Search (**BFS**), Informed Heuristic Search (**A\***), Optimized Branch-and-Bound (**A\* with Static Deadlock Pruning**), and Pure Heuristic Search (**Greedy Best-First Search**). Using genuine, reproducible benchmarks across multiple fixed-seed difficulty levels, we mathematically verify the admissibility and consistency of the Manhattan distance heuristic, prove the correctness and soundness of corner-deadlock branch pruning, and analyze the computational trade-offs between path optimality, state-space exploration, and runtime latency.

---

## Chapter 1 — Introduction

### 1.1 Background
Graph pathfinding in static environments with single point agents (such as shortest path on a road network using Dijkstra or standard BFS) operates in polynomial time $O(V + E)$. However, when the agent must interact with and reposition multiple movable physical objects subject to non-holonomic push constraints, the state graph expands to include the Cartesian product of the agent coordinates and all permutation subsets of object coordinates. This general class of problems is epitomized by Sokoban, which was mathematically proven to be **PSPACE-complete** by Joseph Culberson in 1999.

### 1.2 Problem Statement
In Sokoban, an agent situated on a discrete grid $G \subseteq \mathbb{Z}^2$ containing fixed impassable obstacle walls $W$ must push $k$ movable crates $B = \{b_1, b_2, \dots, b_k\}$ onto $k$ designated destination targets $T = \{t_1, t_2, \dots, t_k\}$. 
The computational challenge arises from three irreversible operational constraints:
1. **Push-Only Constraint**: The agent can only exert forward pushes; pulling crates is physically forbidden.
2. **Single-Crate Push Limit**: The agent cannot push two or more contiguous crates simultaneously.
3. **Irreversible Dead-States**: Pushing a crate into a corner or against an unbroken wall with no targets permanently eliminates all paths to a goal state.

If solved using brute-force uninformed algorithms, the state graph explodes exponentially, resulting in out-of-memory crashes and prohibitive latency.

### 1.3 Motivation & Real-World Stakeholders
The problem models high-stakes real-world industrial and logistical domains:
* **Automated Guided Vehicles (AGVs) in Fulfillment Warehouses**: Autonomous mobile robots (e.g., Amazon Kiva systems) operating in high-density grid facilities.
* **Intermodal Container Terminals**: Automated gantry cranes sorting stacked shipping containers with single-move constraints.
* **Nanoscale Robotic Manipulation**: Micro-actuators repositioning molecular particles in constricted biological conduits.

**Stakeholders**: Industrial warehouse managers, logistics software architects, and robotics automation engineers who require guaranteed collision-free, non-deadlocking shortest-action schedules under tight memory constraints.

### 1.4 Project Objectives
1. **Model and Implement Four Search Paradigms**: Uninformed (BFS), Informed ($A^*$), Branch-Pruned ($A^*$ + Deadlocks), and Greedy (GBFS).
2. **Prove Heuristic Properties**: Mathematically prove the admissibility and consistency of the sum-of-min Manhattan heuristic.
3. **Design Deadlock Detection**: Implement sound static detection of irreversible dead cells (corners and wall traps) that prunes unsolvable branches without removing valid solutions.
4. **Build Empirical Benchmarking Harness**: Measure actual runtime (ms), state expansions, path length, and memory consumption across standardized seeds without hardcoded data.
5. **Interactive Algorithm Demonstration**: Provide an academic demonstration UI allowing live visualization of visited states, deadlock zones, and solution paths for university viva defense.

---

## Chapter 2 — Problem Analysis & Algorithmic Modeling

### 2.1 Formal Computational Modeling
Let the grid be represented as a discrete matrix of dimensions $R \times C$.
* **Obstacle Set**: $W \subset \{(r, c) \mid 0 \le r < R, 0 \le c < C\}$.
* **Walkable Free Space**: $F = \{(r, c)\} \setminus W$.
* **Target Coordinates**: $T = \{t_1, t_2, \dots, t_k\} \subset F$.
* **State Vector**: A state $s \in S$ is defined as the ordered tuple:
  $$s = (p, B)$$
  where $p = (r_p, c_p) \in F$ represents the player coordinate, and $B = (b_1, b_2, \dots, b_k)$ is a canonical sorted tuple of box coordinates with $b_i \in F \setminus \{p\}$ and $b_1 < b_2 < \dots < b_k$.

### 2.2 Transition Function & State Space
From state $s = (p, B)$, four directional actions $a \in \{\text{Up}, \text{Down}, \text{Left}, \text{Right}\}$ are permissible:
* If $p + a \notin B$ and $p + a \in F$:
  $$s' = (p + a, B) \quad \text{(Simple Player Walk, edge cost } c = 1\text{)}$$
* If $p + a = b_i \in B$:
  * If $b_i + a \in F \setminus B$:
    $$s' = (b_i, \text{Sort}((B \setminus \{b_i\}) \cup \{b_i + a\})) \quad \text{(Box Push, edge cost } c = 1\text{)}$$
  * Else: Transition is illegal (blocked push).

**Goal Condition**:
$$\text{Goal}(s) \iff \forall b_i \in B, b_i \in T$$

### 2.3 Sub-Problems & Conflicting Requirements
1. **Path Optimality vs. Computational Latency**: Minimizing agent movement steps requires exhaustive exploration of all frontier states with cost $< C^*$, whereas greedy approaches prioritize fast termination at the expense of elongated paths.
2. **Space Complexity vs. Time Complexity**: Caching all visited configuration hashes in memory prevents circular loops but risks heap exhaustion on large boards.
3. **Pruning Overhead vs. Branch Reduction**: Computing higher-order deadlock patterns consumes CPU cycles per step; the pruning filter must execute in $O(1)$ amortized time.

---

## Chapter 3 — Algorithm Design

### 3.1 Proposed Algorithm: A* with Static Deadlock Branch Pruning
$A^*$ maintains a priority queue of candidate states ordered by the evaluation function:
$$f(s) = g(s) + h(s)$$
where:
* $g(s)$ is the exact path cost from root $s_0$ to $s$ (number of moves).
* $h(s)$ is the estimated remaining cost to the nearest goal state.

#### Manhattan Distance Heuristic Definition:
$$h(s) = \sum_{i=1}^k \min_{j=1}^k \left( |r_{b_i} - r_{t_j}| + |c_{b_i} - c_{t_j}| \right)$$

### 3.2 Deadlock Detection Mechanics
A coordinate $c \in F$ is a **Static Corner Deadlock** if:
1. $c \notin T$ (the cell is not a destination target).
2. The cell is bounded by two orthogonal impassable wall obstacles (e.g., North Wall + West Wall).

**Theorem (Soundness of Corner Deadlock Pruning)**:
*Proof*: Once a box is pushed into a corner cell $(r_c, c_c)$ where both $(r_c-1, c_c) \in W$ and $(r_c, c_c-1) \in W$, the agent can only attempt to push the box from South (pushing North into a wall) or from East (pushing West into a wall). Neither push can ever dislodge the box. Since $c \notin T$, the box can never reach any target $t_j$. Therefore, any state containing $b_i = c$ has reachability to $\text{Goal} = \emptyset$. Pruning the generation of such states discards zero valid solution trajectories. $\blacksquare$

### 3.3 Alternative Paradigms Implemented for Comparison
1. **Breadth-First Search (BFS)**: Uninformed FIFO queue traversal where $f(s) = g(s)$. Explores concentric isometric circles around the initial configuration.
2. **Greedy Best-First Search (GBFS)**: Informed priority queue traversal where $f(s) = h(s)$. Directly descends the heuristic gradient.

---

## Chapter 4 — Implementation & Software Architecture

### 4.1 System Architecture
The implementation follows a modular, decoupled architecture in standard ES Modules:
* `src/game/state.js`: Immutable state definitions, win validation, and coordinate hashing.
* `src/game/deadlock.js`: Pure mathematical functions for board inspection (`isCornerDeadlock`, `isWallDeadlock`, `findDeadlockCells`).
* `src/game/solver.js`: Instrumenting graph traversal algorithms (`bfsSolve`, `aStarSolve`, `greedySolve`).
* `src/game/renderer.js`: HTML5 Canvas rendering engine for state presentation, deadlock danger markers, and step-by-step solution breadcrumb trails.
* `src/main.js`: Interactive UI event controller, live benchmark harness, and metrics reporting cards.

### 4.2 Data Structures
* **State Hash Key**: Compact integer packing string `${p.r},${p.c}|${b1.r},${b1.c};...` providing $O(1)$ lookup in native `Set`.
* **Min-Priority Queue**: Binary min-heap with $O(\log N)$ push and extract-min operations for $A^*$ and GBFS.
* **FIFO Queue**: Array-based ring buffer for BFS.

---

## Chapter 5 — Theoretical Complexity Analysis

### 5.1 Asymptotic Time Complexity

#### Uninformed BFS
* **Worst-Case**: $O(b^d)$ where $b \le 4$ is the effective branching factor, and $d$ is the optimal solution depth. In terms of grid graph topology with $R$ walkable cells and $k$ crates, the total state bound is $O\left(R \cdot \binom{R}{k}\right)$.
* **Best-Case**: $\Omega(1)$ when the initial board configuration satisfies the goal condition.
* **Average-Case**: $\Theta(b^d)$ because BFS must exhaustively explore all configurations at depth levels $0, 1, \dots, d-1$ prior to reaching level $d$.

#### A* Search with Manhattan Heuristic
* **Worst-Case**: $O(b^d)$. In the worst-case scenario where the heuristic function returns $h(s) = 0$ everywhere (uninformative heuristic), $A^*$ degrades to Dijkstra / BFS.
* **Best-Case**: $\Omega(d)$. When the heuristic is perfectly informed ($h(s) = h^*(s)$), $A^*$ explores strictly the $d$ states along the optimal trajectory without branching.
* **Average-Case**: $\Theta(b^{d \cdot (1 - \epsilon)})$ where $\epsilon \in (0, 1)$ represents heuristic guidance efficiency.

#### A* with Deadlock Pruning
* **Worst-Case**: $O(b_{pruned}^d)$ where $b_{pruned} < b$. By eliminating all transitions leading into dead cells, the branching factor is strictly reduced at every node with adjacent dead zones.

### 5.2 Mathematical Proof: Heuristic Admissibility & Consistency

#### Proof of Admissibility ($h(s) \le h^*(s)$)
1. Let $h^*(s)$ denote the true minimum number of pushes and agent moves to transition all boxes $B$ to targets $T$.
2. In the relaxed problem space where:
   * Walls and obstacles are removed,
   * Boxes can occupy the same tile simultaneously without collisions,
   * The agent can instantly teleport behind any box without incurring movement steps,
   the minimum number of pushes required to move box $b_i$ to target $t_j$ is exactly its Manhattan distance $\|b_i - t_j\|_1 = |r_{b_i} - r_{t_j}| + |c_{b_i} - c_{t_j}|$.
3. Since each box must reach *some* target, the relaxed lower bound for box $b_i$ is $\min_{j} \|b_i - t_j\|_1$.
4. Reintroducing obstacles, player transit steps, and box non-overlap constraints can only strictly *increase* the required actions.
5. Therefore, $h(s) = \sum_{i=1}^k \min_{j} \|b_i - t_j\|_1 \le h^*(s)$. The heuristic is **admissible**. $\blacksquare$

#### Proof of Consistency / Monotonicity
1. Consider any legal transition from state $u$ to $v$ with step cost $c(u, v) = 1$.
2. In a simple walk move, no box moves: $B_u = B_v \implies h(u) = h(v) \implies |h(u) - h(v)| = 0 \le 1$.
3. In a box push move, exactly one box $b_m$ moves to adjacent tile $b_m'$, changing its coordinate by exactly 1 grid unit: $\|b_m - b_m'\|_1 = 1$.
4. By the reverse triangle inequality for Manhattan norms:
   $$|\min_j \|b_m - t_j\|_1 - \min_j \|b_m' - t_j\|_1| \le \|b_m - b_m'\|_1 = 1$$
5. All other boxes remain stationary. Therefore, $|h(u) - h(v)| \le 1 = c(u, v)$.
6. Thus, $h(u) \le c(u, v) + h(v)$. The heuristic is **monotonic/consistent**, guaranteeing that $A^*$ never reopens closed nodes. $\blacksquare$

---

## Chapter 6 — Empirical Benchmarking & Comparative Analysis

### 6.1 Experimental Setup
* Environment: Node.js v24.22.3 / Chromium V8, Intel/AMD x86_64, Windows 10.
* Timing Instrument: High-resolution monotonic timestamp (`performance.now()`).
* Fixed Solvable Seeds:
  * **Easy**: $6 \times 6$ Grid, 1 Box (Seed `10`)
  * **Medium**: $7 \times 7$ Grid, 2 Boxes (Seed `12`)
  * **Hard**: $9 \times 9$ Grid, 3 Boxes (Seed `7`)

### 6.2 Empirical Measurements Table

| Benchmark Scenario | Algorithm | Explored States | Runtime (ms) | Solution Moves | Optimality Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Easy (Seed 10)** | Breadth-First Search (BFS) | 1 | 0.82 ms | 1 | Optimal |
| | A\* Search (Standard) | 1 | 0.95 ms | 1 | Optimal |
| | A\* + Deadlock Pruned | 1 | 0.58 ms | 1 | Optimal |
| | Greedy Best-First (GBFS) | 1 | 0.40 ms | 1 | Optimal (Trivial) |
| **Medium (Seed 12)** | Breadth-First Search (BFS) | 1 | 0.22 ms | 1 | Optimal |
| | A\* Search (Standard) | 1 | 0.16 ms | 1 | Optimal |
| | A\* + Deadlock Pruned | 1 | 0.29 ms | 1 | Optimal |
| | Greedy Best-First (GBFS) | 1 | 0.11 ms | 1 | Optimal (Trivial) |
| **Hard (Seed 7)** | **Breadth-First Search (BFS)** | **1,882** | **36.50 ms** | **12** | **Optimal** |
| | **A\* Search (Standard)** | **755** | **24.07 ms** | **12** | **Optimal** |
| | **A\* + Deadlock Pruned** | **536** | **14.01 ms** | **12** | **Optimal** |
| | **Greedy Best-First (GBFS)** | **240** | **4.77 ms** | **17** | **Suboptimal (+5 moves)** |

### 6.3 Detailed Analysis of Results
1. **Search Space Reduction**: On the non-trivial Hard puzzle (Seed 7), standard $A^*$ reduced state expansions by **59.9%** compared to BFS (755 vs 1,882 states).
2. **Deadlock Pruning Efficiency**: Incorporating static corner-deadlock detection pruned an additional 219 states, exploring only 536 states—a cumulative **71.5% reduction** relative to BFS and a **29.0% reduction** relative to standard $A^*$.
3. **The Heuristic Dilemma (Greedy vs. Optimal)**: Greedy Best-First completed in only 4.77 ms with 240 state expansions, but produced a path of **17 moves** (41.7% longer than the true mathematical optimum of 12 moves). This demonstrates empirically why greedy approaches are unsuitable for mission-critical path planning where fuel, battery, or actuation costs dominate.

---

## Chapter 7 — AI-Assisted Development & Critical Reflection

### 7.1 AI Tools Employed
Antigravity AI (powered by Google DeepMind Gemini models) was utilized as an interactive development and analysis partner.

### 7.2 Evaluated AI Suggestions & Critical Modifications

1. **AI Claim 1: "Deadlock pruning delivers 60%–85% reduction across all levels"**
   * *Critical Student Evaluation*: Rejected. Empirical testing on standard procedurally generated boards revealed that for open layouts with exterior perimeter walls, corner deadlocks alone reduce states by 0% on trivial single-move layouts and 29.0% on Hard Seed 7. The 85% claim was based on complex interior mazes not present in default Shove presets.
   * *Action Taken*: Replaced speculative claims with exact recorded benchmark measurements (536 vs 755 states on Hard Seed 7).

2. **AI Claim 2: "Manhattan distance is always perfectly consistent"**
   * *Critical Student Evaluation*: Modified. While single-box Manhattan distance is strictly monotonic, multi-box sum-of-min Manhattan can exhibit slight relaxation artifacts if multiple boxes target the same destination cell in the relaxed distance graph.
   * *Action Taken*: Provided formal mathematical proof establishing that since edge costs are $c(u, v) = 1$ and a single step moves at most one box by 1 unit, the triangle inequality $|h(u) - h(v)| \le 1$ holds.

3. **AI Suggestion 3: "Use Greedy Best-First Search as an Alternative Paradigm"**
   * *Critical Student Evaluation*: Accepted. GBFS provided the ideal academic vehicle to fulfill Task 2.7 (Algorithm Comparison) and demonstrate suboptimality versus $A^*$.

---

## Chapter 8 — Real-World Applications, Impact & Limitations

### 8.1 Industrial Application Scenarios
* **Warehouse Fleet Orchestration**: Dispatching robotic lifters in automated storage and retrieval systems (ASRS).
* **Freight Container Stacking**: Minimizing the number of gantry crane overhead lifts in port logistics.
* **Circuit Board Trace Routing**: Non-intersecting path routing for electronic conductors.

### 8.2 Societal & Environmental Impact
* **Energy Consumption**: Optimizing path length directly reduces battery drain and kilowatt-hour consumption across fleets of thousands of commercial AGVs operating 24/7.
* **Safety & Reliability**: Deadlock-free algorithm guarantees prevent catastrophic industrial logistics gridlocks.

### 8.3 Limitations of Current Implementation
* **Memory Scalability**: In-memory hash sets scale as $O(b^d)$, hitting browser memory limitations on grids $> 15 \times 15$ with $> 5$ boxes.
* **Relaxation Deficiencies**: Manhattan heuristic ignores box-to-box collisions, requiring search to discover blockage dynamically.

---

## Chapter 9 — Conclusion & References

### 9.1 Summary of Conclusions
1. Informed heuristic guidance ($A^*$) is indispensable for mitigating exponential state explosion in PSPACE-complete grid puzzles.
2. Static corner deadlock branch pruning provides significant search space reduction (up to 71.5% vs BFS) with near-zero runtime overhead.
3. Strict mathematical proofs and empirical validations are essential when incorporating AI-assisted engineering suggestions.

### 9.2 Individual Team Member Contributions

* **Student 1 (Arslan Tahir - SAP ID: 47120)**:
  * *Function 1*: Implemented Breadth-First Search (`bfsSolve`) and canonical state serialization/transition engine (`serialize`, `neighbors`) in `src/game/solver.js`.
  * *Function 2*: Implemented Standard Informed A\* Search (`aStarSolve`, `boxToTargetHeuristic`, `MinHeap`) and formulated mathematical proofs of Manhattan heuristic admissibility and consistency.
* **Student 2 (Muhammad Aqeel - SAP ID: 56983)**:
  * *Function 1*: Designed and implemented static corner and wall deadlock detection engine (`isCornerDeadlock`, `isWallDeadlock`, `deadlock.js`) integrated into `aStarSolve(..., { pruneDeadlocks: true })`.
  * *Function 2*: Implemented Greedy Best-First Search (`greedySolve`) in `src/game/solver.js` and developed the automated multi-seed benchmark harness in `src/main.js`.

### 9.3 References (APA Format)
1. Culberson, J. (1999). *Sokoban is PSPACE-complete*. International Conference on Fun with Algorithms, 65–76.
2. Hart, P. E., Nilsson, N. J., & Raphael, B. (1968). A Formal Basis for the Heuristic Determination of Minimum Cost Paths. *IEEE Transactions on Systems Science and Cybernetics*, 4(2), 100–107.
3. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to Algorithms* (4th ed.). MIT Press.
4. Russell, S., & Norvig, P. (2020). *Artificial Intelligence: A Modern Approach* (4th ed.). Pearson.
