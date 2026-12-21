# Onward: engineering rules

Before generating or changing game visuals, follow the mandatory rig workflows in [AGENTS.md](AGENTS.md).

## Repo map (read this first)
- Serve the repository root over HTTP. For branch-based GitHub Pages use `main` and `/ (root)`.
- `index.html` loads `styles/game.css` and ordered classic scripts from `src/game/` without a build step. Preserve the script order. Design is in `docs/game-design.md`, rules in `docs/CLAUDE.md`.
- `rig/` is the character rig studio, served at `/rig/` separately from the game. Start with `rig/AGENTS.md` (how to build or edit a character), `README.md`, `OUTLINE.md`, `GODOT.md`. Data: `rig/*.json` (master, locks, scale, variants), per-character `characters/<id>/rig.json`. Tools: `tools/*.py` (run from `rig/`, Pillow required). Characters 01-18 are the purchased Tiny Style pack, archived under `rig/references/originals/`. Use only active donors in `rig/characters/` for new characters.
- `world/` contains World Studio and its renderer. See `world/README.md` for biome authoring.
- `docs/superpowers/specs/` holds design specs.
- The rig is wired into the game (hero, enemies, GEAR tab); see `docs/CLAUDE.md` "Rig wiring". Another agent edits `rig/` concurrently: keep changes there minimal.

Game rules and scope live in `docs/CLAUDE.md`. The single source of truth for design, open research questions and design tasks is `docs/game-design.md`. Read it for design context and add design research notes there. Read `docs/CLAUDE.md` for game rules and `rig/AGENTS.md` for rig-specific work. Do not copy design tasks into GitHub issues or duplicate these instructions here.

Engineering habits adapted from the Karpathy-derived CLAUDE.md (MIT), tuned for a single-page canvas game.

## 1. Think before coding
- State assumptions. If a request has more than one reasonable reading, say so and ask.
- Mention a simpler approach if one exists.

## 2. Simplicity first
- Write the minimum code that solves the request. Nothing speculative (fits "Super MVP").
- No abstractions for single-use code, no unrequested options.

## 3. Surgical changes
- Touch only what the task needs. Match the existing style of the affected files.
- Mention unrelated problems; do not fix them. Remove only orphans your own change created.

## 4. Goal-driven
- For multi-step work, state a short plan where each step has a check.

## 5. Verify before saying done
- Serve the repository root over HTTP and load `index.html` in a browser at 390x844 (portrait phone).
- Check the console for errors.
- Screenshot any visual change and look at it.

## 6. Keep the design doc in step
- Update `docs/game-design.md` with every change.
- Keep Decided, Proposed and Open separate.

## 7. Guardrails
- No new files, dependencies or build step without asking.
- Never hardcode secrets.
- Comments explain why, not what.
- Commit messages: short, bulleted.

## 8. Handoff and backups (owner, 2026-12-21)
Work can stop at any moment, so a fresh agent must be able to resume from GitHub alone.
- Start by reading "Current handoff" in `docs/game-design.md`.
- Each ticket in progress has a backup branch, `backup/<ticket>` (for example `backup/game-01b`). The owner has approved pushing these.
- Commit and push a checkpoint after each major step: `git push origin HEAD:backup/<ticket>`. Use a normal push first. The owner allows force-pushing a `backup/` branch when necessary (never any other branch). If a force push is blocked, use a new branch, `backup/<ticket>-2`, and list it in the handoff. Say in the commit message what is left and what is unverified.
- Backup branches are unverified work, never merge sources on their own. Finish, verify, then merge through one PR per ticket.
- To resume: `git fetch origin backup/<ticket>`, check it for conflict markers, merge latest `main`, then rerun all of the ticket's checks.
- After each merge, update "Current handoff" (progress, in progress, next, known issues), give the owner the percentage, and delete the merged backup branch.
- Progress is completed active tickets on `main` divided by all active tickets.
- Resolve generated files (`rig/index.html`, manifests) by rebuilding them, never by picking a side.
