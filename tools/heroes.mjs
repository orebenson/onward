// Saved bot heroes at the given metres, built once and reused, so tuning does not replay the road.
// node tools/heroes.mjs [--fresh] <metre...>   (REGION_PROFILES, default person; REGION_SEEDS, default 6)
// Each file continues from the one before, and all worktrees of a clone share them.
// A changed tests/bot.mjs rebuilds them. Use --fresh after changing balance, XP or gear they met on the way.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';

const args = process.argv.slice(2), fresh = args.includes('--fresh');
const metres = args.filter(a => a !== '--fresh').map(Number).sort((a, b) => a - b);
if (!metres.length || !metres.every(m => m > 0)) {
  console.error('Usage: node tools/heroes.mjs [--fresh] <metre...>'); process.exit(1);
}
const root = resolve(import.meta.dirname, '..');
const git = (...a) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8' }).trim();
const profiles = process.env.REGION_PROFILES ?? 'person', seeds = process.env.REGION_SEEDS ?? '6';
const dir = resolve(root, git('rev-parse', '--git-common-dir'), 'heroes', `${profiles}-${seeds}`);
mkdirSync(dir, { recursive: true });
const bot = createHash('sha1').update(readFileSync(resolve(root, 'tests/bot.mjs'))).digest('hex').slice(0, 8);
let from, rebuilt = fresh;
for (const m of metres) {
  const file = resolve(dir, `${m}.json`);
  const [commit, builtBy] = existsSync(file) ? readFileSync(file + '.commit', 'utf8').split(' ') : [];
  if (!rebuilt && builtBy === bot) console.log(`${file} (built at ${commit})`);
  else {
    const env = { ...process.env, REGION_PROFILES: profiles, REGION_SEEDS: seeds, REGION_END: String(m), REGION_SAVE: file + '.part' };
    delete env.REGION_SWEEP; delete env.REGION_LOAD;
    if (from) env.REGION_LOAD = from;
    execFileSync('node', ['tests/bot.mjs', 'regions'], { cwd: root, env, stdio: ['ignore', 'ignore', 'inherit'] });
    renameSync(file + '.part', file);
    writeFileSync(file + '.commit', `${git('rev-parse', '--short', 'HEAD')} ${bot}`);
    rebuilt = true; // the farther files continue from this one
    console.log(`${file} (new)`);
  }
  from = file;
}
