// The bot suite, several scenarios at once. Prints failures and one summary line.
// Usage: node tools/test_all.mjs               the full suite
//        node tools/test_all.mjs --changed [scenario...]   a few for the diff from origin/main, plus yours
//        node tools/test_all.mjs scenario...   just these. JOBS=n changes the worker count.
import { execFile, execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";

const run = args => new Promise(done => execFile("node", ["tests/bot.mjs", ...args], { maxBuffer: 1 << 28 },
  (error, stdout, stderr) => done({ error, stdout, stderr })));
// Deliberately small (owner: speed over coverage, bugs are fixed as they turn up). First match wins.
const RULES = [
  [/^(docs\/|tools\/|\.github\/)|\.md$/, []],
  [/^rig\//, ["smoke", "contactClock", "lightAttacks"]],
  [/^world\//, ["smoke", "areas"]],
  [/^src\/game\/(audio|music)\.js$/, ["smoke", "mute"]],
  [/^src\/game\/(save|stats|gear|state)\.js$/, ["smoke", "oldSaves", "uncapped"]],
  [/^src\/game\/enemies\.js$/, ["smoke", "regionStats", "regionBosses"]],
  [/^src\/game\/(combat|enemy-combat|campaign)\.js$/, ["smoke", "runBasic"]],
  [/./, ["smoke"]],
];
// A boss with its own scenario runs it when its rig changes: the ones that open by making that boss.
const bossScenarios = files => {
  const ids = new Set(files.map(f => f.match(/^rig\/characters\/(\w+)\//)?.[1]).filter(Boolean));
  if (!ids.size) return [];
  const own = readFileSync("tests/bot.mjs", "utf8").split("\nasync function ").slice(1);
  return [...ids].flatMap(id => own.filter(f => RegExp(`(const id=|const e=makeEnemy\\(true,)"${id}"`).test(f.slice(0, 400))).map(f => f.match(/^\w+/)[0]));
};
let names = process.argv.slice(2);
if (names[0] === "--changed") {
  const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).split("\n").filter(Boolean);
  const base = git("merge-base", "origin/main", "HEAD")[0];
  const files = [...git("diff", "--name-only", base), ...git("ls-files", "--others", "--exclude-standard")];
  if (files.some(f => /^rig\//.test(f))) execFileSync("python3", ["tools/validate.py"], { cwd: "rig", stdio: "ignore" });
  names = [...new Set([...files.flatMap(f => RULES.find(([re]) => re.test(f))[1]), ...bossScenarios(files), ...names.slice(1)])];
  if (!names.length) { console.log("Only docs or tools changed: no scenarios needed."); process.exit(0); }
  console.log("Running:", names.join(" "));
} else if (!names.length) {
  const list = (await run(["?"])).stderr.match(/^Error: Available scenarios: (.*)$/m);
  if (!list) throw Error("Could not list the scenarios");
  names = list[1].trim().split(",");
}
const jobs = Number(process.env.JOBS) || availableParallelism(), queue = [...names], failed = [], started = Date.now();
await Promise.all(Array.from({ length: jobs }, async () => {
  for (let name; (name = queue.shift());) {
    const { error, stdout, stderr } = await run([name]);
    const line = stdout.split("\n").find(l => l.startsWith(`{"name":"${name}"`));
    if (!error && line?.includes('"ok":true')) continue;
    failed.push(name);
    console.log((line || stderr || String(error)).slice(0, 600));
  }
}));
console.log(`${names.length - failed.length}/${names.length} passed in ${Math.round((Date.now() - started) / 1000)} s, ${jobs} at a time`
  + (failed.length ? `. Failed: ${failed.join(" ")}` : ""));
process.exitCode = failed.length ? 1 : 0;
