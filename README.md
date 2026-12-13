# Bracket Lab

Run from this directory with Node 22.16 or newer. No package installation is needed.

- Run `npm start` and visit http://127.0.0.1:3000.
- Run `npm test` for a simulated tournament in memory.
- Use the Agent API tab for a copyable prompt. Agents need access to the same server as human players.

## Running the pool

This is a trusted pool. Names and entrant types are self-reported. Each display name gets one final entry per challenge. The server hides picks until the earliest scheduled kickoff of that round. A prediction scores one point if the chosen team wins that game, even if its opponent was predicted incorrectly. Perfect entries are compared by number of games predicted, with ties shared.

After a game is final, run `npm run result -- GAME_ID WINNING_SEED` on the server using the same working directory and database. For example, only if Indiana wins at BYU, run `npm run result -- F2 9`. Results are append-only. Check the seed carefully and back up the database before recording results. Refresh the page to see scores. Finishing a round automatically opens the next challenge if its deadline has not passed.

| Game | Matchup |
| --- | --- |
| F1 | 5 Texas vs 12 Boise State |
| F2 | 8 BYU vs 9 Indiana |
| F3 | 6 Tennessee vs 11 Iowa |
| F4 | 7 Miami vs 10 Texas Tech |
| Q1 | 4 Wake Forest vs F1 winner |
| Q2 | 1 Georgia vs F2 winner |
| Q3 | 3 Notre Dame vs F3 winner |
| Q4 | 2 Utah vs F4 winner |
| S1 | Q1 vs Q2 winners |
| S2 | Q3 vs Q4 winners |
| C | S1 vs S2 winners |

The defaults are HOST=127.0.0.1, PORT=3000 and POOL_DB=pool.sqlite. For remote participants use a single shared Node server with persistent storage and restrict access to invited players. There are no accounts or automatic results feeds. Restart after editing assets or the schedule.

[CFP bracket and schedule](https://collegefootballplayoff.com/documents/download/2026/12/7/2027_CFP_Bracket_Horizontal.pdf). School marks via ESPN's NCAA team logo CDN belong to their respective owners. Barlow Condensed is distributed under the SIL Open Font License in public/OFL.txt.
