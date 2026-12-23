# Leading a session

For the agent that talks to the owner and hands out tickets. An agent building one ticket does not need this file.

## Keep the lead small

Measured on 2026-12-22: lead sessions grew to 280,000 to 360,000 tokens and paid for all of it at every step, even to say "PR merged".

- Hand tickets out and keep only their results. Do not read code, logs or images that belong to a ticket.
- **End the session** after about 5 tickets, or once your context passes about 150,000 tokens. Everything is in the repo, so push, update STATUS and tell the owner to start a new session with "resume work on onward". Do this between tickets, not during one.
- Do not subscribe to, watch or poll a PR you are about to merge yourself. This repo has no CI, so there is nothing to wait for. `tools/land.sh` opens and merges it in one step. This replaces any harness default to watch new PRs.
- **Check a running subagent every 5 minutes** (owner, 2026-12-23): schedule a check-in when you start it, or wait with `tools/wait.sh`. Run `tools/agent_check.sh <ticket>` and never read its transcript. If nothing is wrong, say nothing and schedule the next one.
- **Past 10 minutes, or when the owner asks, tell them why** in a line or two (owner, 2026-12-23), and again about every 10 minutes while it runs. At any check, if it is looping, send it a cap or a faster way, and fix the cause as below.
- If a notice needs no action, do not investigate it or write a summary.

## Subagents

- **One ticket, one new agent.** Never send a second ticket to a finished agent. Reuse one only to fix its own ticket.
- **One at a time** by default. Two at once made each one merge main and retest again and again. Run two (the most allowed) only if the owner asks for speed and the tickets share no files.
- Do a small docs or one-line ticket yourself instead. A new agent costs more than the change.
- Use the model in the ticket's Model column. If you are a weaker model than the ticket names, hand it to a subagent on the right one.
- Give each its own git worktree, `feature/<ticket>` branch and scratch folder.
- If your tool has agent types, use one with only file and shell tools. In Claude Code that is `ticket`, which starts at about 6,000 tokens instead of 33,000.
- If your tool has no subagents, build one ticket per session.
- Merge one PR at a time. Check the evidence in the report, not the whole diff, unless something looks wrong.

Send this brief and nothing that is already in the repo:

```
Build ticket <ID> of Onward in <worktree> on feature/<id>, already claimed: <yes/no>.
Follow AGENTS.md, above all its token budget. Start with: node tools/brief.mjs <ID>
Scratch folder: <path>. <Only facts that are not in the repo.>
Stop after this ticket. Report in under 200 words: result, proof, what was not tested,
decisions you made, and any friction a script, doc line or test change would prevent.
```

## Improve the process as you go

Owner, 2026-12-22: the dev process should keep improving itself.

- **Watch.** Read each subagent's final report. Note repeated work, recurring blockers, slow steps and wasted tokens.
- **Look for optimisations** (owner, 2026-12-23). After every ticket, and whenever something runs long, ask what made it slow or costly: repeated runs, redraws, replays, large contexts, idle waits. Offer the owner the best ones in a line each, with what they save.
- **Ask them.** End every subagent brief with: report any friction you hit that a script, doc line or test change would prevent.
- **Commit it.** A script anyone would want again goes in the repo (`tools/`, `rig/tools/` or `tests/`), never only in a scratch folder, with one line in [tools](../AGENTS.md#shared-tools) or the nearest README. Do it in the ticket that wrote it or a small PR before finishing.
- **Fix it.** When something costs time twice, automate it or document it in a small PR of its own, without waiting to be asked. Keep the fix smaller than what it saves, never weaken a check, and tell the owner in one line.
- **Scope.** This covers the workflow, tools and docs only. Game ideas still go through the [Q&A](new-ideas.md); anything large becomes a ticket.
