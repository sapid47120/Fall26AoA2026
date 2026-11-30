# University Student Final Submission Checklist

**Project:** Shove — Analysis of Algorithms CCP  
**Course:** Analysis of Algorithms (Mr. Muhammad Usman Sharif)  

Before submitting your files on the university portal or presenting in your viva, complete this short checklist.

---

## 1. Information to Confirm / Fill In (Search for `[STUDENT TO CONFIRM]` across `/docs/`)

- [ ] **Student 1 Name & Roll Number**: Fill in on [INSTRUCTOR_TEMPLATE.md](file:///c:/Users/windows%2010/Desktop/shove-main/docs/INSTRUCTOR_TEMPLATE.md), [REPORT.md](file:///c:/Users/windows%2010/Desktop/shove-main/docs/REPORT.md), [AI_USAGE_LOG.md](file:///c:/Users/windows%2010/Desktop/shove-main/docs/AI_USAGE_LOG.md), and [VIVA_DEFENSE_GUIDE.md](file:///c:/Users/windows%2010/Desktop/shove-main/docs/VIVA_DEFENSE_GUIDE.md).
- [ ] **Student 2 Name & Roll Number**: Fill in on the same documents.
- [ ] **Class Section**: Confirm your section (e.g., `BSSE Fall 2026 / Spring 2026, Section SE4-1`).
- [ ] **GitHub Repository URL**: Push this repository to GitHub as a public repo and paste the URL into Section 10 of `INSTRUCTOR_TEMPLATE.md` and the header of `REPORT.md`.

---

## 2. Verification & Build Confirmation (All Passed)

- [x] **243 passing tests** across 19 test files (`npm test`).
- [x] **100% test coverage** for statements, branches, functions, and lines (`npm run test:coverage`).
- [x] **Production build** completes cleanly in 588ms (`npm run build`).
- [x] **Live dev server** running at `http://localhost:5173/`.

---

## 3. Files Generated in Workspace for Submission

All required instructor documents are located in `c:\Users\windows 10\Desktop\shove-main\docs\`:

1. [INSTRUCTOR_TEMPLATE.md](file:///c:/Users/windows%2010/Desktop/shove-main/docs/INSTRUCTOR_TEMPLATE.md): Sir's exact 5-page CLO template filled with mathematical proofs, test case tables, and empirical measurements.
2. [REPORT.md](file:///c:/Users/windows%2010/Desktop/shove-main/docs/REPORT.md): Complete 9-chapter technical report matching Sir's 15-mark assessment rubric.
3. [AI_USAGE_LOG.md](file:///c:/Users/windows%2010/Desktop/shove-main/docs/AI_USAGE_LOG.md): Sir's required 5-column AI interaction log with critical student evaluations.
4. [ALGORITHMS_AND_FLOWCHARTS.md](file:///c:/Users/windows%2010/Desktop/shove-main/docs/ALGORITHMS_AND_FLOWCHARTS.md): Clear pseudocode and Mermaid flowchart for the search and deadlock engine.
5. [PRESENTATION_OUTLINE.md](file:///c:/Users/windows%2010/Desktop/shove-main/docs/PRESENTATION_OUTLINE.md): 7-slide presentation script designed for a 10-minute viva presentation.
6. [VIVA_DEFENSE_GUIDE.md](file:///c:/Users/windows%2010/Desktop/shove-main/docs/VIVA_DEFENSE_GUIDE.md): Q&A preparation guide covering all common cross-questioning topics.

---

## 4. Live Viva Demonstration Order (Rehearse with your browser at `http://localhost:5173/`)

1. Click **`Run BFS`**: Show Sir that it explores exhaustive concentric states.
2. Click **`Run A*`**: Point out how Manhattan distance guidance dramatically cuts explored states while keeping the same move count.
3. Check **`Highlight Deadlock Zones`** and click **`A* + Deadlock Pruned`**: Show the red corner danger zones and explain how branch pruning drops explored states even further.
4. Click **`Compare Solvers (Live Race)`**: Show all 4 rows in the table side-by-side, pointing out that Greedy is fast but suboptimal (extra moves).
5. Click **`Run Benchmark Suite`**: Highlight the automated empirical stats and dynamic visual comparison bars across Easy, Medium, and Hard puzzles.
