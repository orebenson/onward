// Phone sheet of one enemy fighting: node rig/tools/capture.mjs <id> <out.png> [metres] [--boss] [--baseline] [--proof] [--both] [--phase2] [--walk] [--light]
// --baseline rules a cyan line just under the ground every foot stands on, for the flat-bottom check.
// --proof is the flat-bottom proof: idle, preparation, impact and recovery with the full body, that line and the base enlarged below.
// It turns boss focus off, so a chapter boss shows its whole body, once per phase.
// --both joins the fight frames and that proof in one sheet for the pull request, at most 1000 px on its long side.
// Sheets are saved with a 256-colour palette, about a third of the size.
// Chapter bosses show every phase, warning, hurt flash and defeat. Others show one attack, stagger and defeat.
// For those others: --phase2 makes it a boss below half health, --walk and --light add walk and light-attack frames.
// It plays the real game through a temporary copy of the bot runner, so it needs whatever tests/bot.mjs needs, plus Pillow.
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {tmpdir} from "node:os";
import {join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const argv = process.argv.slice(2), boss = argv.includes("--boss"), baseline = argv.includes("--baseline");
const phase2 = argv.includes("--phase2"), walk = argv.includes("--walk"), light = argv.includes("--light"), proof = argv.includes("--proof");
const [id, out, metres] = argv.filter(a => !a.startsWith("--"));
if (!out) throw Error("Usage: capture.mjs <id> <out.png> [metres] [--boss] [--baseline] [--proof] [--both] [--phase2] [--walk] [--light]");
if (argv.includes("--both")) {both();process.exit()}
const root = new URL("../../", import.meta.url), rig = JSON.parse(readFileSync(new URL(`rig/characters/${id}/rig.json`, root)));

function both() {
  const dir = mkdtempSync(join(tmpdir(), "onward-both-")), self = fileURLToPath(import.meta.url);
  const rest = argv.filter(a => !["--both", "--proof", out].includes(a)), pair = ["fight.png", "proof.png"].map(f => join(dir, f));
  try {
    pair.forEach((file, i) => execFileSync("node", [self, rest[0], file, ...rest.slice(1), ...(i ? ["--proof"] : [])], {stdio: "inherit"}));
    execFileSync("python3", ["-c", `
import sys
from PIL import Image
a,b=[Image.open(f).convert('RGB') for f in sys.argv[1:3]];h=max(a.height,b.height)
a,b=[i.resize((round(i.width*h/i.height),h),Image.LANCZOS) for i in (a,b)]
w=Image.new('RGB',(a.width+b.width,h));w.paste(a,(0,0));w.paste(b,(a.width,0));w.thumbnail((1000,1000),Image.LANCZOS)
w.quantize(256).save(sys.argv[3],optimize=True)`, ...pair, resolve(out)], {stdio: "inherit"});
  } finally {rmSync(dir, {recursive: true, force: true})}
}
async function capture(a) {
  const frames = [], bases = [];
  let lane; // canvas transform of the lane, taken while the foe is drawn
  if (a.proof) {const real = drawEnemy;drawEnemy = (...args) => {lane = ctx.getTransform();return real(...args)}}
  Object.assign(G, {dist: a.dist, hp: stats.maxHp, hs: "home", dodgeT: -9, hx: HX, inv: 9, walk: false, nextSpawn: Infinity, fx: [], shake: 0});
  const draw = () => (bot.draw || render)(), camera = () => {for (let i = 0; i < 10; i++) updateFx(.5)};
  const snap = label => {
    Object.assign(G, {fx: [], parts: [], floats: [], shake: 0, bossCard: null, impactFrame: null, flash: 0});draw();
    const o = document.createElement("canvas"), b = o.getContext("2d");
    o.width = 390;o.height = 390 * cv.height / cv.width;b.drawImage(cv, 0, 0, o.width, o.height);
    if (a.baseline) { // the camera zooms and pulls back around the lane, so follow both
      const z = G.zoom > .002 ? G.zy + (1 + G.zoom) * (GY - G.zy) : GY;
      b.fillStyle = "#0ff";b.fillRect(0, Math.ceil((GY + (z - GY) / (1 + G.pullback)) * o.width / VIEW_W), o.width, 1);
    }
    b.fillStyle = "#fff";b.font = "14px sans-serif";b.fillText(label, 8, o.height - 8);frames.push(o.toDataURL());
  };
  const base = (e, label) => { // the lowest part of the body, as wide as the art, from full phone pixels
    const [x0, , x1] = rigExtent(enemyLoadout(e)), gx = RIG.master.ground[0], k = foeScale(e), at = x => lane.transformPoint(new DOMPoint(x, GY));
    const l = Math.max(0, at(e.x - (x1 - gx) * k).x - 12), r = Math.min(cv.width, at(e.x - (x0 - gx) * k).x + 12), line = Math.ceil(at(0).y);
    const o = document.createElement("canvas"), b = o.getContext("2d"), z = 780 / (r - l);
    o.width = 780;o.height = 200;b.imageSmoothingEnabled = false;
    b.drawImage(cv, l, line - 180 / z, r - l, 200 / z, 0, 0, 780, 200);
    b.fillStyle = "#0ff";b.fillRect(0, 180, 780, 1);b.fillStyle = "#fff";b.font = "14px sans-serif";b.fillText(label, 8, 16);bases.push(o.toDataURL());
  };
  const proof = (e, label) => {
    const {p, focusY} = e, posed = stageJoints, joints = stageJoints(e);
    if (p.chapter) {stageJoints = () => joints; // without its chapter a staged boss would fall back to its rest pose
      e.p = {...p, chapter: undefined};G.reveal = e;camera()}
    e.hurt = 0;snap(label);base(e, label);
    if (p.chapter) {stageJoints = posed;Object.assign(e, {p, focusY});G.reveal = null;camera()}
  };
  const prove = (e, name) => {
    proof(e, name + "idle");beginAttack(e);
    const hit = e.hits?.[0] ?? e.wind, last = e.hits?.at(-1) ?? e.wind;
    until(e, hit * .85);proof(e, name + "preparation");until(e, hit + .012);proof(e, name + "impact");
    until(e, last + (e.end - last) * .45);proof(e, name + "recovery");
  };
  const until = (e, at) => {while (e.atk && e.atk < at - 1e-6) {
    const dt = Math.min(.01, at - e.atk), was = e.atk;G.t += dt;G.inv = 9;updateEnemy(e, dt, 0, null);G.hp = stats.maxHp;
    if (e.atk === was) break}}; // a foe that blows itself up never recovers
  const phases = a.chapter && RIG.chars[a.id].colossal;
  if (!phases) {
    const make = () => {const e = makeEnemy(a.boss, a.id);e.moving = false;e.dmg = 5;e.x = HX + heroReach(e) - 2;G.enemies = [e];
      if (a.phase2) Object.assign(e, {hp: e.maxHp * .4, p2: true}); // p2 is the red tint a region boss gets at half health
      return e};
    let e = make();
    if (a.proof) {camera();prove(e, "");return {frames, bases}}
    camera();snap("idle");beginAttack(e);
    for (const k of [.34, .68, .93, 1, 1.3, 1.8]) {until(e, k <= 1 ? e.wind * k : e.wind + (e.end - e.wind) * (k - 1));snap(`attack ${k}`)}
    e = make();e.hurt = .16;draw();G.t += .13;e.hurt = 0;snap("stagger");
    e = make();e.hp = 0;e.dead = .45;snap("defeat");
    if (a.walk) {
      e = make();e.moving = true;const s = RIG.master.clips.walk.seconds, from = Math.ceil((G.t + e.seed) / s) * s - e.seed;
      for (const k of [0, .25, .5, .75]) {G.t = from + k * s;snap(`walk ${k}`)}
    }
    if (a.light) {
      e = make();e.cycle = 1;beginAttack(e); // the game makes every second attack the light one
      if (!e.light) throw Error(a.id + " has no light attack");
      const [h1, h2] = e.hits;
      for (const [label, at] of [["windup", h1 / 2], ["hit 1", h1], ["between", (h1 + h2) / 2], ["hit 2", h2], ["recovery", (h2 + e.end) / 2]]) {until(e, at);snap(`light ${label}`)}
    }
    return frames;
  }
  const e = makeEnemy(true, a.id);G.enemies = [e];startColossal(e, phases);
  for (let p = 1; p <= phases.length; p++) {
    while (e.phase < p) {e.hp = phases[e.phase].at * e.maxHp;updateColossal(e)}
    camera();e.hurt = 0;
    for (let i = 0; i < 30; i++) {draw();await new Promise(r => setTimeout(r, 60))} // close layers load in the background
    if (a.proof) {prove(e, `P${p} `);until(e, Infinity);continue}
    beginAttack(e);if (p === 1) snap("P1 rest");
    for (let n = 0; n < e.hits.length; n++) for (const k of [.4, .85, 1]) {
      const from = e.hits[n - 1] || 0;
      until(e, from + (e.hits[n] - from) * k + (k === 1 ? .012 : 0));e.hurt = 0;snap(`P${p} ${e.warnings?.[n] || n + 1} ${k}`);
    }
    until(e, e.hits.at(-1) + (e.end - e.hits.at(-1)) * .45);snap(`P${p} recovery`);until(e, Infinity);
  }
  if (a.proof) return {frames, bases};
  e.hurt = .12;snap("hurt");e.hurt = 0;e.hp = 0;killEnemy(e);
  for (const u of [.05, .35, .7, .97]) {G.reveal = e;e.revealTime = u * 1.8;camera();snap(`defeat ${u}`)}
  return frames;
}

const dir = mkdtempSync(join(tmpdir(), "onward-capture-"));
try {
  let bot = readFileSync(new URL("tests/bot.mjs", root), "utf8");
  const put = (from, to) => {
    if (!bot.includes(from)) throw Error("tests/bot.mjs changed, update capture.mjs: " + from);
    bot = bot.replace(from, () => to);
  };
  const args = {id, boss: boss || phase2, baseline: baseline || proof, proof, phase2, walk, light, chapter: rig.combat.chapter || null, dist: +(metres || rig.combat.unlock || 1000)};
  put("for (const name of Object.keys(bosses))", `${capture}\ncases.capture=capture;bosses.capture=${JSON.stringify(args)};\nfor (const name of [])`);
  put('new URL("../", import.meta.url)', `new URL(${JSON.stringify(root.href)})`);
  put("console.log(JSON.stringify({name, seed", `if(metrics)writeFileSync(${JSON.stringify(join(dir, "frames.json"))},JSON.stringify(metrics));metrics=0;console.log(JSON.stringify({name, seed`);
  if (proof) put("newContext({viewport:{width:390,height:844}, hasTouch:true})", "newContext({viewport:{width:390,height:844}, hasTouch:true, deviceScaleFactor:3})");
  writeFileSync(join(dir, "bot.mjs"), bot);
  execFileSync("node", [join(dir, "bot.mjs"), "capture"], {stdio: "inherit", env: {...process.env, FULL_RENDER: "1"}});
  execFileSync("python3", ["-c", `
import base64,io,json,sys
from PIL import Image
d=json.load(open(sys.argv[1]));p=isinstance(d,dict)
f,b=[[Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGB') for x in l] for l in ((d['frames'],d['bases']) if p else (d,[]))]
n=4 if p else 3;W,H=f[0].size;top=-(-len(f)//n)*(H+4);w=Image.new('RGB',(n*(W+4),top+-(-len(b)//2)*204),'#24243a')
for i,x in enumerate(f):w.paste(x,(i%n*(W+4)+2,i//n*(H+4)+2))
for i,x in enumerate(b):w.paste(x,(i%2*788+4,top+i//2*204+2))
w.quantize(256).save(sys.argv[2],optimize=True)`, join(dir, "frames.json"), resolve(out)], {stdio: "inherit"});
} finally {rmSync(dir, {recursive: true, force: true})}
