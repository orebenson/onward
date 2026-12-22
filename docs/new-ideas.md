# New ideas and bugs

Do this automatically whenever the owner suggests a feature, change or design idea, even in passing or in the middle of other work.

1. **Capture.** Add it to the [inbox](tickets.md#inbox) in the owner's words and merge that line as a small docs PR at once (from `feature/idea-<name>`, since a ticket's own branch name means work has started), so an interruption cannot lose it.
2. **Prepare.** Check the design doc and tickets for overlaps, conflicts with Decided and what the code already does. Look up what you can instead of asking.
3. **Question the owner interactively.** Use the harness's question tool (`AskUserQuestion` in Claude Code) or, without one, short numbered choices. Ask up to four at a time, with your recommendation first. Follow up until each point is settled:
   - what the player sees and feels, and why the owner wants it
   - the smallest version worth shipping, and what is left out
   - conflicts with existing decisions and which side wins
   - how to tell it is done
   - how much the owner wants it: do next (P0), soon (P1), no rush (P2), nice to have (P3) or after everything else (P4)
4. **Confirm.** Play back the result in a few lines. Record decisions in Decided and leftovers in Open.
5. **Create tickets.** Split it into rows that are each one PR and playable or testable alone, with priority, requirements, model and proof. Choose Sonnet (or a similar mid-priced model) by default, and Opus (or the strongest) only for timing, saves, balance and art. A large feature also gets a plan in `docs/plans/`. Clear the inbox entry, run `node tools/tickets.mjs --write` and merge the docs.
6. **Tell the owner** the new IDs and where they landed in the order. Then return to the ticket you were on, unless the idea is P0.

If the owner is away or skips the questions, leave the idea in the inbox and carry on with other work.

**Bugs** and small changes with only one sensible reading skip the questions. Reproduce a bug if you can, add a `BUG-` row with a proposed priority and tell the owner. Fix it straight away only if it is P0 or part of your current ticket. When the owner reorders something, change its row and merge that the same way.
