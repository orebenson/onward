"""One creature through the design gate. Run from rig/.

python tools/draft.py <id> <folder>                       build (if it has source/build.py), inspect, print the figures
python tools/draft.py <id> <folder> --record notes.json   save the inspection you made by eye as characters/<id>/design.json
python tools/draft.py <id> <folder> --renew               keep the saved inspection, only if every view is pixel-identical

Open every image before writing the notes. They hold what you saw, never the figures:
{"views": {"full": "...", "phase-1": "..."}, "tests": {"identity": [["silhouette", "A1", "what is there"], ...], ...}}
assemble.py wants at least five words per note and this many examples, each in its own cell: identity 2, construction 3 (all
in full), depth 1, material 2, crop 1 (one in every phase view), readability 1, and gain 2 (both in phone) if design.json lists it.
Set CHROMIUM when Playwright has no browser of its own.
"""
import json, os, subprocess, sys
from importlib.util import find_spec
from pathlib import Path

if len(sys.argv) < 3:
    raise SystemExit(__doc__)
id, folder, *mode = sys.argv[1:]
source, saved = Path('characters')/id/'source'/'build.py', Path('characters')/id/'design.json'
out = Path(folder)/id
if mode:
    draft = json.loads((out/'design.json').read_text())
    if mode[0] == '--record':
        notes = json.loads(Path(mode[1]).read_text())
        for name, view in draft['views'].items():
            view.update(result='pass', notes=notes['views'][name])
        for name, found in notes['tests'].items():
            draft['tests'][name] = dict(result='pass', examples=[dict(view=v, cell=c, what=w) for v, c, w in found])
    elif mode[0] == '--renew':
        old = json.loads(saved.read_text())
        if any(view['render'] != old['views'].get(name, {}).get('render') for name, view in draft['views'].items()):
            raise SystemExit('Views changed. Look at them and use --record')
        draft = {**old, 'source': draft['source'], 'framing': draft['framing']}
    else:
        raise SystemExit(__doc__)
    saved.write_text(json.dumps(draft, indent=2)+'\n')
    raise SystemExit
env = dict(os.environ)
if not env.get('CHROMIUM') and Path('/opt/pw-browsers/chromium').exists():
    env['CHROMIUM'] = '/opt/pw-browsers/chromium'  # where cloud containers keep it
if source.exists():
    if not find_spec('playwright'):
        raise SystemExit('Python Playwright is missing. Run: pip install --target <scratch>/py playwright, then set PYTHONPATH=<scratch>/py')
    subprocess.run([sys.executable, source], check=True, env=env)
subprocess.run([sys.executable, '-W', 'ignore', 'tools/assemble.py', '--inspect-large', id, folder], check=True)
for name, view in json.loads((out/'report.json').read_text())['views'].items():
    print(name, *(f'{k} {view[k]}' for k in ('line', 'coverage', 'weakest', 'coherence', 'gradient', 'contrast', 'zoom') if view.get(k) is not None))
    if name == 'phone':
        print('  coverage by cell', view['coverage_cells'], '\n  noise by cell', view['scatter_cells'])
