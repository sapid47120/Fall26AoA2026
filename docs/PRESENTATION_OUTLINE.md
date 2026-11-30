# Presentation Slides & Speaking Script (5–7 Slides, 10 Minutes)

**Presentation Title:** Empirical Evaluation of Informed Graph Search & Deadlock Branch Pruning in Sokoban  
**Course:** Analysis of Algorithms (BSSE)  
**Instructor:** Mr. Muhammad Usman Sharif  
**Time Limit:** 10 minutes total (5 minutes per speaker)  

---

## Slide 1: Problem Identification & Real-World Motivation (Speaker 1)
* **Title:** Complex Computing Problem: Algorithmic Multi-Object Navigation
* **Key Bullet Points:**
  * **The Problem**: Pushing multiple movable crates onto targets in a grid under non-holonomic push constraints.
  * **Complexity Classification**: Mathematically proved **PSPACE-complete** (Culberson, 1999); state-space explodes combinatorially $O(R \cdot \binom{R}{k})$.
  * **Real-World Impact**: Automated fulfillment warehouses (Amazon Kiva AGVs), container harbor cranes, and micro-robotics path planning.
* **Speaking Script**:
  > *"Good morning, Sir. Our project investigates the complex computing problem of multi-body pathfinding under irreversible physical constraints, modeled through Sokoban. Unlike simple single-agent road pathfinding which runs in polynomial time, Sokoban is PSPACE-complete because crates can only be pushed, never pulled. A single wrong push into a corner permanently destroys solvability. This directly models industrial warehouse automated guided vehicles (AGVs) where deadlocks halt million-dollar supply chains."*

---

## Slide 2: CCP Requirements & Proposed Algorithmic Paradigms (Speaker 1)
* **Title:** Algorithmic Paradigms & System Formulation
* **Key Bullet Points:**
  * **Uninformed Baseline (BFS)**: Exhaustive search; guarantees shortest path but explores vast state trees.
  * **Informed Heuristic (A\*)**: Directs exploration via $f(n) = g(n) + h(n)$ using sum-of-min Manhattan distance.
  * **Branch Pruning Optimization**: Static corner-deadlock precomputation filtering dead branches prior to queue insertion.
  * **Alternative Paradigm (Greedy Best-First)**: Explores strictly by $f(n) = h(n)$ to demonstrate the speed vs. optimality trade-off.
* **Speaking Script**:
  > *"To solve this, we formulated and compared four distinct algorithmic paradigms: BFS as our uninformed baseline, A\* with a Manhattan distance heuristic, A\* with our custom static deadlock pruning filter, and Greedy Best-First Search. This allowed us to rigorously examine the trade-offs between execution speed, memory footprint, and mathematical path optimality."*

---

## Slide 3: Algorithm Design, Pseudocode & Flowchart (Speaker 2)
* **Title:** Algorithm Design: Informed A* with Deadlock Pruning
* **Key Bullet Points:**
  * **Evaluation Function**: $f(s) = g(s) + h(s)$ where $h(s) = \sum \min \|b_i - t_j\|_1$.
  * **Soundness Theorem**: Pushing a box into an orthogonal 2-wall corner with no target renders it permanently unmovable; reachability to goal is zero.
  * **Pruning Condition**: $O(1)$ coordinate lookup in precomputed deadlock hash set before constructing child state.
* **Speaking Script**:
  > *"Here is our core algorithmic architecture. Before the search begins, we perform a static scan of the board in O(R×C) time to identify corner traps. During search expansion, if an agent move pushes a box into a non-target corner, that branch is immediately pruned before heap insertion. This is mathematically sound because that box can never be pushed in two orthogonal directions, meaning it can never reach any target."*

---

## Slide 4: Working Implementation & Live Demonstration (Both Speakers)
* **Title:** Interactive Algorithm Analysis Lab
* **Key Bullet Points:**
  * Built inside the `Shove` web engine with 100% test coverage across 243 unit tests.
  * Live visual canvas highlighting active solution trails and red deadlock danger zones.
  * Multi-difficulty benchmark runner evaluating identical puzzle seeds across all 4 solvers.
* **Speaking Script**:
  > *"We now demonstrate our live Algorithm Analysis Lab. On screen, clicking 'Run BFS' explores concentric rings. Switching to 'Run A*' shows how Manhattan guidance draws the search directly toward targets. Checking 'Highlight Deadlock Zones' displays red warning markers on all dead corners, and 'Compare Solvers' races all 4 algorithms on this exact board state in real time."*

---

## Slide 5: Theoretical Complexity & Mathematical Proofs (Speaker 1)
* **Title:** Theoretical Time/Space Complexity & Admissibility Proof
* **Key Bullet Points:**
  * **BFS Complexity**: Time $O(b^d)$, Space $O(b^d)$, Average $\Theta(b^d)$.
  * **A\* Complexity**: Time $O(b^d)$, Best-case $\Omega(d)$, Average $\Theta(b^{d^*})$.
  * **Admissibility Proof**: Relaxing wall obstacles and box collisions proves $h(s) \le h^*(s)$ strictly holds.
  * **Consistency Proof**: $|h(u) - h(v)| \le 1 = c(u, v)$ satisfies monotonicity; closed nodes never reopen.
* **Speaking Script**:
  > *"We mathematically proved the admissibility and consistency of our heuristic. In the relaxed problem where walls and box collisions are ignored, the minimum pushes required equals the Manhattan distance. Reintroducing physical barriers can only increase pushes, proving h(s) is strictly less than or equal to h*(s). Furthermore, because each push shifts exactly one box by one unit, the heuristic changes by at most 1, satisfying the triangle inequality."*

---

## Slide 6: Empirical Results & Comparative Evaluation (Speaker 2)
* **Title:** Empirical Benchmark Results (Seed 7 Hard Level)
* **Key Bullet Points:**
  * **BFS**: 1,882 explored states | 36.50 ms | 12 moves (Optimal).
  * **Standard A\***: 755 explored states | 24.07 ms | 12 moves (59.9% state reduction).
  * **A\* + Deadlock Pruned**: 536 explored states | 14.01 ms | 12 moves (71.5% reduction vs BFS, 29.0% vs A\*).
  * **Greedy Best-First**: 240 explored states | 4.77 ms | 17 moves (Suboptimal: 5 extra moves).
* **Speaking Script**:
  > *"These are our actual empirical measurements on the Hard 9x9 benchmark level. Standard A\* cut explored states from 1,882 down to 755. Adding our deadlock pruning filter cut it further to 536 states—a total reduction of 71.5% compared to BFS, while retaining the exact 12-move optimal solution. Greedy Best-First was fastest at 4.77 ms, but it produced 17 moves, proving that greediness sacrifices optimality."*

---

## Slide 7: AI Critical Evaluation, Real-World Impact & Conclusion (Both)
* **Title:** AI Critical Reflection & Conclusion
* **Key Bullet Points:**
  * **Critical AI Evaluation**: Rejected AI's initial claim of '85% pruning across all boards' after empirical measurements proved it was 29% on open layouts.
  * **Energy & Industrial Impact**: Optimal path finding minimizes kilowatt-hour battery consumption across automated warehouse AGV fleets.
  * **Conclusion**: Combining informed heuristic guidance with domain-specific branch-and-bound pruning solves combinatorial graph search efficiently and optimally.
* **Speaking Script**:
  > *"In our AI reflection, we critically evaluated suggestions from Gemini. When AI claimed deadlock pruning achieves 85% reduction everywhere, our empirical benchmarks proved this was false for open rooms, teaching us to always verify AI claims with real data. In conclusion, informed graph search with sound branch pruning provides an optimal, scalable approach to multi-body navigation. Thank you, Sir. We are ready for your questions."*
