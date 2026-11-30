# Algorithmic Pseudocode & System Flowcharts

## 1. Algorithmic Pseudocode

### 1.1 Informed A* Search with Static Deadlock Branch Pruning
```text
Algorithm AStarDeadlockPrunedSolver(grid, startPlayer, startBoxes, targets)
Input: 
    grid: 2D array of grid cells (WALL, FLOOR)
    startPlayer: coordinate (r, c)
    startBoxes: array of box coordinates [(r_1, c_1), ...]
    targets: array of target coordinates [(r_t, c_t), ...]
Output:
    optimalPath: sequence of directional moves ['u', 'd', 'l', 'r'] or null

BEGIN
    // Step 1: Precompute static corner deadlock map
    deadlockMap ← IdentifyDeadlockCells(grid, targets)

    // Step 2: Initialize root state and priority queue
    rootState ← (player: startPlayer, boxes: Sort(startBoxes))
    frontier ← MinPriorityQueue ordered by f(s) = g(s) + h(s)
    visited ← HashSet()

    Insert(frontier, rootState, g = 0, f = ManhattanHeuristic(rootState.boxes, targets), path = [])
    Add(visited, HashState(rootState))

    // Step 3: Priority search loop
    WHILE frontier is not empty DO
        (currState, g, path) ← ExtractMin(frontier)

        // Goal Check
        IF IsSolved(currState.boxes, targets) THEN
            RETURN path
        END IF

        // Step 4: Expand orthogonal actions
        FOR EACH direction d IN [UP, DOWN, LEFT, RIGHT] DO
            nextPlayer ← currState.player + d

            IF grid[nextPlayer] == WALL THEN
                CONTINUE
            END IF

            // Case A: Box Push Action
            IF nextPlayer IN currState.boxes THEN
                boxDestination ← nextPlayer + d

                // Cannot push into wall or another box
                IF grid[boxDestination] == WALL OR boxDestination IN currState.boxes THEN
                    CONTINUE
                END IF

                // Deadlock Branch Pruning Check
                IF boxDestination IN deadlockMap AND boxDestination NOT IN targets THEN
                    CONTINUE // Soundly prune branch: crate can never escape corner
                END IF

                nextBoxes ← Sort(Replace(currState.boxes, nextPlayer, boxDestination))
            
            // Case B: Simple Player Walk Action
            ELSE
                nextBoxes ← currState.boxes
            END IF

            nextState ← (player: nextPlayer, boxes: nextBoxes)
            stateKey ← HashState(nextState)

            IF stateKey NOT IN visited THEN
                Add(visited, stateKey)
                newG ← g + 1
                newH ← ManhattanHeuristic(nextBoxes, targets)
                Insert(frontier, nextState, g = newG, f = newG + newH, path = path + [d])
            END IF
        END FOR
    END WHILE

    RETURN null // Unsolvable state graph
END
```

---

### 1.2 Corner Deadlock Identification Algorithm
```text
Algorithm IdentifyDeadlockCells(grid, targets)
Input: grid, targets
Output: set of unmovable deadlock coordinates

BEGIN
    deadlockSet ← HashSet()

    FOR r FROM 1 TO Height(grid) - 2 DO
        FOR c FROM 1 TO Width(grid) - 2 DO
            IF grid[r][c] == WALL OR (r, c) IN targets THEN
                CONTINUE
            END IF

            hasNorthWall ← (grid[r - 1][c] == WALL)
            hasSouthWall ← (grid[r + 1][c] == WALL)
            hasWestWall  ← (grid[r][c - 1] == WALL)
            hasEastWall  ← (grid[r][c + 1] == WALL)

            isVerticalBlocked   ← hasNorthWall OR hasSouthWall
            isHorizontalBlocked ← hasWestWall OR hasEastWall

            // Orthogonal wall intersection forms an irreversible corner
            IF isVerticalBlocked AND isHorizontalBlocked THEN
                Add(deadlockSet, (r, c))
            END IF
        END FOR
    END FOR

    RETURN deadlockSet
END
```

---

## 2. System Architecture & Flowchart (Mermaid)

```mermaid
flowchart TD
    Start([Start Search]) --> Precompute[Precompute Static Deadlock Zones]
    Precompute --> InitQueue[Initialize Min-Heap Frontier with Root State]
    InitQueue --> PopState{Frontier Empty?}

    PopState -- Yes --> NoSol([Return Null: No Solution Exists])
    PopState -- No --> Extract[Extract State u with Minimum f = g + h]

    Extract --> GoalCheck{All Boxes on Targets?}
    GoalCheck -- Yes --> ReturnPath([Return Optimal Move Path])
    GoalCheck -- No --> LoopActions[Iterate 4 Directions: Up, Down, Left, Right]

    LoopActions --> WallCheck{Player Hits Wall?}
    WallCheck -- Yes --> Discard[Skip Action]
    WallCheck -- No --> BoxCheck{Player Steps on Box?}

    BoxCheck -- Yes --> PushCheck{Box Destination Valid?}
    PushCheck -- No --> Discard
    PushCheck -- Yes --> DeadlockCheck{Box in Corner Deadlock & not on Target?}
    DeadlockCheck -- Yes --> PruneBranch[PRUNE BRANCH: Irreversible Dead State]
    DeadlockCheck -- No --> GenPushState[Construct Next State with Pushed Box]

    BoxCheck -- No --> GenWalkState[Construct Next State with Simple Walk]

    GenPushState --> HashCheck{State Already in Visited Set?}
    GenWalkState --> HashCheck

    HashCheck -- Yes --> Discard
    HashCheck -- No --> Enqueue[Add to Visited Set<br/>Calculate f = g + 1 + h<br/>Push to Min-Heap Frontier]

    Enqueue --> LoopActions
    Discard --> LoopActions
    PruneBranch --> LoopActions
    LoopActions -- All Directions Finished --> PopState
```
