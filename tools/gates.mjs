// Did this branch move a boss gate? Fights the gates with the same saved heroes and luck in main's game and in this one.
// node tools/gates.mjs [--full] [--base <ref>] [gate metre...]   (all 14 gates by default)
// Every gate is screened with 2 fights per hero, given up after 6 lost tries. Only where the two games differ clearly does it
// go on to REGION_REPEATS (4) fights and 12 tries. --full does that everywhere. Main means the commit this branch stems from.
// Results are kept per game, so main's fights, and a value tried before, are never fought twice.
// Runs with the same seeds play out exactly alike, so "same" (every first fight alike to the last detail) means the
// change does not reach that gate at all.
// The heroes walked main's road: this does not show what a change does to the road before a gate.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { GAME, gameAt, gameHere, git, hash, heroes, root, shared, walk } from './heroes.mjs';

const GATES = [2000, 4000, 7000, 10000, 13000, 16000, 19000, 22000, 25000, 27000, 29000, 31000, 33000, 35000];
const args = process.argv.slice(2), take = (flag, n) => { const i = args.indexOf(flag); return i < 0 ? null : args.splice(i, n + 1)[n]; };
const full = !!take('--full', 0), ref = take('--base', 1), gates = args.length ? args.map(Number) : GATES;
if (!gates.every(g => g >= 1000 && g % 500 === 0)) { console.error('Usage: node tools/gates.mjs [--full] [--base <ref>] [gate metre...], like 10000 13000'); process.exit(1); }
const profiles = process.env.REGION_PROFILES ?? 'person,half', seeds = process.env.REGION_SEEDS ?? '6', repeats = Number(process.env.REGION_REPEATS ?? 4);
const SCREEN = { repeats: Math.min(2, repeats), stuck: 6 }, FULL = { repeats, stuck: 12 };

const tmp = realpathSync(mkdtempSync(resolve(tmpdir(), 'onward-gates-')));
let bot;
process.on('exit', () => { bot?.kill(); rmSync(tmp, { recursive: true, force: true }); });
const here = gameHere(), base = gameAt(ref ?? git('merge-base', 'origin/main', 'HEAD')), sides = here.id === base.id ? [here] : [base, here];
// Main's game is unpacked only if something of it still has to be played.
base.folder = () => {
  if (!existsSync(resolve(tmp, 'index.html')))
    execFileSync('sh', ['-c', 'git -C "$1" archive "$2" -- $3 | tar -x -C "$4"', 'sh', root, base.commit, GAME.join(' ') + ' styles', tmp]);
  return tmp;
};
const names = sides.length === 2 ? ['main', 'here'] : ['here'];
console.log(sides.length === 2 ? `main ${base.commit.slice(0, 7)} against here` : `This game is the same as ${ref ?? 'main'}, so there is nothing to compare`);

const start = Date.now(), files = heroes(gates.map(g => g - 100), { game: base, profiles, seeds });
// From here on, stopping this script stops its bot too.
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
const heroIds = {}, saved = {};
for (const g of gates) { const text = readFileSync(files[g - 100], 'utf8'); heroIds[g] = hash(text); saved[g] = Object.keys(JSON.parse(text)); }

mkdirSync(resolve(shared, 'gates'), { recursive: true });
const store = side => resolve(shared, 'gates', `${walk}-${side.id}.json`), read = side => existsSync(store(side)) ? JSON.parse(readFileSync(store(side))) : {};
for (const s of sides) s.done = read(s);
const key = (gate, name, seed, luck) => [heroIds[gate], gate, name, seed, luck].join('|');
const fights = (gate, name, { repeats }) => saved[gate].filter(k => k.startsWith(name + '|')).map(k => +k.split('|')[1]).slice(0, Number(seeds))
  .flatMap(seed => Array.from({ length: repeats }, (_, again) => ({ seed, luck: seed + 1000 * again })));

// Plays whatever is not known yet for these rows, both games in one queue.
async function play(rows, stage) {
  const jobs = rows.flatMap(([gate, name]) => fights(gate, name, stage).flatMap(({ seed, luck }) => sides.flatMap((side, i) => {
    const known = side.done[key(gate, name, seed, luck)]; // a win stands whatever the limit was, a loss only up to its own
    return known && (known.tries || known.stuck >= stage.stuck) ? [] : [{ root: i, file: gates.indexOf(gate), gate, name, seed, luck, end: gate + 100, stuck: stage.stuck }];
  })));
  if (!jobs.length) return 0;
  const list = resolve(shared, 'gates', `${process.pid}.jobs`), raw = resolve(shared, 'gates', `${process.pid}.raw`), log = resolve(shared, 'gates', 'last.log');
  const roots = sides.map((s, i) => typeof s.folder !== 'function' ? s.folder : jobs.some(j => j.root === i) ? s.folder() : root);
  writeFileSync(list, JSON.stringify({ roots, heroes: gates.map(g => files[g - 100]), jobs }));
  const out = openSync(log, 'w'), env = { ...process.env, REGION_JOBS: list, REGION_RAW: raw };
  bot = spawn('node', ['tests/bot.mjs', 'regions'], { cwd: root, env, stdio: ['ignore', out, out] });
  const status = await new Promise(done => bot.on('close', code => done(code ?? 1)));
  // Kept even after a failure, so a second try goes on from there.
  const runs = existsSync(raw) ? JSON.parse(readFileSync(raw)) : [];
  sides.forEach((side, i) => {
    side.done = read(side);
    for (const r of runs) if (r.root === i) {
      const tried = r.bosses.filter(b => b.at === r.gate);
      side.done[key(r.gate, r.name, r.seed, r.luck)] = { tries: tried.findIndex(b => b.won) + 1, stuck: r.stuck, first: hash(JSON.stringify(tried[0] ?? null)) };
    }
    writeFileSync(store(side) + process.pid, JSON.stringify(side.done)); renameSync(store(side) + process.pid, store(side));
  });
  for (const f of [list, raw]) rmSync(f, { force: true });
  if (status) { console.error(`The bot failed, see ${log}\n${readFileSync(log, 'utf8').trim().split('\n').at(-1).slice(0, 600)}`); process.exit(1); }
  return jobs.length;
}
// Tries until the win. More than the limit counts as one past it.
const tries = (side, [gate, name], stage) => fights(gate, name, stage).map(({ seed, luck }) => {
  const t = side.done[key(gate, name, seed, luck)].tries;
  return t && t <= stage.stuck ? t : stage.stuck + 1;
});
// Paired, as both games fight with the same heroes and luck. About one standard error is enough here: a false alarm only costs repeats.
function verdict(row, stage) {
  if (sides.length < 2) return '';
  const [a, b] = sides.map(s => tries(s, row, stage)), d = b.map((t, i) => t - a[i]), sum = d.reduce((x, y) => x + y, 0);
  const firsts = side => fights(...row, stage).map(({ seed, luck }) => side.done[key(...row, seed, luck)].first).join();
  return d.every(x => !x) && firsts(sides[0]) === firsts(sides[1]) ? 'same' : sum ** 2 > d.reduce((x, y) => x + y * y, 0) ? sum > 0 ? 'harder' : 'easier' : 'no clear change';
}
const mid = a => { a = [...a].sort((x, y) => x - y); return (a[(a.length - 1) >> 1] + a[a.length >> 1]) / 2; };
const cell = (t, { stuck }) => `${t.filter(x => x === 1).length}/${t.length}, ${mid(t)}, ${Math.max(...t) > stuck ? `${t.filter(x => x > stuck).length} lost ${stuck}` : Math.max(...t)}`;

const rows = gates.flatMap(g => profiles.split(',').map(name => [g, name]));
let count = await play(rows, full ? FULL : SCREEN);
const shifted = gates.filter(g => rows.some(r => r[0] === g && ['harder', 'easier'].includes(verdict(r, SCREEN))));
const moved = full ? rows : rows.filter(r => shifted.includes(r[0]));
if (!full) count += await play(moved, FULL);
console.log(`First-try wins, median tries, worst. ${count} fights played, ${Math.round((Date.now() - start) / 1000)} s`);
for (const row of rows) {
  const stage = moved.includes(row) ? FULL : SCREEN;
  console.log(`${String(row[0] / 1000).padStart(4)} km ${row[1].padEnd(7)}${sides.map((s, i) => `${names[i]} ${cell(tries(s, row, stage), stage)}`.padEnd(30)).join('')}${verdict(row, stage)}${stage === SCREEN ? ' (screen)' : ''}`);
}
