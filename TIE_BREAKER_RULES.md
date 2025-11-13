# Tie-Breaker Rules - Super Over

## Question: What happens if both teams score 49 runs in an 8-over match?

### Answer:

If both teams score **exactly 49 runs**, a **Super Over** is played to determine the winner.

### Super Over Rules:

1. **Format**: One over (6 legal balls) per side
2. **Batting Order**: The second innings batting team bats first in the Super Over
3. **Wickets**: Maximum 2 wickets per side (if 2 wickets fall, that side's innings ends)
4. **Winner Determination**:
   - Team with more runs in Super Over wins
   - If Super Over is also tied → Team with fewer wickets lost in Super Over wins
   - If still tied (same runs and wickets) → Match Drawn

### Current Implementation:

1. **Normal Match Completion**:
   - Target reached? → Second innings team wins
   - Target not reached? → First innings team wins
   - Scores equal? → Super Over triggered

2. **Super Over Process**:
   - First Super Over: Second innings batting team bats first
   - Second Super Over: Other team bats (chasing the first Super Over total)
   - After both Super Overs complete → Determine winner

### Example Scenarios:

**Scenario 1: Team A scores 49/3, Team B scores 49/5**
- Match tied → Super Over
- Team B bats first in Super Over (they batted second in main match)
- Team B scores 8/0 in Super Over
- Team A needs 9 runs to win
- Team A scores 7/1 in Super Over
- **Winner: Team B** (won Super Over by 1 run)

**Scenario 2: Both teams score 49/4**
- Match tied → Super Over
- Team B scores 10/0 in Super Over
- Team A scores 10/0 in Super Over
- **Result: Match Tied** (Super Over also tied with same wickets)

**Scenario 3: Team A scores 49/3, Team B scores 50/4**
- **Winner: Team B** (target reached, no Super Over needed)

**Scenario 4: Team A scores 49/3, Team B scores 48/4**
- **Winner: Team A** (target not reached, no Super Over needed)

