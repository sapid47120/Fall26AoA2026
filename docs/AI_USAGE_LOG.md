# AI Usage Log & Critical Reflection Evidence

**Course:** Analysis of Algorithms (BSSE - Section SE4-1)  
**Instructor:** Mr. Muhammad Usman Sharif  
**Project:** Shove — Graph Search, Deadlock Pruning & Empirical Complexity Evaluation  
**Group Members:** Arslan Tahir (SAP ID: 47120), Muhammad Aqeel (SAP ID: 56983)  
**GitHub Repository:** https://github.com/sapid47120/Fall26AoA2026  

---

## 1. Instructor Required AI Usage Table (Task 1.D, Task 2.8, Section 7)

| No. | AI Tool | Purpose | Prompt / Question | AI Output Received | Student Action & Critical Evaluation |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | Antigravity AI (Gemini) | **Problem Exploration** | *"What computational complexity class does multi-box Sokoban belong to, and what algorithmic paradigms are best suited to solve it?"* | AI identified Sokoban as PSPACE-complete and suggested BFS for optimality and A* with heuristics. | **Accepted**: Verified against Culberson (1999) literature. Selected A* with Manhattan distance and BFS as the baseline comparison. |
| **2** | Antigravity AI (Gemini) | **Algorithm Selection** | *"Suggest an alternative algorithm to compare against optimal A\* that highlights the trade-off between speed and optimality."* | AI suggested implementing Greedy Best-First Search (evaluating $f(n) = h(n)$). | **Accepted**: Implemented `greedySolve()` in `solver.js`. Proved in benchmarks that it finds solutions 3x faster but yields 17 moves instead of optimal 12 moves. |
| **3** | Antigravity AI (Gemini) | **Testing / Test Cases** | *"Generate 5 edge-case scenarios for validating Sokoban graph search correctness and pruning."* | AI suggested: (1) Already solved board, (2) Open room swap, (3) Unsolvable corner, (4) Hard generated board, (5) Single box push. | **Modified**: Evaluated all 5. Discovered that AI forgot to test deadlock states where a target sits inside a corner. We created custom test case verifying corner cells with targets are *not* pruned. |
| **4** | Antigravity AI (Gemini) | **Complexity Verification** | *"Is the sum-of-min Manhattan distance heuristic strictly monotonic and consistent in Sokoban?"* | AI initially claimed Manhattan heuristic is trivially consistent without formal proof. | **Rejected / Corrected**: Student analyzed state transition step-cost $c(u, v) = 1$. Formulated our own proof showing $|h(u) - h(v)| \le 1$ holds because only one box shifts per push. |
| **5** | Antigravity AI (Gemini) | **Optimization Challenge** | *"Suggest ways to optimize A\* search tree exploration without altering path optimality."* | AI proposed: (1) Corner deadlock pruning, claiming a '60%–85% reduction across all levels'. | **Critically Evaluated**: Validated mathematically and implemented in `deadlock.js`. However, empirical tests proved the 85% claim was exaggerated for open rooms. Recorded actual reduction: 29.0% on Hard Seed 7. |

---

## 2. In-Depth Critical AI Evaluations (Rubric Task 1.D & Task 2.8)

### Case A: Useful AI Suggestion (Adopted)
* **AI Output**: Introducing Greedy Best-First Search (GBFS) alongside BFS and A*.
* **Why Useful**: The instructor's rubric (Task 2.7) requires an empirical comparison against an alternative algorithm showing clear trade-offs. GBFS allowed us to showcase how abandoning path cost $g(n)$ saves CPU time while degrading move optimality.

### Case B: Incomplete / Exaggerated AI Suggestion (Modified & Corrected)
* **AI Output**: Claiming that static deadlock pruning delivers "60%–85% state reduction across all Sokoban boards".
* **Student Verification**: We ran automated tests across easy, medium, and hard levels. On open boards with few internal walls, corner deadlocks alone gave 0% on trivial 1-box boards and 29.0% on Hard Seed 7.
* **Our Modification**: We retained the pruning algorithm because it is sound and cuts 219 dead states on Hard Seed 7, but corrected all documentation to cite only real, recorded benchmark figures.

### Case C: Flawed Mathematical Claim (Corrected by Students)
* **AI Output**: Stating that any admissible heuristic is automatically consistent in grid pathfinding.
* **Student Verification**: In general graphs, admissibility does not guarantee consistency (monotonicity). We independently derived the step-count proof:
  $$h(u) \le c(u, v) + h(v) \iff h(u) - h(v) \le 1$$
  proving consistency rigorously for our specific Sokoban implementation.

---

## 3. Human Responsibility & Integrity Statement
Every line of code, benchmark measurement, and complexity derivation submitted in this project was independently executed, verified, and understood by the team members. AI was utilized strictly as an advisory and analytical tool in accordance with university academic policies.
