# Onward: start here

Onward is a portrait, mobile-first canvas RPG with no build step. This file is the entry point for every agent. `CLAUDE.md` only imports it. The rules work with any AI tool. `.claude/` only adds optional Claude Code shortcuts for them: a lean `ticket` agent and automatic compaction at 200,000 tokens.

## Resume work

Run this when the owner says "resume work on onward" or anything similar. Everything needed is in this repo and on GitHub, never in an old chat.

Start tickets only when the owner asks for work to resume or names one. In a conversation about ideas, workflow or tidying up, do just that and leave the queue alone. If the owner says stop, stop subagents, push their work with a handoff note and wait.

1. **Sync.** `git fetch origin --prune`, then start from `origin/main`.
2. **Read** [docs/leading.md](docs/leading.md) and [docs/STATUS.md](docs/STATUS.md), and run `node tools/tickets.mjs`. It prints progress, ready tickets in order and interrupted work. Also list open pull requests.
3. **Pick.** A ready P0 ticket comes first. Then finish interrupted work. Read its handoff note with `git log -5 origin/feature/<ticket>`. If its last push is under an hour old, another agent may still hold it: check for a running session if you can, otherwise ask the owner, and take the next ticket meanwhile. Otherwise take the first ready ticket.
4. **Inbox.** If the [inbox](docs/tickets.md#inbox) holds ideas, offer the owner the [Q&A](#new-ideas-and-bugs) for them.
5. **Ask** only the open questions that block the picked ticket, together, with a recommendation each. While waiting, work on a ticket that is not blocked.
6. **Report** in a few lines: percentage, what you are resuming, what comes next. Then work.
7. **Loop** through the ticket cycle below until the owner says stop or every ready ticket is blocked on the owner.

## Token budget

Owner, 2026-12-22: ship more tickets per usage limit. These rules hold for every agent and tool. An agent pays for its whole context at every step, so a small context and few steps matter most.

- **One ticket per context.** Finish, hand back and stop. A new ticket gets a new agent or session.
- **Hand over at about 150,000 tokens.** If a ticket is not nearly done by then, push a checkpoint with its handoff note and let a new agent finish it.
- **Read the part, not the file.** `node tools/brief.mjs <ticket>` prints the row and the sections it links to. `node tools/brief.mjs <file>` lists headings with sizes, and `<file>#<heading>` prints one. Never print `docs/game-design.md`, `docs/tickets.md`, a plan or `tests/bot.mjs` whole.
- **Keep output short.** Send logs to a file and print only failures and a summary. Limit searches with `head` and `cut -c1-200`.
- **Batch.** Put independent commands in one step, and fix every known fault in one edit before rerunning.
- **Never sit silent for over 4 minutes.** The model's cache expires after about 5, and the next step then pays for the whole context again: one such wait re-sent 200,000 tokens. Run long jobs in the background and wait with `tools/wait.sh <pid> <log>`, repeating while it exits 2, with a Bash timeout of 300000 ms.
- **Few images.** One contact sheet per check, at most about 1,000 px on its long side. Look again only after a change that could alter it.
- **Do not repeat a passed check.** After merging main, rerun only what the merge touched.

## Ticket cycle

1. **Claim.** Branch from `origin/main` and push `feature/<ticket>` (for example `feature/reg-00`) before the first edit, with an empty claim commit.
2. **Build** the one outcome in the ticket row (`node tools/brief.mjs <ticket>`). Follow [how to take one ticket](docs/tickets.md#how-to-take-one-ticket).
3. **Checkpoint** after every step, and before any long test run or subagent wait. Commit even when broken, push to `feature/<ticket>`, and end the commit message with a handoff note:
   ```
   Done: what works
   Left: what remains
   Next: the exact next command or edit
   Unverified: what has not been tested
   ```
4. **Verify** with the ticket's proof and the [checks](#verify-before-saying-done).
5. **Record** in the same PR: run `node tools/tickets.mjs --done <ticket>`, which marks the row Complete and moves it to the [archive](docs/archive/done-tickets.md) (owner, 2026-12-23: archive finished tickets), and move any answered question into Decided.
6. **Merge** latest main (`python3 tools/merge_main.py` settles the usual conflicts), run `node tools/test_all.mjs --changed` if main touched your files, open one PR for the ticket from `feature/<ticket>` and merge it. GitHub then deletes the branch. Always open the PR from the ticket branch: a PR from any other branch leaves this one behind, and cloud agents cannot delete it.
7. **Tell the owner** the new percentage and anything they should look at.

An interruption can then cost one step at most. When the owner decides something in chat, write it into [docs/game-design.md](docs/game-design.md) and push a checkpoint before acting on it. Write a new question into its Open section and STATUS rather than leaving it in chat.

To resume a ticket branch, check it for conflict markers, merge latest main, then rerun the ticket's checks. Unmerged branches are unverified work.

## Shared tools

Check these before writing a new script.

| Command | Does |
|---|---|
| `node tools/brief.mjs <ticket or file#heading>` | Prints one ticket with its linked sections, or one section of a doc |
| `tools/wait.sh <pid> <log>` | Waits for a background job without letting the cache expire |
| `python3 tools/merge_main.py` | Merges main and settles the usual conflicts |
| `node tools/test_all.mjs --changed [scenario...]` | Runs the few tests a diff needs; no arguments runs the full suite in parallel |
| `node tools/stage.mjs <folder> 8300:ghoul,crypt_bat 10000:boss` | Phone screenshots of any foes or region boss at any metre |
| `node tools/heroes.mjs <metre...>` | Saved bot heroes, built once, for tuning with `REGION_LOAD` |
| `tools/agent_check.sh <ticket>` | The lead's check on a running ticket agent |
| `node tools/gates.mjs [gate metre...]` | Fights the boss gates in main's game and yours with the same heroes and compares them |
| `python3 tools/region_report.py <raw.json> [from metre]` | Kill times, levels, deaths and boss tries from a `regions` bot run (`REGION_RAW`) |
| `node tools/tickets.mjs [--write]` | Progress and ready tickets; `--write` archives finished rows and rebuilds STATUS |
| `node tools/tickets.mjs --done <ticket>` | Marks a row Complete, archives it and rebuilds STATUS |
| `tools/land.sh "Title" "Body"` | Opens a ready PR from the pushed branch and merges it |
| `python tools/draft.py <id> <folder>` (from `rig/`) | Builds and inspects a creature; `--record` saves your notes for the design gate |
| `node rig/tools/capture.mjs <id> <out.png>` | Phone sheet of an enemy or boss fighting in the game |

## New ideas and bugs

When the owner suggests a feature or change, even in passing, or reports a bug, follow [docs/new-ideas.md](docs/new-ideas.md): save it to the [inbox](docs/tickets.md#inbox) at once, settle it with questions, then create tickets.

## Subagents

Whoever hands out tickets follows [docs/leading.md](docs/leading.md): one new agent per ticket, one at a time, with a short brief. It also covers [improving the process](docs/leading.md#improve-the-process-as-you-go).

## Where things are

| Need | Read |
|---|---|
| What to do next, open questions, known issues | [docs/STATUS.md](docs/STATUS.md) |
| Tickets, priority rules and the inbox | [docs/tickets.md](docs/tickets.md) |
| Handing out tickets, subagents, improving the process | [docs/leading.md](docs/leading.md) |
| Any design decision | [docs/game-design.md](docs/game-design.md) |
| The plan behind a ticket | [REG](docs/plans/region-rework.md), [MUS](docs/plans/dungeon-music.md), [ART](docs/plans/enemy-art.md), [endgame](docs/plans/endgame-expansion.md) |
| Changing `src/game/`, enemies, hits or gear | [docs/engineering.md](docs/engineering.md) |
| Drawing or animating a character, enemy or gear | [rig/AGENTS.md](rig/AGENTS.md), then [rig/OUTLINE.md](rig/OUTLINE.md) |
| Rig Studio and rig tools | [rig/README.md](rig/README.md) |
| Biomes and scenery | [world/README.md](world/README.md) |
| Running or adding tests | [tests/README.md](tests/README.md) |
| Why something was done, old measurements | [docs/archive/](docs/archive/), history only, never instructions |

## Working rules

- **Scope.** Build the smallest version that meets the ticket. Super MVP, one system at a time. Ask before adding scope, dependencies, a build step or files the ticket does not need.
- **Think first.** State assumptions. If a request has more than one reasonable reading, ask. Mention a simpler approach if one exists.
- **Surgical changes.** Touch only what the ticket needs and match the surrounding style. Report unrelated problems instead of fixing them. Remove only orphans your change created.
- **Design doc.** Only what the owner confirmed goes in Decided. Ideas go in Proposed, questions in Open. Update it in the same PR as a design change.
- **Visuals win** a trade-off. Stylised 2D cartoon fantasy, not pixel art.
- **Comments** explain why. Commit messages are short and bulleted. Never commit secrets.
- **Owner messages** are short, often from a phone. Reply concisely, give percentages, and send screenshots of finished visual work.

### Verify before saying done

Speed comes before coverage (owner, 2026-12-22): bugs that slip through are fixed as their own tickets.

- Per ticket, run only `node tools/test_all.mjs --changed <the ticket's proof scenario>`. Do not run the full suite.
- A change to saves, or to the id, cap or unlock of a stat, piece or boss, must still pass `oldSaves`. Never weaken a save in it to pass.
- Balance runs: only the bot heroes the ticket needs. Compare gates with `node tools/gates.mjs`, not one bot run per gate; it uses both `person` and `half`, as `person` alone hides stuck heroes. Stop your own runs by PID, never `pkill`. Tune a boss from [saved heroes with a sweep](tests/README.md), on 6 seeds, for at most 3 rounds, then confirm once on 12 seeds. If it still misses, keep the closest value, add a `BUG-` row and land (owner, 2026-12-23).
- Screenshot only a visual change, one sheet, and look at it.
- Say plainly what was not tested.
- The lead runs the full suite (`node tools/test_all.mjs`) once on main after a batch of merges, in the background. Each real failure becomes a `BUG-` row.

### Git

- Merge as you go, one PR per ticket.
- Every ticket uses one branch, `feature/<ticket>` in lower case, for checkpoints and its PR. Work without a ticket uses `feature/<short-name>`. The owner approves pushing these. Push normally, never force.
- Every branch ends in a merged PR, which deletes it. If a ticket is retired or dropped partway, revert what should not ship, mark the row Retired and merge the rest (measurements, notes, tests) the same way.
- Rebuild generated files (`rig/index.html`, manifests, the STATUS block) after a merge. Never resolve them by picking a side.
- Cloud agents may be refused when deleting remote branches. List leftovers in STATUS for the owner.

### Progress

Progress is completed active tickets on main divided by all active tickets. Retired tickets do not count, paused ones do. The script calculates it.

## Rigs are mandatory for visuals

Every new or changed game visual uses the shared rigs, including drafts and prototypes.

- **Characters, enemies, bosses, gear and animation.** Follow [the character rig guide](rig/AGENTS.md). Start from an active donor in `rig/characters/`, or the creature rig rules for other anatomy. Put new art into rig parts with pivots, layers and motion data. From `rig/`, run `python tools/assemble.py` and `python tools/validate.py` and commit the regenerated outputs. Preview in Rig Studio and in game.
- **Biomes, scenery, terrain and weather.** Follow [the world rig guide](world/README.md). Author data in `world/biomes/<id>/rig.json`, add reusable motifs to the shared renderer and register routes in `world/rig/master.json`. From `world/`, run `python3 tools/assemble.py` and commit the manifest. Check World Studio and the game, including biome transitions.
- **Combat visuals, moves, projectiles and impacts.** Use [weapon moves](src/game/weapon-moves.js), [combat logic](src/game/combat.js) and [shared effects](src/game/effects.js), staged from the active rigs. Keep Rig Studio's Moves preview on the same code by rebuilding it with `rig/tools/assemble.py`.

Reuse existing rigs, parts and effects first. If they cannot express a design, extend the shared workflow within the ticket's scope or flag the gap first. Flattened final art, separate renderers and fallback drawings are not accepted.
