# Delete rig/references/originals Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove `rig/references/originals/` (20 MB, 714 tracked files, 18 purchased reference characters) without breaking the rig tools.

**Architecture:** The rig tools read the folder in four places. Keep only the 36 hand masks in a small new folder, make the other tool uses independent of the folder, then delete the rest and update docs.

**Tech Stack:** Python 3 + Pillow (`rig/tools/*.py`), static HTML/JS viewer, no build step.

**Open decision (confirm before executing):** Keep hand masks in `rig/references/hand_masks/` (recommended), or delete everything and give each character its own hand mask (larger rewrite of `hands.py`, `author.py`, `validate.py`).

## Global Constraints

- Another agent edits `rig/` concurrently: keep changes minimal and rebase before pushing.
- No new dependencies or build step (CLAUDE.md).
- Commit messages: short, bulleted. Branch: `claude/clever-ramanujan-3y9cu2`.
- Update `docs/game-design.md` (Decided section) with the change.
- Git history keeps the art; no history rewrite without explicit approval.

## What depends on `originals/`

- `rig/tools/hands.py:6` reads `originals/<id>/parts/hand_{left,right}.png` (used by `author.py`, `validate.py`).
- `rig/tools/assemble.py:7,127` loads `originals/<donor>/assembled.png` as a lineup comparison image.
- `rig/tools/author.py:6` blocks reuse of the 18 IDs via `(archive/name).exists()`.
- `rig/tools/validate.py:18` asserts `originals/*/rig.json` IDs == first 18 `scales`; `:202` requires a hand template from those 18.
- Docs: `CLAUDE.md:8`, `rig/README.md` lines 13, 14, 49, `rig/AGENTS.md:7`.
- Nothing in `src/game/` or `index.html` references it.

### Task 1: Relocate hand masks

**Files:**
- Create: `rig/references/hand_masks/<id>/hand_left.png`, `hand_right.png` (18 ids)
- Modify: `rig/tools/hands.py`

- [ ] **Step 1:** Baseline: from `rig/`, run `python tools/validate.py` and `python tools/assemble.py`; both must pass.
- [ ] **Step 2:** `git mv` each `originals/<id>/parts/hand_{left,right}.png` to `hand_masks/<id>/`.
- [ ] **Step 3:** In `hands.py`, change `hand(template, side)` to read `root/'references'/'hand_masks'/template/('hand_'+side+'.png')`.
- [ ] **Step 4:** Run `python tools/validate.py`; expected: passes only after Task 3 (the folder assertion still reads `originals/`).
- [ ] **Step 5:** Commit.

### Task 2: Decouple assemble.py

**Files:** Modify `rig/tools/assemble.py`

- [ ] **Step 1:** Remove `archive` (line 7). At line 127, drop the `assembled.png` fallback so a donor outside `characters/` skips the comparison column instead of reading the archive.
- [ ] **Step 2:** Run `python tools/assemble.py`; expected: no errors, lineup and exports rebuild.
- [ ] **Step 3:** Commit.

### Task 3: Decouple author.py and validate.py

**Files:** Modify `rig/tools/author.py`, `rig/tools/validate.py`

- [ ] **Step 1:** `author.py:6`: replace `(archive/name).exists()` with `name in list(scales)[:18]`. Import or load `scales` the same way `validate.py` does.
- [ ] **Step 2:** `validate.py:18`: replace the glob assertion with a check that `hand_masks/` contains exactly the first 18 `scales` IDs.
- [ ] **Step 3:** Run `python tools/validate.py` and `python tools/assemble.py`; expected: both pass.
- [ ] **Step 4:** Commit.

### Task 4: Delete the archive and update docs

**Files:** Delete `rig/references/originals/`; modify `CLAUDE.md`, `rig/README.md`, `rig/AGENTS.md`, `docs/game-design.md`

- [ ] **Step 1:** `git rm -r rig/references/originals`.
- [ ] **Step 2:** Update doc references: `README.md` lines 13, 14, 49 and `AGENTS.md:7` now describe `references/hand_masks/`; `CLAUDE.md:8` drops the "archived under `rig/references/originals/`" wording.
- [ ] **Step 3:** Add a Decided entry to `docs/game-design.md`.
- [ ] **Step 4:** `grep -rIn "references/originals" --exclude-dir=.git .` returns nothing.
- [ ] **Step 5:** Commit.

### Task 5: Verify and ship

- [ ] **Step 1:** From `rig/`: `python tools/validate.py` and `python tools/assemble.py` pass.
- [ ] **Step 2:** Serve the repo root over HTTP; load `index.html` at 390x844 and `/rig/`; console has no errors; screenshot and inspect.
- [ ] **Step 3:** Fetch and rebase on `origin/main` (concurrent `rig/` edits), push, open a PR.

## Review Focus

- A new character authored from a donor still gets correct hands (hand mask path resolves).
- Reusing one of the 18 reserved IDs is still rejected by `author.py`.
- The lineup still renders when a donor has no archive image.
