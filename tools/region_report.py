#!/usr/bin/env python3
"""Tables from a `regions` bot run: level, kill time, deaths and boss tries per 500 m.

Record: REGION_END=11000 REGION_PROFILES=person,half REGION_SEEDS=12 REGION_RAW=/tmp/r.json node tests/bot.mjs regions
Read:   python3 tools/region_report.py /tmp/r.json [from metre]
        A raw file from saved heroes (REGION_LOAD, with REGION_SWEEP or REGION_REPEATS) prints one line per boss, strength and profile instead:
        "each" is every hero's median tries, "worst" the most tries any fight took. Fights never won count as "never" and as 99 tries.
        "by repeat" is the median over the heroes in each repeat: how far one full run can stray by chance.
"kill" is seconds per ordinary foe, for the gentle test. "never" counts runs that did not beat the boss.
"""
import json
import sys
from statistics import median


def tries_of(fights):
    return next((k + 1 for k, b in enumerate(fights) if b.get("won")), 99)


def sweep(runs):
    groups = {}
    for r in runs:
        for at in sorted({b["at"] for b in r["bosses"]}):
            groups.setdefault((at, r.get("sweep", "as is"), r["name"]), []).append((r["seed"], r["luck"], [b for b in r["bosses"] if b["at"] == at]))
    for (at, strength, name), fights in sorted(groups.items()):
        tries, heroes, repeats = [], {}, {}
        for seed, luck, f in sorted(fights, key=lambda x: x[:2]):
            tries.append(tries_of(f))
            heroes.setdefault(seed, []).append(tries[-1])
            repeats.setdefault(luck - seed, []).append(tries[-1])
        won = [b["sec"] for _, _, f in fights for b in f if b.get("won")]
        print(f"{at} m  {strength:12} {name:8} {len(tries)} fights  first {sum(t == 1 for t in tries) / len(tries):.0%}  median {median(tries):g}  mean {sum(tries) / len(tries):.1f}  "
              f"worst {max(tries)}  never {tries.count(99)}  win {median(won) if won else 0:.0f} s  "
              f"each {' '.join(f'{median(t):g}' for t in heroes.values())}  by repeat {' '.join(f'{median(t):g}' for t in repeats.values())}")


runs = json.load(open(sys.argv[1]))
start = int(sys.argv[2]) if len(sys.argv) > 2 else 0
if any("sweep" in r or r["marks"][0]["lvl"] > 1 for r in runs):
    sweep(runs)
    sys.exit()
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
            tries = [tries_of(f) for f in fights]
            line += (f"  | boss {len(fights)} runs, first {sum(t == 1 for t in tries)}, by third {sum(t <= 3 for t in tries)}, "
                     f"never {sum(t == 99 for t in tries)}, median {median(tries)}, max {max(t for t in tries if t < 99) if min(tries) < 99 else '-'}")
        print(line)
