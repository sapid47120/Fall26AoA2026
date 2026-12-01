# University Viva Voce & Cross-Questioning Defense Guide

**Course:** Analysis of Algorithms  
**Instructor:** Mr. Muhammad Usman Sharif  
**Project:** Shove — Graph Search, Deadlock Pruning & Heuristic Optimality  

This guide provides simple, confident answers to every question Sir is likely to ask during your viva. Read and rehearse these answers together.

---

## 1. Algorithmic Theory & Paradigms

### Q1: "Why did you use A* instead of Dijkstra or BFS?"
* **Answer**: *"BFS and Dijkstra are uninformed algorithms. In a grid where all step costs are equal ($c = 1$), Dijkstra is identical to BFS. BFS explores uniformly in all directions like an expanding circle, causing exponential state growth ($O(b^d)$). $A^*$ uses an evaluation function $f(n) = g(n) + h(n)$ where $h(n)$ estimates distance to the target. This guides search towards the goal, reducing explored states by up to 60% on our hard benchmark level while guaranteeing the exact same shortest path."*

### Q2: "What is your heuristic, and is it admissible and consistent?"
* **Answer**: *"Our heuristic is the sum of minimum Manhattan distances from each box to its nearest destination: $h(s) = \sum \min \|b_i - t_j\|_1$.*
  * *It is **admissible** because in the relaxed problem without walls or box collisions, moving a box to a target requires at least its Manhattan distance. Adding real obstacles can only increase moves, so $h(s) \le h^*(s)$ always holds.*
  * *It is **consistent (monotonic)** because one move changes at most one box coordinate by 1 unit. Therefore, $|h(u) - h(v)| \le 1$. Since edge cost $c(u, v) = 1$, the triangle inequality $h(u) \le 1 + h(v)$ holds. This guarantees that $A^*$ never has to reopen closed nodes."*

### Q3: "What is Greedy Best-First Search, and why does it give a longer path?"
* **Answer**: *"Greedy Best-First orders the priority queue strictly by $f(n) = h(n)$, completely ignoring the cost accumulated so far $g(n)$. It runs very quickly because it rushes toward whichever box looks closest to a target, but it gets fooled into local minima. In our Hard Seed 7 benchmark, Greedy finished in just 4.77 ms, but it produced a 17-move path instead of the optimal 12-move path."*

---

## 2. Deadlock Detection & Optimization

### Q4: "How does your deadlock pruning work, and why is it safe?"
* **Answer**: *"Before starting search, we scan the board for corners formed by two adjacent walls where no target exists. If an agent move pushes a box into one of these corner cells, our solver prunes that branch immediately without adding it to the queue.*
  * *It is **safe (sound)** because once a box enters a non-target corner, it can never be pulled out, and pushing it in either wall direction is blocked. Since the box can never reach any target, that entire state branch has zero solutions. Pruning it throws away zero valid solutions."*

### Q5: "How much did deadlock pruning actually improve performance?"
* **Answer**: *"On our Hard benchmark (Seed 7), standard $A^*$ explored 755 states. With deadlock pruning enabled, it explored only 536 states—a **29.0% reduction** over standard $A^*$ and a **71.5% reduction** over BFS. On trivial 1-move boards, the reduction is 0% because the box never approaches a dead corner."*

---

## 3. Complexity & Data Structures

### Q6: "What is the time and space complexity of your algorithm?"
* **Answer**:
  * *"**Time Complexity**: In the worst case, it is $O(b^d)$ or $O(R \cdot \binom{R}{k})$ where $R$ is reachable floor cells and $k$ is the number of boxes. On average, $A^*$ explores $\Theta(b^{d^*})$ where $d^* < d$ because the heuristic prunes subtrees with high estimated cost.*
  * ***Space Complexity**: It is $O(V)$ where $V$ is the number of unique states stored in our hash set and priority queue. In our implementation, each state stores the player coordinate and a sorted tuple of box coordinates."*

### Q7: "How do you represent a state and prevent infinite loops?"
* **Answer**: *"We represent a state as the player's $(r, c)$ coordinate combined with a sorted array of box coordinates: `${player.r},${player.c}|${b1.r},${b1.c};${b2.r},${b2.c}`. Sorting the box coordinates ensures that identical configurations with different internal box indexing map to the exact same hash string. We store visited hashes in a native JavaScript `Set`, giving $O(1)$ lookup time to discard previously explored states."*

---

## 4. AI Critical Evaluation & Integrity

### Q8: "How did you use AI, and did AI make any mistakes?"
* **Answer**: *"We used Antigravity AI for brainstorming paradigms, exploring test cases, and outlining optimizations. However, we critically verified every claim:*
  * *When AI claimed deadlock pruning delivers an '85% state reduction across all levels', we tested it empirically and found it was exaggerated—open rooms only achieved 29% reduction.*
  * *When AI initially stated that any admissible heuristic is automatically consistent, we caught the error and formulated our own formal step-count proof using the Manhattan norm triangle inequality.*
  * *All final code, unit tests (243 passing), and benchmark measurements were executed and verified by us."*

---

## 5. Teamwork & Individual Contributions

### Partner 1 (Arslan Tahir - SAP ID: 47120):
* *"My primary algorithmic responsibilities were implementing the Breadth-First Search baseline (`bfsSolve`), the canonical state transition engine (`serialize`, `neighbors`), and the Standard Informed $A^*$ solver (`aStarSolve`, `MinHeap`, `boxToTargetHeuristic`), along with mathematically proving the admissibility and consistency of the Manhattan heuristic."*

### Partner 2 (Muhammad Aqeel - SAP ID: 56983):
* *"My primary algorithmic responsibilities were designing the static corner and wall deadlock detection engine (`deadlock.js`) integrated into $A^*$ (`pruneDeadlocks: true`) to soundly prune unsolvable subtrees, and implementing the Greedy Best-First solver (`greedySolve`) and multi-seed empirical benchmark suite."*
