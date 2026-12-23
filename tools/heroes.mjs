// Saved bot heroes at the given metres, built once and reused, so tuning does not replay the road.
// node tools/heroes.mjs [--fresh] <metre...>   (REGION_PROFILES, default person; REGION_SEEDS, default 6)
// Heroes stuck on the way are left out and new seeds run until that many of each profile arrive.
// Each file continues from the one before, and all worktrees of a clone share them.
// Files are kept apart by the bot's walk (the code between the walk marks in tests/bot.mjs) and by the game they were
// built on, so branches never overwrite each other. A branch reuses the heroes of the nearest commit it stems from.
// --fresh takes only heroes that walked the whole road in this exact game: use it after changing balance, XP or gear they met.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

export const root = resolve(import.meta.dirname, '..');
export const git = (...a) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8' }).trim();
export const hash = text => createHash('sha1').update(text).digest('hex').slice(0, 10);
export const shared = resolve(root, git('rev-parse', '--git-common-dir'));
// Everything the bot's page loads from the repo, bar styles.
export const GAME = ['index.html', 'src/game', 'rig/rig', 'rig/characters', 'rig/equipment', 'rig/detail.js', 'world/world.js', 'world/rig'];

const walks = readFileSync(resolve(root, 'tests/bot.mjs'), 'utf8').split('// walk:start').slice(1).map(s => s.split('// walk:end'));
if (!walks.length || walks.some(w => w.length !== 2)) throw Error('Unpaired walk marks in tests/bot.mjs');
export const walk = hash(walks.map(w => w[0]).join());

// A game by its content, so commits that only touch docs or tests count as the same one.
export const gameAt = commit => ({ commit: git('rev-parse', commit), id: hash(git('ls-tree', commit, ...GAME)) });
// The files as they are now, committed or not.
export function gameHere() {
  const tmp = mkdtempSync(resolve(tmpdir(), 'onward-index-')), index = resolve(tmp, 'index');
  try {
    copyFileSync(resolve(root, git('rev-parse', '--git-path', 'index')), index);
    const env = { ...process.env, GIT_INDEX_FILE: index }, run = (...a) => execFileSync('git', ['-C', root, ...a], { env, encoding: 'utf8' }).trim();
    run('add', '-A', '--', ...GAME);
    const id = hash(run('ls-tree', run('write-tree'), ...GAME)), head = gameAt('HEAD');
    return { commit: head.id === id ? head.commit : null, id, folder: root };
  } finally { rmSync(tmp, { recursive: true }); }
}

// Returns {metre: file}. `game` is what missing heroes walk in; its folder may be a function, called only if one is missing.
export function heroes(metres, { game = gameHere(), profiles = 'person', seeds = '6', fresh = false, say = console.log } = {}) {
  const sets = resolve(shared, 'heroes', walk, `${profiles}-${seeds}`), own = resolve(sets, game.id), found = {};
  mkdirSync(own, { recursive: true });
  // Sets built on commits this game stems from, nearest first.
  const base = game.commit ?? git('rev-parse', 'HEAD');
  const distance = commit => {
    try { git('merge-base', '--is-ancestor', commit, base); return +git('rev-list', '--count', `${commit}..${base}`); } catch { return Infinity; }
  };
  const older = fresh ? [] : readdirSync(sets).filter(d => d !== game.id && existsSync(resolve(sets, d, 'commit')))
    .map(d => ({ dir: resolve(sets, d), far: distance(readFileSync(resolve(sets, d, 'commit'), 'utf8')) })).filter(s => s.far < Infinity).sort((a, b) => a.far - b.far);
  let from;
  for (const m of [...metres].sort((a, b) => a - b)) {
    const file = resolve(own, `${m}.json`), mixed = file + '.mixed'; // mixed: part of the way was walked in an older game
    const old = older.find(s => existsSync(resolve(s.dir, `${m}.json`)));
    if (existsSync(file) && !(fresh && existsSync(mixed))) found[m] = file;
    else if (old) { found[m] = resolve(old.dir, `${m}.json`); say(`${m} m: heroes from ${old.far} commits ago`); }
    else {
      const part = `${file}.${process.pid}`, folder = typeof game.folder === 'function' ? game.folder() : game.folder;
      const env = { ...process.env, REGION_PROFILES: profiles, REGION_SEEDS: seeds, REGION_END: String(m), REGION_SAVE: part, REGION_GAME: folder };
      for (const k of ['REGION_SWEEP', 'REGION_LOAD', 'REGION_JOBS', 'REGION_RAW', 'REGION_REPEATS']) delete env[k];
      const run = more => {
        execFileSync('node', ['tests/bot.mjs', 'regions'], { cwd: root, env: { ...env, ...more }, stdio: ['ignore', 'ignore', 'inherit'] });
        return JSON.parse(readFileSync(part));
      };
      // The nearer file holds only heroes that arrived, so all of them carry on.
      let made = {};
      if (from) { delete env.REGION_SEEDS; made = run({ REGION_LOAD: from }); }
      // New seeds walk the whole road: the first batch without a nearer file, later ones to replace stuck heroes.
      for (const name of profiles.split(',')) {
        const have = () => Object.keys(made).filter(k => k.startsWith(name + '|')).length;
        let next = from ? Number(seeds) + 1 : 1;
        while (have() < seeds) {
          if (next > 4 * seeds) throw Error(`Only ${have()} of ${seeds} ${name} heroes reach ${m} m`);
          // Earlier top-ups may have used later seeds than the first batch.
          next = Math.max(next, ...Object.keys(made).filter(k => k.startsWith(name + '|')).map(k => +k.split('|')[1] + 1));
          const count = seeds - have();
          Object.assign(made, run({ REGION_PROFILES: name, REGION_SEEDS: String(count), REGION_SEED_FROM: String(next) }));
          next += count;
        }
      }
      // Heroes go in seed order: runs finish in any order, and the file's content is part of the key of saved results.
      writeFileSync(part, JSON.stringify(Object.fromEntries(Object.entries(made).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })))));
      if (from && (!from.startsWith(own) || existsSync(from + '.mixed'))) writeFileSync(mixed, ''); else rmSync(mixed, { force: true });
      renameSync(part, file);
      // Uncommitted games get no commit, so only the same files find them again.
      if (game.commit) writeFileSync(resolve(own, 'commit'), game.commit);
      found[m] = file;
      say(`${m} m: new heroes`);
    }
    from = found[m];
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), metres = args.filter(a => a !== '--fresh').map(Number);
  if (!metres.length || !metres.every(m => m > 0)) {
    console.error('Usage: node tools/heroes.mjs [--fresh] <metre...>'); process.exit(1);
  }
  const files = heroes(metres, { profiles: process.env.REGION_PROFILES, seeds: process.env.REGION_SEEDS, fresh: args.includes('--fresh') });
  for (const f of Object.values(files)) console.log(f);
}
