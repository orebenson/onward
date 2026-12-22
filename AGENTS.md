# Onward: start here

Onward is a portrait, mobile-first canvas RPG with no build step. This file is the entry point for every agent. `CLAUDE.md` only imports it.

## Resume work

Run this when the owner says "resume work on onward" or anything similar. Everything needed is in this repo and on GitHub, never in an old chat.

1. **Sync.** `git fetch origin --prune`, then start from `origin/main`.
2. **Read** [docs/STATUS.md](docs/STATUS.md) (what is next, paused and unanswered) and the matching rows in [docs/tickets.md](docs/tickets.md).
3. **Find interrupted work.** List open pull requests and `git branch -r --list 'origin/backup/*'`. A backup branch is live when its ticket is not Complete in `docs/tickets.md` on main and STATUS does not list it as a leftover. Read its handoff note with `git log -5 origin/backup/<ticket>`.
4. **Pick.** Finish live interrupted work first. If its last push is under an hour old, another agent may hold it, so take a different ticket. Otherwise take the first ready ticket in STATUS order. Ready means every ticket in its Requires column is Complete and nothing it needs is paused.
5. **Ask** only the open questions that block the picked ticket, together, with a recommendation each. While waiting, work on a ticket that is not blocked.
6. **Report** in a few lines: percentage, what you are resuming, what comes next. Then work.
7. **Loop** through the ticket cycle below until the owner says stop or every ready ticket is blocked on the owner.

## Ticket cycle

1. **Claim.** Branch from `origin/main` and push `backup/<ticket>` (for example `backup/reg-00`) before the first edit, with an empty claim commit.
2. **Build** the one outcome in the ticket row. Follow [how to take one ticket](docs/tickets.md#how-to-take-one-ticket).
3. **Checkpoint** after every step, and before any long test run or subagent wait. Commit even when broken, push to `backup/<ticket>`, and end the commit message with a handoff note:
   ```
   Done: what works
   Left: what remains
   Next: the exact next command or edit
   Unverified: what has not been tested
   ```
4. **Verify** with the ticket's proof and the [checks](#verify-before-saying-done).
5. **Record** in the same PR: mark the row Complete, update the counts and next list in STATUS, and move any answered question into Decided.
6. **Merge** latest main, rerun affected checks, open one PR for the ticket from `backup/<ticket>` and merge it. GitHub then deletes the branch. If your environment dictates another PR branch, use that and still checkpoint to `backup/<ticket>`.
7. **Tell the owner** the new percentage and anything they should look at.

An interruption can then cost one step at most. When the owner decides something in chat, write it into [docs/game-design.md](docs/game-design.md) and push it before acting on it. Write a new question into its Open section and STATUS rather than leaving it in chat.

To resume a backup branch, check it for conflict markers, merge latest main, then rerun all of the ticket's checks. Backup branches are unverified work.

## Subagents

- Use them for tickets that do not depend on each other. Give each its own git worktree, ticket branch and scratch folder.
- Use the model in the ticket's Model column. Without one, use Opus (or your strongest model) for timing, saves, balance and art, and Sonnet (or a faster one) for small, well-specified changes.
- Give each subagent the ticket ID, this file, its branch and the proof it must return. Each one claims and checkpoints like any agent.
- The lead merges one PR at a time and updates STATUS. Check a subagent's evidence before merging.

## Where things are

| Need | Read |
|---|---|
| What to do next, open questions, known issues | [docs/STATUS.md](docs/STATUS.md) |
| Tickets and their order | [docs/tickets.md](docs/tickets.md) |
| Any design decision | [docs/game-design.md](docs/game-design.md) |
| The plan behind a ticket | [REG](docs/plans/region-rework.md), [MUS](docs/plans/dungeon-music.md), [ART](docs/plans/enemy-art.md), [deferred endgame](docs/plans/endgame-expansion.md) |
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

- Run the scenarios for what you changed with `node tests/bot.mjs <names>`, and the full suite before merging a change to shared combat, saves or spawning.
- Serve the root over HTTP, load `index.html` at 390x844 and check the console for errors.
- Screenshot any visual change and look at it.
- Say plainly what was not tested.

### Git

- Merge as you go, one PR per ticket.
- Push to `backup/<ticket>` normally. The owner allows force-pushing a `backup/` branch when necessary, and no other branch. If a force push is blocked, continue on `backup/<ticket>-2`.
- Rebuild generated files (`rig/index.html`, manifests) after a merge. Never resolve them by picking a side.
- Cloud agents may be refused when deleting remote branches. List leftovers in STATUS for the owner.

### Progress

Progress is completed active tickets on main divided by all active tickets. Retired and deferred tickets do not count.

## Rigs are mandatory for visuals

Every new or changed game visual uses the shared rigs, including drafts and prototypes.

- **Characters, enemies, bosses, gear and animation.** Follow [the character rig guide](rig/AGENTS.md). Start from an active donor in `rig/characters/`, or the creature rig rules for other anatomy. Put new art into rig parts with pivots, layers and motion data. From `rig/`, run `python tools/assemble.py` and `python tools/validate.py` and commit the regenerated outputs. Preview in Rig Studio and in game.
- **Biomes, scenery, terrain and weather.** Follow [the world rig guide](world/README.md). Author data in `world/biomes/<id>/rig.json`, add reusable motifs to the shared renderer and register routes in `world/rig/master.json`. From `world/`, run `python3 tools/assemble.py` and commit the manifest. Check World Studio and the game, including biome transitions.
- **Combat visuals, moves, projectiles and impacts.** Use [weapon moves](src/game/weapon-moves.js), [combat logic](src/game/combat.js) and [shared effects](src/game/effects.js), staged from the active rigs. Keep Rig Studio's Moves preview on the same code by rebuilding it with `rig/tools/assemble.py`.

Reuse existing rigs, parts and effects first. If they cannot express a design, extend the shared workflow within the ticket's scope or flag the gap first. Flattened final art, separate renderers and fallback drawings are not accepted.
