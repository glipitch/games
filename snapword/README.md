# Little Clicks

Seven browser games with random puzzles, browser-local progress and spoiler-free results. These now form part of [games](https://glipitch.github.io/games/), alongside sudoku. The root collection gives every game an equal place in its navigation; these source files remain independently playable.

The six additions use `/play.html?game=<id>`:

| ID | Game | Mechanic |
| --- | --- | --- |
| shift | Shift | Reach a target through valid one-letter word changes. |
| quartet | Quartet | Group sixteen words into four connected sets. |
| weave | Weave | Trace four clued words through adjacent letter tiles. |
| flip | Flip | Turn all lights off by toggling a tile and its neighbours. |
| slide | Slide | Restore a solvable 3×3 sliding puzzle. |
| twentyfour | Twenty Four | Combine four numbers with arithmetic to make exactly 24. |

New games share an interface and save independently. New game creates a random puzzle; progress continues until the player replaces or completes it. Shift uses a curated dictionary, Quartet a curated category pool, and Weave a clue library. Flip uses a binary linear solver, Slide uses A* search, and Twenty Four uses exact rational arithmetic. These games can generate many different combinations; their finite word and category pools should continue to receive editorial review.

The root build script combines `dist` with Sudoku and the collection shell for GitHub Pages. Snapword uses a hand-edited library of 100 bridges, so content repeats. The generators retain legacy seed handling to keep old saves readable, but no calendar or mode choices appear in play. Expand and editorially review the library before a broad public launch. Local data has no account or cloud synchronisation.
