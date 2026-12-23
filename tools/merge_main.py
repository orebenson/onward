#!/usr/bin/env python3
"""Merge main into the current ticket branch and settle the conflicts that recur.

Usage: python3 tools/merge_main.py [ref]   (default origin/main; run `git fetch` first)

Settles docs/STATUS.md, docs/tickets.md rows and generated rig/world files, rebuilds them
and stages everything. It never commits. Any other conflict is listed for you (exit 2).
"""
import re
import subprocess
import sys

GENERATED = re.compile(r"^(rig/index\.html|(rig|world)/.*manifest[^/]*)$")
HUNK = re.compile(r"^<<<<<<< [^\n]*\n(.*?)^=======\n(.*?)^>>>>>>> [^\n]*\n", re.S | re.M)


def run(*args, cwd=None, check=True):
    return subprocess.run(args, cwd=cwd, check=check, text=True, capture_output=True)


def rows(match):
    """Union of both sides' ticket rows; a Complete row beats an open one."""
    ours, theirs = (match.group(i).splitlines(True) for i in (1, 2))
    key = lambda line: line.split("|")[1].strip() if line.startswith("|") else line
    other = {key(line): line for line in theirs}
    out = []
    for line in ours:
        match_ = other.pop(key(line), None)
        done = match_ and "| Complete |" in match_ and "| Complete |" not in line
        out.append(match_ if done else line)
    return "".join(out + [line for line in theirs if key(line) in other])


def resolve(path, pick):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    with open(path, "w", encoding="utf-8") as f:
        f.write(HUNK.sub(pick, text))
    run("git", "add", path)


def main():
    root = run("git", "rev-parse", "--show-toplevel").stdout.strip()
    ref = sys.argv[1] if len(sys.argv) > 1 else "origin/main"
    git = lambda *a, **k: run("git", *a, cwd=root, **k)
    if git("status", "--porcelain", "--untracked-files=no").stdout:
        sys.exit("Commit your changes first.")
    merge = git("merge", "--no-commit", "--no-ff", ref, check=False)
    conflicts = git("diff", "--name-only", "--diff-filter=U").stdout.split()
    if merge.returncode and not conflicts:
        sys.exit(merge.stderr or merge.stdout)
    archive = "docs/archive/done-tickets.md"
    left = []
    # The archive first: a row that either side moved there must not come back to the live list.
    for path in sorted(conflicts, key=lambda p: p != archive):
        full = f"{root}/{path}"
        if path == archive:
            resolve(full, rows)
        elif path == "docs/tickets.md":
            with open(f"{root}/{archive}", encoding="utf-8") as f:
                gone = {l.split("|")[1].strip() for l in f if l.startswith("| ")} - {"ID"}
            resolve(full, lambda m: "".join(
                l for l in rows(m).splitlines(True) if not (l.startswith("| ") and l.split("|")[1].strip() in gone)))
        elif path == "docs/STATUS.md":
            resolve(full, lambda m: m.group(2))  # main's lines; the block is regenerated below
        elif GENERATED.match(path):
            git("checkout", "--theirs", path)  # rebuilt below
            git("add", path)
        else:
            left.append(path)
    if left:
        print("Resolve these by hand, then rerun the assemblers and tools/tickets.mjs --write:")
        print("\n".join(f"  {p}" for p in left))
        sys.exit(2)
    run(sys.executable, "tools/assemble.py", cwd=f"{root}/rig")
    run(sys.executable, "tools/assemble.py", cwd=f"{root}/world")
    run("node", "tools/tickets.mjs", "--write", cwd=root)
    git("add", "-u")
    print("Merged and rebuilt. Run your scenarios, then commit.")
    if "docs/STATUS.md" in conflicts:
        print("STATUS.md conflicted: check your hand-written lines survived.")


if __name__ == "__main__":
    main()
