// Works out the ticket order and progress from docs/tickets.md, so nobody counts or ranks by hand.
// node tools/tickets.mjs          print progress, next tickets and interrupted work
// node tools/tickets.mjs --write  also archive finished rows and refresh the generated block in docs/STATUS.md
// node tools/tickets.mjs --done ART-28  mark a row Complete, then do the same as --write
import {readFileSync, writeFileSync} from 'node:fs';
import {execSync} from 'node:child_process';

const at = p => new URL('../docs/' + p, import.meta.url);
const STATES = ['Open', 'Paused', 'Owner', 'Complete', 'Retired'];
const tickets = new Map(), errors = [];
const finishing = process.argv.includes('--done') && process.argv.at(-1);
if (finishing) {
  const text = readFileSync(at('tickets.md'), 'utf8');
  const next = text.replace(new RegExp(`^(\\| ${finishing} \\| P\\d \\| )Open(?= \\|)`, 'm'), '$1Complete');
  if (next === text) throw Error(`No open row for ${finishing}`);
  writeFileSync(at('tickets.md'), next);
}
// Finished rows live apart, so the live list stays short to read. They still count towards progress.
const ARCHIVE = 'archive/done-tickets.md';
let queue = '';
for (const line of ['tickets.md', ARCHIVE].flatMap(f => readFileSync(at(f), 'utf8').split('\n'))) {
  if (line.startsWith('## ')) queue = line.slice(3);
  const cells = line.split('|').slice(1, -1).map(c => c.trim());
  // The second form is the endgame queue's original IDs. It must not match the P0 to P4 rows of the priority table.
  if (!/^([A-Z]+-\d+[a-z]?|[AGKRSW]\d+)$/.test(cells[0] || '')) continue;
  const [id, pri, state, requires, model, ...rest] = cells;
  if (cells.length !== 6) errors.push(`${id}: expected 6 columns, found ${cells.length}`);
  if (tickets.has(id)) errors.push(`${id}: listed twice`);
  if (!/^P[0-4]$/.test(pri)) errors.push(`${id}: priority must be P0 to P4`);
  if (!STATES.includes(state)) errors.push(`${id}: state must be one of ${STATES.join(', ')}`);
  tickets.set(id, {id, queue, state, model, pri: +pri[1], row: tickets.size,
    needs: requires === 'None' ? [] : requires.split(',').map(s => s.trim()), text: rest.join(' ')});
}
for (const t of tickets.values()) for (const n of t.needs) if (!tickets.has(n)) errors.push(`${t.id}: unknown requirement "${n}"`);

const live = t => t.state !== 'Complete' && t.state !== 'Retired';
const all = [...tickets.values()];
// Every unfinished ticket that waits on this one, directly or not.
const waiting = (t, seen = new Set()) => {
  for (const d of all) if (live(d) && d.needs.includes(t.id) && !seen.has(d)) { seen.add(d); waiting(d, seen); }
  return seen;
};
for (const t of all) {
  const w = waiting(t);
  if (w.has(t)) errors.push(`${t.id}: depends on itself`);
  // A blocker is as urgent as the most urgent ticket waiting on it.
  t.rank = Math.min(t.pri, ...[...w].filter(d => d.state !== 'Paused').map(d => d.pri));
  // Low priority work waiting on a ticket must not push it ahead of its peers.
  t.unblocks = [...w].filter(d => d.state !== 'Paused' && d.pri <= t.rank).length;
}
const bug = t => t.id.startsWith('BUG-') ? 0 : 1;
const order = (a, b) => a.rank - b.rank || bug(a) - bug(b) || b.unblocks - a.unblocks || a.row - b.row;
const met = t => t.needs.every(n => tickets.get(n)?.state === 'Complete');
const ready = all.filter(t => t.state === 'Open' && met(t)).sort(order);
const owner = all.filter(t => t.state === 'Owner' && met(t)).sort(order);
// Work the queue on paper to show the real order. Anything behind paused or owner tickets never comes up.
const finished = new Set(all.filter(t => t.state === 'Complete').map(t => t.id)), later = [];
for (let next; (next = all.filter(t => t.state === 'Open' && !finished.has(t.id) && t.needs.every(n => finished.has(n))).sort(order)[0]);) {
  finished.add(next.id);
  if (!ready.includes(next)) later.push(next);
}

const active = all.filter(t => t.state !== 'Retired');
const done = active.filter(t => !live(t));
const short = t => t.text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').split(/(?<=\.)\s/)[0];
const list = ts => ts.map((t, i) => `${i + 1}. **${t.id}** (P${t.rank}, ${t.model}) ${short(t)}`);
const out = [`**Progress: ${done.length} of ${active.length} active tickets (${Math.round(done.length / active.length * 100)}%)**`, '',
  '| Queue | Done | Paused |', '|---|---:|---:|'];
// Queues stay in the live file's order, even one whose rows are all archived.
const queues = [...readFileSync(at('tickets.md'), 'utf8').matchAll(/^## (.*)/gm)].map(m => m[1]);
for (const q of new Set([...queues, ...all.map(t => t.queue)])) {
  const ts = active.filter(t => t.queue === q);
  if (ts.length) out.push(`| ${q} | ${ts.filter(t => !live(t)).length} of ${ts.length} | ${ts.filter(t => t.state === 'Paused').length} |`);
}
out.push('', '**Ready now, in order**', '', ...(ready.length ? list(ready.slice(0, 8)) : ['None.']));
if (ready.length > 8) out.push('', `And ${ready.length - 8} more in [tickets](tickets.md).`);
out.push('', '**Waiting for the owner**', '', ...(owner.length ? list(owner) : ['None.']));
out.push('', '**After those** · ' + (later.slice(0, 8).map(t => t.id).join(', ') || 'None') + '.');
console.log(out.join('\n'));

// Interrupted work is a pushed ticket branch. backup/ is the prefix used before 2026-12-22 whose ticket is unfinished.
try {
  const refs = execSync("git for-each-ref --format='%(refname:lstrip=3)|%(committerdate:relative)|%(contents:subject)' refs/remotes/origin/feature refs/remotes/origin/backup", {encoding: 'utf8'});
  const held = refs.split('\n').filter(Boolean).map(r => r.split('|')).filter(([name]) => {
    const key = name.toLowerCase().replace(/^\w+\//, '').replace(/^([a-z]+-\d+[a-z]?)-\d+$/, '$1');
    return all.some(t => live(t) && t.id.toLowerCase() === key);
  });
  console.log('\nInterrupted or claimed work (after git fetch origin --prune)\n');
  console.log(held.length ? held.map(([n, when, subject]) => `- ${n}, last push ${when}: ${subject}`).join('\n') : 'None.');
} catch { console.log('\nCould not read git branches.'); }

if (errors.length) { console.error('\nProblems in docs/tickets.md\n' + errors.join('\n')); process.exit(1); }
// Moves finished rows under the same queue heading in the archive, one folder down, so their links gain a ../
function archive() {
  const done = readFileSync(at(ARCHIVE), 'utf8').trimEnd().split('\n'), kept = [];
  let queue = '';
  for (const line of readFileSync(at('tickets.md'), 'utf8').split('\n')) {
    if (line.startsWith('## ')) queue = line;
    const [id, , state] = line.split('|').slice(1, -1).map(c => c.trim());
    if (!tickets.has(id) || (state !== 'Complete' && state !== 'Retired')) { kept.push(line); continue; }
    let end = done.indexOf(queue);
    if (end < 0) end = done.push('', queue, '', '| ID | Pri | State | Requires | Model | Mergeable outcome and proof |', '|---|---|---|---|---|---|') - 1;
    while (done[end + 1] !== undefined && !done[end + 1].startsWith('## ')) end++;
    while (!done[end]) end--;
    done.splice(end + 1, 0, line.replace(/\]\((?!https?:)(#?)/g, (_, hash) => hash ? '](../tickets.md#' : '](../'));
  }
  writeFileSync(at('tickets.md'), kept.join('\n'));
  writeFileSync(at(ARCHIVE), done.join('\n') + '\n');
}
if (finishing || process.argv.includes('--write')) {
  archive();
  const s = readFileSync(at('STATUS.md'), 'utf8');
  const next = s.replace(/(<!-- tickets:start[^>]*-->\n)[\s\S]*?(<!-- tickets:end -->)/, (_, a, b) => a + out.join('\n') + '\n' + b);
  if (!/<!-- tickets:start/.test(s)) throw Error('STATUS.md has lost its tickets markers');
  writeFileSync(at('STATUS.md'), next);
}
