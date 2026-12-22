# Onward: start here

Onward is a portrait, mobile-first canvas RPG with no build step. This file is the entry point for every agent. `CLAUDE.md` only imports it.

## Resume work

Run this when the owner says "resume work on onward" or anything similar. Everything needed is in this repo and on GitHub, never in an old chat.

Start tickets only when the owner asks for work to resume or names one. In a conversation about ideas, workflow or tidying up, do just that and leave the queue alone. If the owner says stop, stop subagents, push their work with a handoff note and wait.

1. **Sync.** `git fetch origin --prune`, then start from `origin/main`.
2. **Read** [docs/STATUS.md](docs/STATUS.md) and run `node tools/tickets.mjs`. It prints progress, ready tickets in order and interrupted work. Also list open pull requests.
3. **Pick.** A ready P0 ticket comes first. Then finish interrupted work. Read its handoff note with `git log -5 origin/feature/<ticket>`. If its last push is under an hour old, another agent may still hold it: check for a running session if you can, otherwise ask the owner, and take the next ticket meanwhile. Otherwise take the first ready ticket.
4. **Inbox.** If the [inbox](docs/tickets.md#inbox) holds ideas, offer the owner the [Q&A](#new-ideas-and-bugs) for them.
5. **Ask** only the open questions that block the picked ticket, together, with a recommendation each. While waiting, work on a ticket that is not blocked.
6. **Report** in a few lines: percentage, what you are resuming, what comes next. Then work.
7. **Loop** through the ticket cycle below until the owner says stop or every ready ticket is blocked on the owner.

## Ticket cycle

1. **Claim.** Branch from `origin/main` and push `feature/<ticket>` (for example `feature/reg-00`) before the first edit, with an empty claim commit.
2. **Build** the one outcome in the ticket row. Follow [how to take one ticket](docs/tickets.md#how-to-take-one-ticket).
3. **Checkpoint** after every step, and before any long test run or subagent wait. Commit even when broken, push to `feature/<ticket>`, and end the commit message with a handoff note:
   ```
   Done: what works
   Left: what remains
   Next: the exact next command or edit
   Unverified: what has not been tested
   ```
4. **Verify** with the ticket's proof and the [checks](#verify-before-saying-done).
5. **Record** in the same PR: mark the row Complete, run `node tools/tickets.mjs --write`, and move any answered question into Decided.
6. **Merge** latest main (`python3 tools/merge_main.py` settles the usual conflicts), run `node tools/test_all.mjs --changed` if main touched your files, open one PR for the ticket from `feature/<ticket>` and merge it. GitHub then deletes the branch. Always open the PR from the ticket branch: a PR from any other branch leaves this one behind, and cloud agents cannot delete it.
7. **Tell the owner** the new percentage and anything they should look at.

An interruption can then cost one step at most. When the owner decides something in chat, write it into [docs/game-design.md](docs/game-design.md) and push a checkpoint before acting on it. Write a new question into its Open section and STATUS rather than leaving it in chat.

To resume a ticket branch, check it for conflict markers, merge latest main, then rerun the ticket's checks. Unmerged branches are unverified work.

## Improve the process as you go

Owner, 2026-12-22: the dev process should keep improving itself.

- **Watch.** Check subagents' pushed branches and reports while they run. Note repeated work, recurring blockers, slow steps and wasted tokens.
- **Ask them.** End every subagent brief with: report any friction you hit that a script, doc line or test change would prevent.
- **Commit it.** A script anyone would want again goes in the repo (`tools/`, `rig/tools/` or `tests/`), never only in a scratch folder, with one line in [tools](#shared-tools) or the nearest README. Do it in the ticket that wrote it or a small PR before finishing.
- **Fix it.** When something costs time twice, automate it or document it in a small PR of its own, without waiting to be asked. Keep the fix smaller than what it saves, never weaken a check, and tell the owner in one line.
- **Scope.** This covers the workflow, tools and docs only. Game ideas still go through the [Q&A](#new-ideas-and-bugs); anything large becomes a ticket.

### Shared tools

Check these before writing a new script.

| Command | Does |
|---|---|
| `python3 tools/merge_main.py` | Merges main and settles the usual conflicts |
| `node tools/test_all.mjs --changed [scenario...]` | Runs the few tests a diff needs; no arguments runs the full suite in parallel |
| `node tools/stage.mjs <folder> 8300:ghoul,crypt_bat 10000:boss` | Phone screenshots of any foes or region boss at any metre |
| `python3 tools/region_report.py <raw.json> [from metre]` | Kill times, levels, deaths and boss tries from a `regions` bot run (`REGION_RAW`) |
| `node tools/tickets.mjs [--write]` | Progress and ready tickets; rebuilds STATUS |
| `node tools/tickets.mjs --done <ticket>` | Marks a row Complete and rebuilds STATUS |
| `tools/land.sh "Title" "Body"` | Opens a ready PR from the pushed branch and merges it |
| `python tools/draft.py <id> <folder>` (from `rig/`) | Builds and inspects a creature; `--record` saves your notes for the design gate |
| `node rig/tools/capture.mjs <id> <out.png>` | Phone sheet of an enemy or boss fighting in the game |

## New ideas and bugs

Do this automatically whenever the owner suggests a feature, change or design idea, even in passing or in the middle of other work.

1. **Capture.** Add it to the [inbox](docs/tickets.md#inbox) in the owner's words and merge that line as a small docs PR at once (from `feature/idea-<name>`, since a ticket's own branch name means work has started), so an interruption cannot lose it.
2. **Prepare.** Check the design doc and tickets for overlaps, conflicts with Decided and what the code already does. Look up what you can instead of asking.
3. **Question the owner interactively.** Use the harness's question tool (`AskUserQuestion` in Claude Code) or, without one, short numbered choices. Ask up to four at a time, with your recommendation first. Follow up until each point is settled:
   - what the player sees and feels, and why the owner wants it
   - the smallest version worth shipping, and what is left out
   - conflicts with existing decisions and which side wins
   - how to tell it is done
   - how much the owner wants it: do next (P0), soon (P1), no rush (P2), nice to have (P3) or after everything else (P4)
4. **Confirm.** Play back the result in a few lines. Record decisions in Decided and leftovers in Open.
5. **Create tickets.** Split it into rows that are each one PR and playable or testable alone, with priority, requirements, model and proof. A large feature also gets a plan in `docs/plans/`. Clear the inbox entry, run `node tools/tickets.mjs --write` and merge the docs.
6. **Tell the owner** the new IDs and where they landed in the order. Then return to the ticket you were on, unless the idea is P0.

If the owner is away or skips the questions, leave the idea in the inbox and carry on with other work.

**Bugs** and small changes with only one sensible reading skip the questions. Reproduce a bug if you can, add a `BUG-` row with a proposed priority and tell the owner. Fix it straight away only if it is P0 or part of your current ticket. When the owner reorders something, change its row and merge that the same way.

## Subagents

- Run at most two at once (owner, 2026-12-22), for example one region and one art ticket.
- Give each subagent one ticket (two if closely related), then start a fresh one. A long context is resent every step, so it costs more than a new agent reading the docs. Reuse an agent only for follow-ups on its own work.
- Use them for tickets that do not depend on each other. Give each its own git worktree, ticket branch and scratch folder.
- Use the model in the ticket's Model column. When writing a ticket, choose Opus (or the strongest model) for timing, saves, balance and art, and Sonnet (or a faster one) for small, well-specified changes. If you are a weaker model than the ticket names, hand it to a subagent on the right one.
- Give each subagent the ticket ID, this file, its branch and the proof it must return. Each one claims and checkpoints like any agent.
- The lead merges one PR at a time and reruns the ticket script. Check a subagent's evidence before merging.

## Where things are

| Need | Read |
|---|---|
| What to do next, open questions, known issues | [docs/STATUS.md](docs/STATUS.md) |
| Tickets, priority rules and the inbox | [docs/tickets.md](docs/tickets.md) |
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
- Balance runs: 12 seeds and only the bot heroes the ticket needs. Add more only if the result is borderline.
- Screenshot only a visual change, one sheet, and look at it.
- Say plainly what was not tested.
- The full suite (`node tools/test_all.mjs`) runs once on main after a batch of merges, in the background. Each real failure becomes a `BUG-` row.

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
