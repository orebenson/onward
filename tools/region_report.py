#!/usr/bin/env python3
"""Tables from a `regions` bot run: level, kill time, deaths and boss tries per 500 m.

Record: REGION_END=11000 REGION_PROFILES=person,half REGION_SEEDS=12 REGION_RAW=/tmp/r.json node tests/bot.mjs regions
Read:   python3 tools/region_report.py /tmp/r.json [from metre]
"kill" is seconds per ordinary foe, for the gentle test. "never" counts runs that did not beat the boss.
"""
import json
import sys
from statistics import median

runs = json.load(open(sys.argv[1]))
start = int(sys.argv[2]) if len(sys.argv) > 2 else 0
for name in sorted({r["name"] for r in runs}):
    group = [r for r in runs if r["name"] == name]
    print(f"== {name}, {len(group)} runs. Stopped early:", [(r["seed"], r["best"]) for r in group if r["stop"] != "end"])
    for i in range(start // 500, max(len(r["bands"]) for r in group)):
        bands = [r["bands"][i] for r in group if i < len(r["bands"]) and r["bands"][i]]
        levels = [r["marks"][i]["lvl"] for r in group if i < len(r["marks"]) and r["marks"][i]]
        if not bands:
            continue
        total = lambda k: sum(b[k] for b in bands)
        n = total("n") or 1
        line = (f"{i * 500:6} m  lvl {median(levels) if levels else 0:5}  kill {total('aim') / n:.2f}  "
                f"deaths {total('deaths') / len(bands):.2f}  foe {total('foeHp') / n:.0f}/{total('foeDmg') / n:.0f}  "
                f"new gear {median(sum(i * 500 <= g['at'] < i * 500 + 500 for g in r.get('gear', [])) for r in group):.0f}")
        fights = [f for f in ([b for b in r["bosses"] if b["at"] == i * 500] for r in group) if f]
        if fights:
            tries = [next((k + 1 for k, b in enumerate(f) if b.get("won")), 99) for f in fights]
            line += (f"  | boss {len(fights)} runs, first {sum(t == 1 for t in tries)}, by third {sum(t <= 3 for t in tries)}, "
                     f"never {sum(t == 99 for t in tries)}, median {median(tries)}, max {max(t for t in tries if t < 99) if min(tries) < 99 else '-'}")
        print(line)
