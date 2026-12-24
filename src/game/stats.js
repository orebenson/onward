"use strict";

/* ============ data ============ */
// The stat tree. Handcrafted and ordered: a row may only require rows above it, so the tree cannot loop
// and one forward pass settles every unlock/relock. Grow it by adding rows; fx is per level and calc() sums it.
// fx keys: dmg, hp (flat); dmgP, hpP, fin (finisher dmg), rhy (dmg per hit in a string), tempo (tap chain window, s), fill (finisher skips move cooldown), crit, critX (crit damage), guard, leech,
// regen, walk, xp, move (special cooldown reduction) as fractions. Moves store a level only (no fx).
const STATS=[
  {id:"str",  kind:"base", name:"Strength", ic:"⚔️", cap:20, fx:{dmg:2}},
  {id:"vit",  kind:"base", name:"Vitality", ic:"❤️", cap:20, fx:{hp:10}, asStr:.45}, // asStr: Strength each point above Strength is worth for damage, see calc()
  {id:"luck", kind:"base", name:"Luck",     ic:"🍀", cap:20, fx:{move:.01,crit:.005}},
  {id:"speed",kind:"base", name:"Speed",    ic:"👟", cap:20, fx:{walk:.03}}, // world scroll, distance and walk pace; Stride and friends add to it
  {id:"crit",       kind:"stat", name:"Critical",     ic:"💥", cap:10, req:{str:4,luck:4},  fx:{crit:.03}},
  {id:"guard",      kind:"stat", name:"Guard",        ic:"🛡️", cap:10, req:{str:4,vit:4},  fx:{guard:.03}},
  {id:"leech",      kind:"stat", name:"Leech",        ic:"🩸", cap:10, req:{vit:6,luck:4}, fx:{leech:.02}},
  {id:"plunder",    kind:"stat", name:"Plunder",      ic:"💰", cap:10, req:{str:4,luck:4}, fx:{xp:.06}},
  {id:"precision",  kind:"stat", name:"Precision",    ic:"🎯", cap:10, req:{crit:4,luck:6}, fx:{crit:.02,critX:.1}},
  {id:"stride",     kind:"stat", name:"Stride",       ic:"🥾", cap:10, req:{speed:4,vit:4},  fx:{walk:.04}},
  {id:"recovery",   kind:"stat", name:"Recovery",     ic:"💚", cap:10, req:{vit:6,guard:4},  fx:{regen:.002}},
  {id:"fury",       kind:"stat", name:"Fury",         ic:"🔥", cap:10, req:{str:8,crit:4},  fx:{dmgP:.04}},
  {id:"finisher",   kind:"stat", name:"Finisher",     ic:"🔨", cap:10, req:{str:6,crit:4},  fx:{fin:.08}},
  {id:"rhythm",     kind:"stat", name:"Rhythm",       ic:"🥁", cap:10, req:{finisher:4,luck:4}, fx:{rhy:.03}},
  {id:"tempo",      kind:"stat", name:"Tempo",        ic:"⏱️", cap:10, req:{finisher:4,vit:4}, fx:{tempo:.06}},
  {id:"overdrive",  kind:"stat", name:"Overdrive",    ic:"⚡", cap:10, req:{rhythm:4,tempo:4}, fx:{fill:.04}},
  {id:"execute",    kind:"stat", name:"Execute",      ic:"🪓", cap:10, req:{crit:4,str:8}, fx:{dmg:1,crit:.01}},
  {id:"bulwark",    kind:"stat", name:"Bulwark",      ic:"🧱", cap:10, req:{guard:4,str:8}, fx:{hpP:.05}},
  {id:"secondwind", kind:"stat", name:"Second Wind",  ic:"🌬️", cap:10, req:{leech:4,vit:8}, fx:{regen:.003}},
  {id:"bloodlust",  kind:"stat", name:"Bloodlust",    ic:"😤", cap:10, req:{leech:4,crit:4}, fx:{dmgP:.03,leech:.01}},
  {id:"fortune",    kind:"stat", name:"Fortune",      ic:"🎲", cap:10, req:{plunder:4,luck:8}, fx:{move:.02}},
  {id:"brutality",  kind:"stat", name:"Brutality",    ic:"🔨", cap:10, req:{str:12,fury:4}, fx:{dmg:3}},
  {id:"executioner",kind:"stat", name:"Executioner",  ic:"☠️", cap:10, req:{execute:6,crit:6}, fx:{crit:.01,critX:.15}},
  {id:"ironwill",   kind:"stat", name:"Iron Will",    ic:"🗿", cap:10, req:{guard:6,secondwind:4}, fx:{hpP:.06,guard:.01}},
  {id:"bounty",     kind:"stat", name:"Bounty",       ic:"👑", cap:10, req:{fortune:4,plunder:6}, fx:{xp:.08,move:.01}},
  {id:"sunder",     kind:"stat", name:"Sunder",       ic:"⛏️", cap:10, req:{str:10,execute:4}, fx:{dmgP:.05}},
  {id:"lifebloom",  kind:"stat", name:"Lifebloom",    ic:"🌿", cap:10, req:{secondwind:6,leech:6}, fx:{regen:.003,leech:.01}},
  {id:"deadeye",    kind:"stat", name:"Deadeye",      ic:"👁️", cap:10, req:{precision:6,executioner:4}, fx:{crit:.03,critX:.1}},
  {id:"windwalker", kind:"stat", name:"Windwalker",   ic:"🪶", cap:10, req:{stride:6,luck:6}, fx:{walk:.05,dmgP:.02}},
  {id:"jackpot",    kind:"stat", name:"Jackpot",      ic:"🎰", cap:10, req:{bounty:6,fortune:6}, fx:{move:.03,xp:.05}},
  {id:"titan",      kind:"stat", name:"Titan",        ic:"🏔️", cap:10, req:{ironwill:6,vit:16,str:12}, fx:{hpP:.08,dmg:2}},
  {id:"vampirism",  kind:"stat", name:"Vampirism",    ic:"🦇", cap:10, req:{lifebloom:4,bloodlust:6}, fx:{leech:.03}},
  {id:"reaper",     kind:"stat", name:"Reaper",       ic:"⚰️", cap:10, req:{deadeye:4,sunder:4}, fx:{dmgP:.06}},
  {id:"flurry",     kind:"move", name:"Flurry",          ic:"💨", cap:5, req:{str:2,vit:2}, d:"Attacks cost no stamina for 3–5s"},
  {id:"whirlwind",  kind:"move", name:"Whirlwind",       ic:"🌪️", cap:5, req:{crit:4,rhythm:3,fury:3}, d:"Spin hitting every nearby enemy"},
  {id:"shockwave",  kind:"move", name:"Shockwave",       ic:"💢", cap:5, req:{str:10,guard:6,bulwark:4}, d:"Ground slam knocking back the pack"},
  {id:"barrage",    kind:"move", name:"Phantom Barrage", ic:"👻", cap:5, req:{luck:10,rhythm:6,tempo:4}, d:"Burst of fast slashes with afterimages"},
  {id:"bloodrite",  kind:"move", name:"Blood Rite",      ic:"🩸", cap:5, req:{leech:6,bloodlust:4,vit:8}, d:"Heavy strike that heals for the damage dealt"},
  {id:"shieldcharge",kind:"move",name:"Shield Charge",   ic:"🛡️", cap:5, req:{guard:6,bulwark:4,finisher:4}, d:"Shield dash bowling through enemies"},
  {id:"guillotine", kind:"move", name:"Guillotine",      ic:"⚔️", cap:5, req:{crit:8,execute:6,str:12}, d:"One huge critical strike"},
  {id:"meteor",     kind:"move", name:"Meteor Strike",   ic:"☄️", cap:5, req:{str:12,luck:8,fortune:4}, d:"Impact from above, area damage"},
  {id:"chain",      kind:"move", name:"Chain Lightning", ic:"🌩️", cap:5, req:{luck:8,tempo:6,rhythm:4}, d:"Lightning arcs between enemies"},
  {id:"laststand",  kind:"move", name:"Last Stand",      ic:"🔥", cap:5, req:{vit:12,secondwind:4,ironwill:4}, d:"Surge that restores health and briefly increases damage"},
  {id:"timeslip",   kind:"move", name:"Time Slip",       ic:"⏳", cap:5, req:{luck:8,stride:6,tempo:4}, d:"Brief slow-mo while slipping through enemies"},
  {id:"tempest",    kind:"move", name:"Tempest",         ic:"🌊", cap:5, req:{whirlwind:4,barrage:4}, d:"Moves chain into each other"},
  {id:"cataclysm",  kind:"move", name:"Cataclysm",       ic:"🌋", cap:5, req:{shockwave:4,bloodrite:4}, d:"Slam that heals per enemy hit"},
  {id:"blackhole",kind:"move",name:"Black Hole",ic:"🌑",cap:5,req:{str:4,luck:4},d:"Pull in a pack and consume ordinary enemies"},
  {id:"storm",      kind:"move", name:"Storm",           ic:"⛈️", cap:5, req:{tempest:3,cataclysm:3}, d:"Full-screen cinematic finisher"},
  // Endgame tier (owner, 2026-12-21): each row needs several maxed early stats or moves, and scales by multiplying rather than adding,
  // so it still matters once "+2 damage" has stopped mattering. Appended last because a row may only require earlier rows.
  {id:"colossus",   kind:"stat", name:"Colossus",     ic:"🗻", cap:20, req:{str:20,fury:10}, fx:{dmgX:.04}},
  {id:"bastion",    kind:"stat", name:"Bastion",      ic:"🏰", cap:20, req:{vit:20,titan:10}, fx:{hpX:.05}},
  {id:"ascendant",  kind:"stat", name:"Ascendant",    ic:"🌟", cap:20, req:{luck:20,jackpot:10}, fx:{xpX:.05}},
  {id:"titanslayer",kind:"stat", name:"Titan Slayer", ic:"🐉", cap:20, req:{str:20,reaper:10}, fx:{boss:.05}},
  {id:"giantsbane", kind:"stat", name:"Giant's Bane", ic:"🪓", cap:20, req:{crit:10,executioner:10}, fx:{elite:.06}},
  {id:"breaker",    kind:"stat", name:"Plate Breaker",ic:"🔨", cap:20, req:{brutality:10,sunder:10}, fx:{pierce:.03}},
  {id:"trophy",     kind:"stat", name:"Trophy Hunter",ic:"🏆", cap:20, req:{bounty:10,jackpot:10}, fx:{bossXp:.1}},
  {id:"dreadward",  kind:"stat", name:"Dread Ward",   ic:"🔰", cap:20, req:{ironwill:10,guard:10}, fx:{bossGuard:.02}},
  {id:"arcanum",    kind:"stat", name:"Arcanum",      ic:"🔮", cap:20, req:{storm:5,tempest:5}, fx:{moveX:.06}},
  {id:"eternal",    kind:"stat", name:"Eternal",      ic:"🌌", cap:20, req:{lifebloom:10,vampirism:10}, fx:{leech:.01,regen:.002}},
  {id:"overlord",   kind:"stat", name:"Overlord",     ic:"👑", cap:20, req:{colossus:10,bastion:10}, fx:{dmgX:.03,hpX:.03}},
  {id:"apex",       kind:"stat", name:"Apex",         ic:"🔱", cap:20, req:{overlord:10,titanslayer:10,arcanum:10}, fx:{dmgX:.05,boss:.05}},
  {id:"quarryblow", kind:"move", name:"Quarry Blow", ic:"⛏️", cap:5, after:1, req:{sunder:3}, d:"One heavy hit with triple plate wear"},
  {id:"giantpalm", kind:"move", name:"Giant's Palm", ic:"✋", cap:5, after:4, req:{shockwave:3}, d:"Slam every foe in the lane once"},
  {id:"serpentwake", kind:"move", name:"Serpent Wake", ic:"🐍", cap:5, after:8, req:{shockwave:4}, d:"Strike the lane twice on the same foes"},
  {id:"threadcutter", kind:"move", name:"Thread Cutter", ic:"🧵", cap:5, after:9, req:{whirlwind:3}, d:"Two crossing arcs cut every foe in the lane"},
  {id:"rootchoir", kind:"move", name:"Root Choir", ic:"🌿", cap:5, after:12, req:{recovery:4}, d:"Heal in three pulses, never above max HP"},
  {id:"royalguard", kind:"move", name:"Royal Guard", ic:"👑", cap:5, after:16, req:{shieldcharge:3}, d:"Catch the next normal hit and strike back once"},
  {id:"dawnshield", kind:"move", name:"Dawn Shield", ic:"🌅", cap:5, after:17, req:{guard:8}, d:"For a few seconds your hits build a guard that soaks damage. It never heals."},
  {id:"deepcurrent", kind:"move", name:"Deep Current", ic:"🌊", cap:5, after:20, req:{serpentwake:3}, d:"A water column bursts under the front foe, grounded or flying"},
  {id:"icemantle", kind:"move", name:"Ice Mantle", ic:"❄️", cap:5, after:5, req:{bulwark:4}, d:"Stop one normal hit for 2–4s. Dodge heavies."},
];
const STAT=Object.fromEntries(STATS.map(s=>[s.id,s]));
const FXT={dmg:"+# damage",hp:"+# max HP",dmgP:"+#% damage",hpP:"+#% max HP",fin:"+#% finisher damage",rhy:"+#% damage per hit in a string",tempo:"+# s tap window",fill:"+#% special cooldown skipped by a finisher",crit:"+#% crit chance",critX:"+#% crit damage",
  guard:"-#% damage taken",leech:"+#% of damage healed",regen:"+#% HP regen",walk:"+#% walk speed",xp:"+#% XP",move:"-#% special cooldown",dmgX:"+#% total damage",hpX:"+#% total max HP",xpX:"+#% XP (multiplier)",boss:"+#% damage to bosses",elite:"+#% damage to elites",pierce:"+#% damage through boss plates",bossXp:"+#% XP from bosses",bossGuard:"-#% damage from bosses",moveX:"+#% special move damage"};
// Past the caps these no longer add up level by level, so their rows show the hero's total. Rounded down: it never reads 100%.
const FXALL={guard:()=>stats.guard,bossGuard:()=>stats.bossGuard,crit:()=>stats.crit,move:()=>1-stats.moveCooldown/3,fill:()=>stats.fill,walk:()=>stats.walk-1,bossXp:()=>stats.bossXp,xp:()=>stats.xp-1,xpX:()=>stats.xp-1};
// A row shows what it gives at its current level (MAX counts one bonus level); at 0 it shows what one level gives.
const fxText=(s,v=0)=>{const l=v>0?v+(v>=s.cap?1:0):1;return Object.entries(s.fx).map(([k,x])=>v>0&&S.uncapped&&FXALL[k]?FXT[k].replace("#",Math.floor(FXALL[k]()*1e4)/100)+" in all":FXT[k].replace("#",FXT[k].includes("%")?+(x*l*100).toFixed(1):+(x*l).toFixed(2))).join(", ")+(s.asStr?` · above Strength, each also hits like ${s.asStr} Strength`:"")};
for(const s of STATS)if(s.fx)s.d=fxText(s);
// A requirement on a later (or missing) row would allow a loop; an unreachable level would hide a stat forever.
STATS.forEach((s,i)=>{for(const k in s.req||{}){const p=STAT[k];
  if(!p||STATS.indexOf(p)>=i||s.req[k]>p.cap)console.error("STATS: "+s.id+" needs "+k+" "+s.req[k]+", which is not an earlier stat within its cap")}});
if(Object.keys(STAT).length!==STATS.length)console.error("STATS: duplicate id");
