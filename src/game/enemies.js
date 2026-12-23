"use strict";

/* ---- enemies ---- */
function ecol(e,l=0,s=60){return `hsl(${e.hue} ${s}% ${clamp(55+l,5,95)}%)`}
// Ranged stop distances are independent of hero reach. Only the physical silhouette adds reach.
// Distance gates apply to the rig, not the level roll. Alternate ordinary and command bosses.
const enemyName=id=>id.replaceAll("_"," ").toUpperCase();
// Who walks each stretch of the regions (REG-03), from its first metre to the next entry: later stretches bring tougher
// types and new mixes. An id listed twice comes up twice as often. `fodder` are weak foes that only follow a full-strength
// one in a pack, never alone and never elite. `swarm` is who comes in swarms, and when a boss or an elite calls for help.
const REGION_POOLS=[
  {from:0,foes:["burrhog","bandit_raider","briar_warden"],fodder:[],swarm:["burrhog"]},
  {from:1000,foes:["bandit_assassin","bandit_marksman"],fodder:["burrhog","bandit_raider","briar_warden"],swarm:["burrhog","bandit_assassin"]},
  {from:1500,foes:["bandit_assassin","bandit_marksman","bandit_bruiser","bandit_bruiser"],fodder:["burrhog","bandit_raider","briar_warden"],swarm:["burrhog","bandit_assassin"]},
  {from:2000,foes:["goblin_scout","goblin_archer"],fodder:["burrhog","bandit_raider"],swarm:["goblin_scout"]},
  {from:2500,foes:["goblin_scout","goblin_archer","goblin_sapper"],fodder:["burrhog","bandit_raider"],swarm:["goblin_scout"]},
  {from:3000,foes:["goblin_sapper","goblin_shaman","orc_warrior","goblin_outrider"],fodder:["burrhog","bandit_raider"],swarm:["goblin_scout"]},
  {from:3500,foes:["goblin_shaman","orc_warrior","orc_warrior","goblin_outrider"],fodder:["burrhog","bandit_raider"],swarm:["goblin_scout"]},
  {from:4000,foes:["dire_wolf","dire_wolf","thorn_sentinel"],fodder:["goblin_scout","goblin_archer"],swarm:["dire_wolf"]},
  {from:5000,foes:["sporecap_hermit","dire_wolf","thorn_sentinel"],fodder:["goblin_scout","goblin_archer"],swarm:["dire_wolf"]},
  {from:5500,foes:["sporecap_hermit","thorn_sentinel"],fodder:["goblin_scout","goblin_archer"],swarm:["dire_wolf"]},
  {from:6000,foes:["snapvine","thorn_sentinel","sporecap_hermit"],fodder:["goblin_scout","goblin_archer"],swarm:["dire_wolf"]},
  {from:6500,foes:["snapvine","snapvine","thorn_sentinel","sporecap_hermit"],fodder:["goblin_scout","goblin_archer"],swarm:["dire_wolf"]},
  {from:7000,foes:["crypt_bat","ghoul","ghoul"],fodder:["dire_wolf","thorn_sentinel"],swarm:["crypt_bat"]},
  {from:7500,foes:["crypt_bat","ghoul","skeleton_guard"],fodder:["dire_wolf","thorn_sentinel"],swarm:["crypt_bat"]},
  {from:8000,foes:["gravedigger","candle_wight","ghoul"],fodder:["dire_wolf","thorn_sentinel"],swarm:["crypt_bat"]},
  {from:8500,foes:["gravedigger","candle_wight","skeleton_guard"],fodder:["dire_wolf","thorn_sentinel"],swarm:["crypt_bat"]},
  {from:9000,foes:["pallbearer","skeleton_guard","candle_wight"],fodder:["dire_wolf","thorn_sentinel"],swarm:["crypt_bat"]},
  {from:9500,foes:["pallbearer","pallbearer","skeleton_guard","candle_wight"],fodder:["dire_wolf","thorn_sentinel"],swarm:["crypt_bat"]},
  {from:10000,foes:["rime_archer","frost_seer","glacier_lynx"],fodder:["ghoul","skeleton_guard"],swarm:["glacier_lynx"]},
  {from:10500,foes:["glacier_lynx","rime_archer","rime_guard"],fodder:["ghoul","skeleton_guard"],swarm:["glacier_lynx"]},
  {from:11000,foes:["tusk_harpooner","glacier_lynx","frost_seer"],fodder:["ghoul","skeleton_guard"],swarm:["glacier_lynx"]},
  {from:11500,foes:["tusk_harpooner","rime_guard","rime_archer"],fodder:["ghoul","skeleton_guard"],swarm:["glacier_lynx"]},
  {from:12000,foes:["hoar_yeti","rime_guard","frost_seer"],fodder:["ghoul","skeleton_guard"],swarm:["glacier_lynx"]},
  {from:12500,foes:["hoar_yeti","hoar_yeti","tusk_harpooner","rime_guard"],fodder:["ghoul","skeleton_guard"],swarm:["glacier_lynx"]},
  {from:13000,foes:["reef_nipper","reef_nipper","salt_imp"],fodder:["rime_archer","tusk_harpooner"],swarm:["reef_nipper"]},
  {from:13500,foes:["reef_nipper","salt_imp"],fodder:["rime_archer","tusk_harpooner"],swarm:["reef_nipper"]},
  {from:14000,foes:["salt_imp","salt_imp","reef_nipper"],fodder:["rime_archer","tusk_harpooner"],swarm:["reef_nipper"]},
  {from:15000,foes:["reef_nipper","salt_imp"],fodder:["rime_archer","tusk_harpooner"],swarm:["reef_nipper"]},
  {from:15500,foes:["salt_imp","salt_imp","reef_nipper"],fodder:["rime_archer","tusk_harpooner"],swarm:["reef_nipper"]},
  {from:16000,foes:["soot_salamander","fire_wisp"],fodder:["salt_imp","reef_nipper"],swarm:["soot_salamander"]},
  {from:16500,foes:["soot_salamander","soot_salamander","fire_wisp"],fodder:["salt_imp","reef_nipper"],swarm:["soot_salamander"]},
  {from:17000,foes:["slag_slinger","ash_reaver","soot_salamander"],fodder:["salt_imp","reef_nipper"],swarm:["soot_salamander"]},
  {from:17500,foes:["ash_reaver","slag_slinger","fire_wisp"],fodder:["salt_imp","reef_nipper"],swarm:["soot_salamander"]},
  {from:18000,foes:["kiln_golem","ash_reaver","soot_salamander"],fodder:["salt_imp","reef_nipper"],swarm:["soot_salamander"]},
  {from:18500,foes:["kiln_golem","kiln_golem","ash_reaver","slag_slinger"],fodder:["salt_imp","reef_nipper"],swarm:["soot_salamander"]},
  {from:19000,foes:["twinmaw_hound","dirge_moth","pitfork_fiend"],fodder:["soot_salamander","ash_reaver"],swarm:["twinmaw_hound"]},
  {from:19500,foes:["pitfork_fiend","pitfork_fiend","twinmaw_hound","dirge_moth"],fodder:["soot_salamander","ash_reaver"],swarm:["twinmaw_hound"]},
  {from:20000,foes:["gibbet_crawler","dirge_moth","twinmaw_hound"],fodder:["soot_salamander","ash_reaver"],swarm:["twinmaw_hound"]},
  {from:20500,foes:["gibbet_crawler","hollow_strider","pitfork_fiend"],fodder:["soot_salamander","ash_reaver"],swarm:["twinmaw_hound"]},
  {from:21000,foes:["gorge_devil","hollow_strider","dirge_moth"],fodder:["soot_salamander","ash_reaver"],swarm:["twinmaw_hound"]},
  {from:21500,foes:["gorge_devil","gorge_devil","hollow_strider","gibbet_crawler"],fodder:["soot_salamander","ash_reaver"],swarm:["twinmaw_hound"]},
  {from:22000,foes:["moon_duelist","moon_duelist","sun_knight"],fodder:["twinmaw_hound","dirge_moth"],swarm:["moon_duelist"]},
  {from:23000,foes:["sun_knight","moon_duelist"],fodder:["twinmaw_hound","dirge_moth"],swarm:["moon_duelist"]},
  {from:24000,foes:["sun_knight","sun_knight","moon_duelist"],fodder:["twinmaw_hound","dirge_moth"],swarm:["moon_duelist"]}];
const FODDER_CHANCE=.35;
function regionPool(){return G.dist<REGIONS.at(-1).end?REGION_POOLS.findLast(p=>G.dist>=p.from):null}
// Past the regions, local rigs per biome name. The unlock distances still apply, so later members join on later loops.
const AREA_FOES={
  "Emerald Meadows":["burrhog","bandit_raider","briar_warden","ghoul"],
  "Blossom Vale":["briar_warden","goblin_scout","thorn_sentinel"],
  "Ember Woods":["orc_warrior","bandit_raider","goblin_archer"],
  "Skullpike Camp":["goblin_sapper","goblin_shaman","orc_warrior","goblin_outrider"],
  "Amber Reach":["bandit_assassin","burrhog","salt_imp"],
  "Stormbreak Coast":["goblin_archer","bandit_assassin","salt_imp"],
  "Frostpeak":["dire_wolf","skeleton_guard","rime_guard","rime_archer"],
  "Whalebone Bay":["tusk_harpooner","glacier_lynx","frost_seer"],
  "Jotun Hold":["hoar_yeti","rime_guard","tusk_harpooner"],
  "Mire Hollow":["ghoul","goblin_shaman","thorn_sentinel"],
  "Toadstool Deep":["sporecap_hermit","dire_wolf","thorn_sentinel"],
  "Briarheart":["snapvine","thorn_sentinel","sporecap_hermit"],
  "The Sunken Crown":["skeleton_guard","ghoul","salt_imp"],
  "Siren Shallows":["reef_nipper","salt_imp"],
  "Twilight Grotto":["goblin_shaman","frost_seer","moon_duelist"],
  "Gravemoor":["gravedigger","candle_wight","ghoul"],
  "Ossuary Deep":["pallbearer","skeleton_guard","candle_wight"],
  "Starfall Expanse":["sun_knight","fire_wisp","moon_duelist","hollow_strider"],
  "Cinder Wastes":["ash_reaver","fire_wisp","orc_warrior"],
  "Slagworks":["kiln_golem","slag_slinger","soot_salamander"],
  "The Hollow Sun":["ash_reaver","sun_knight","hollow_strider"],
  "Asphodel Fields":["gibbet_crawler","dirge_moth","twinmaw_hound"],
  "Pandemonium":["gorge_devil","hollow_strider","pitfork_fiend"],
  "Sunspire Terraces":["sun_knight","fire_wisp"],
  "Orrery Heights":["moon_duelist","hollow_strider"]};
// One large foe per area: a legacy boss rig at field size, well under its own boss fight. Never a chapter rig. In the
// regions it may be met before its boss fight (owner, 2026-12-22).
const AREA_SIGNATURE={
  "Emerald Meadows":"iron_boar","Blossom Vale":"siege_tortoise","Ember Woods":"amber_stag","Skullpike Camp":"sunbreaker","Amber Reach":"dune_serpent",
  "Stormbreak Coast":"storm_roc","Frostpeak":"frost_harrow","Whalebone Bay":"abyss_leviathan","Jotun Hold":"ogre_brute","Mire Hollow":"mire_king","Toadstool Deep":"tempest_hydra","Briarheart":"gale_chimera","The Sunken Crown":"reef_tyrant","Siren Shallows":"sky_manta",
  "Twilight Grotto":"prism_scorpion","Gravemoor":"blood_harbinger","Ossuary Deep":"bone_colossus","Starfall Expanse":"thunder_revenant","Cinder Wastes":"cinder_basilisk","Slagworks":"ember_drake","The Hollow Sun":"eclipse_devourer","Asphodel Fields":"rift_manticore","Pandemonium":"blood_harbinger","Sunspire Terraces":"sunbreaker","Orrery Heights":"prism_scorpion"};
const SIGNATURE_HEIGHT=1.75,SIGNATURE_HP=2; // times the Samurai's height (the smallest boss is about 2) and an ordinary foe's HP and XP
const biomeName=()=>typeof World==="undefined"?null:World.biome(G.dist).name; // the biome under the hero
function enemyRig(boss){
  const m=RIG.manifest;
  if(!m)return null;
  if(boss){
    const due=Object.entries(REGION_BOSSES).findLast(([at])=>at<=G.dist)?.[1];
    return G.dist<REGIONS.at(-1).end+500&&RIG.chars[due]?due:roadBoss(Math.floor(G.dist/500)*500);
  }
  const pool=m.enemies.small.filter(id=>!m.combat[id].greater&&!m.combat[id].chapter&&!m.combat[id].held&&RIG.chars[id]&&m.combat[id].unlock<=G.dist); // held: finished art waiting for its region
  if(!pool.length)return null;
  const here=regionPool()?.foes.filter(id=>RIG.chars[id]&&!m.combat[id].held);
  if(here?.length)return pick(here);
  const local=pool.filter(id=>AREA_FOES[biomeName()]?.includes(id));
  return pick(local.length?local:pool); // an unmapped area or one with nothing unlocked keeps the whole pool
}
// Past the regions the last region's bosses take turns at every 500 m, in road order. `skipped` crossings went to a chapter boss.
function roadBoss(at,skipped=0){
  const {end,bosses}=REGIONS.at(-1),pool=Object.values(bosses).filter(id=>RIG.chars[id]);
  return pool[Math.max(0,(at-end)/500-1-skipped)%pool.length]||null;
}
function enemyLoadout(e){
  const id=e.rig,p=RIG.chars[id].parts;
  return {body:id,head:id,weapon:p.weapon?id:null,helmet:p.helmet?id:null,armour:p.armour?id:null,shield:p.shield?id:null};
}
// Reach comes from the rig art (owner, 2026-12-19: hits land on visual contact, so bigger weapons reach further).
// A fighter's strike reach is the farthest its weapon tip (manifest.tips, measured by assemble.py) gets over the strike
// clip, or for an unarmed creature the farthest any part gets; the target's hurtbox front is its body's leading edge.
// Distances are game px from the fighter's ground point; CONTACT lets the tip sink in a little so swings connect.
const GEO={},CONTACT=6;
const weaponEnd=v=>[v.anchor[0]>v.size[0]/2?-v.anchor[0]:v.size[0]-v.anchor[0],0]; // far end of the weapon part along its shaft: the trail and contact follow it
function tipLocal(L,v){const t=RIG.manifest?.tips?.[L.weapon];return t?[t[0]-v.anchor[0],t[1]-v.anchor[1]]:weaponEnd(v)}
function strikeFront(L,style){
  const key="s"+style+JSON.stringify(L);if(key in GEO)return GEO[key];
  if(!RIG.master)return null;
  const wim=L.weapon&&RIG.imgs[L.weapon+"/weapon"];let r=-1e9;
  for(let a=-1;a<=1.001;a+=.125){
    const ly=rigLayers(L,{clip:"strike",pose:a,style});if(!ly)return null;
    for(const[im,v,M]of ly){
      if(wim){if(im!==wim)continue;const[tx,ty]=tipLocal(L,v);r=Math.max(r,M.transformPoint(new DOMPoint(tx,ty)).x)}
      else for(const i of[0,v.size[0]])for(const j of[0,v.size[1]])r=Math.max(r,M.transformPoint(new DOMPoint(i-v.anchor[0],j-v.anchor[1])).x);
    }
  }
  return GEO[key]=r>-1e9?r-RIG.master.ground[0]:null;
}
// Rig points (manifest.points, measured by assemble.py, overridable per rig.json): body box, bar, hit, core, feet.
const rigPt=(id,k)=>RIG.manifest?.points?.[id]?.[k];
function bodyFront(L){
  const key="b"+JSON.stringify(L);if(key in GEO)return GEO[key];
  const h=rigPt(L.body,"hit");if(h&&!L.armour&&RIG.master)return GEO[key]=h[0]-RIG.master.ground[0]; // armour can stick out past the bare body
  const x=RIG.master&&rigExtent(L,{only:["body","head","armour","helmet"]});if(!x)return null;
  return GEO[key]=x[2]-RIG.master.ground[0];
}
const foeScale=e=>RIG_K*e.size;
// Chapter poses expose one mirrored, rig-local point on the existing actor.
// Preserve the world contact plane when the next pose has a different extent.
function exposePart(e,key){
  const point=rigPt(e.rig,key);
  if(!e.boss||!Array.isArray(point)||point.length!==2||!point.every(Number.isFinite)||point[0]<=RIG.master.ground[0])return false;
  const front=foeFront(e);
  e.contact=point;
  e.x+=foeFront(e)-front;
  return true;
}
function partImpact(e){
  if(!e.contact)return null;
  if(staged(e)&&(e.atk||reeling(e))&&!e.dead){ // sparks and numbers follow the limb while it is in play, but stay beside the hero
    const p=stageContact(e),k=foeScale(e),x=e.x+e.ko+(e.step||0)-foeFront(e);
    return {x:clamp(p.x,x-3*k,x+3*k),y:clamp(p.y,GY-60-8*k,GY-20)};
  }
  return {x:e.x+e.ko+(e.step||0)-foeFront(e),y:GY+(e.focusY||0)+(e.contact[1]-RIG.master.ground[1])*foeScale(e)};
}
// A towering enemy's wings can project far beyond its legs. Meet the sword
// at the lower silhouette while keeping the whole creature in the camera.
function foeFront(e){
  const low=e.contact||(e.boss&&rigPt(e.rig,"low"));
  const b=low?low[0]-RIG.master.ground[0]:bodyFront(enemyLoadout(e));
  return b==null?30*e.size:b*foeScale(e);
}
// Creature profiles measure the forward projection at their authored scale.
const extraReach=e=>(e.p.frontExtent||0)*e.size/e.p.scale;
function heroReach(e,weapon=S.look.weapon){
  const tip=strikeFront({...S.look,weapon},WEAPON_COMBAT[weapon]?.style);
  return tip==null?96+e.size*14+extraReach(e)+(WEAPON_COMBAT[weapon]?.reach??0):tip*RIG_K+foeFront(e)-CONTACT;
}
function meleeRange(e){
  const tip=strikeFront(enemyLoadout(e),e.style),hb=bodyFront(S.look);
  return tip==null||hb==null?84+e.size*14+extraReach(e):tip*foeScale(e)+hb*RIG_K-CONTACT;
}
const RANK=48; // extra reach for a melee foe standing behind another, so a pack attacks together
const PILE_WAIT=45; // melee foes wait this far behind their spot and step in to swing
const HOP_T=.4,HOP_V=300,HOP_REST=2.6,HOP_MAX=2; // shooter retreat hop: duration, speed, rest, and hops per shooter (unlimited hops made a chase take 10 to 20 s in bot runs)
const ranged=e=>e.style==="arrow"||e.style==="spell";
// Regions (owner, 2026-12-22): every type has one fixed health, damage and XP, whatever the hero's level or the metre it
// stands on. A row is for a type with multipliers of 1. `foes` are the types at home there: they keep that row in later
// regions, as fodder. A type without a home yet takes the row it stands in. `bosses` are the only boss crossings there, always
// on a multiple of 500 m. The one at the region's end is its gate. Each rig's unlock distance repeats its crossing.
// `effects` is what a region switches on, and from which metre. It then stays on for the rest of the road. `affixes` is how
// many abilities its elites carry.
const REGIONS=[
  {name:"Bandits",end:2000,hp:200,dmg:12,xp:40,foes:["burrhog","bandit_raider","briar_warden","bandit_assassin","bandit_marksman","bandit_bruiser"],
    bosses:{500:"iron_boar",1000:"gale_chimera",2000:"ogre_brute"},
    effects:{elites:700,plate:1000,moon:1000,swarms:1500,heavies:1500,adds:1500},affixes:1},
  {name:"Goblin Warcamp",end:4000,hp:340,dmg:24,xp:55,foes:["goblin_scout","goblin_archer","goblin_shaman","orc_warrior","goblin_sapper","goblin_outrider"],
    bosses:{2500:"siege_tortoise",3000:"sunbreaker",4000:"orc_warchief"},
    effects:{},affixes:2},
  {name:"Thornwood",end:7000,hp:580,dmg:45,xp:90,foes:["dire_wolf","thorn_sentinel","sporecap_hermit","snapvine","root_ox","thorn_elder"],
    bosses:{5000:"amber_stag",6000:"mire_king",7000:"tempest_hydra"},
    effects:{},affixes:2},
  {name:"Crypt",end:10000,hp:1000,dmg:68,xp:130,foes:["ghoul","skeleton_guard","crypt_bat","gravedigger","candle_wight","pallbearer"],
    bosses:{8000:"bone_colossus",9000:"thunder_revenant",10000:"wraith_knight"},
    effects:{},affixes:3},
  {name:"Frozen North",end:13000,hp:1700,dmg:88,xp:170,foes:["rime_archer","frost_seer","rime_guard","glacier_lynx","tusk_harpooner","hoar_yeti"],
    bosses:{11000:"storm_roc",12000:"frost_harrow",13000:"dusk_wyrm"},
    effects:{},affixes:3},
  {name:"Sunken Coast",end:16000,hp:2900,dmg:112,xp:215,foes:["reef_nipper","salt_imp","reed_hydra","coil_archer","reef_widow","lantern_eel"],
    bosses:{14000:"reef_tyrant",15000:"sky_manta",16000:"abyss_leviathan"},
    effects:{},affixes:3},
  {name:"Cinder Wastes",end:19000,hp:4900,dmg:140,xp:270,foes:["soot_salamander","fire_wisp","slag_slinger","ash_reaver","kiln_golem","cinder_drake"],
    bosses:{17000:"dune_serpent",18000:"cinder_basilisk",19000:"ember_drake"},
    effects:{},affixes:3},
  {name:"Underworld",end:22000,hp:8300,dmg:170,xp:335,foes:["twinmaw_hound","dirge_moth","pitfork_fiend","gibbet_crawler","gorge_devil","hollow_strider"],
    bosses:{20000:"blood_harbinger",21000:"rift_manticore",22000:"eclipse_devourer"},
    effects:{},affixes:3},
  {name:"Celestial Court",end:25000,hp:14000,dmg:205,xp:420,foes:["moon_duelist","sun_knight","quarry_guard","bell_knight","bronze_herald","crown_sentinel","astral_ram"],
    bosses:{23000:"prism_scorpion",24000:"hollow_gaze",25000:"veiled_seraph"},
    effects:{},affixes:3}];
// The forgiving first kilometre, as final [health, damage, XP]. The trio keeps these values for good and turns into one-hit
// fodder. `large` is the area's large foe (owner: weaker here only). `bosses` are crossings with their own values: all but 3, 5, 6, 8, 9, 11, 12, 14, 15, 17, 18, 20, 21, 23 and 24 km.
const OPENING={end:1000,foes:{burrhog:[8,1,6],bandit_raider:[16,2,12],briar_warden:[30,3,20]},large:[16,2,15],
  bosses:{500:[320,14,250],1000:[450,14,1220],2000:[1600,80,1600],2500:[1600,42,1664],4000:[4400,260,2464],7000:[9000,460,4392],10000:[21000,9100,5824],13000:[52800,10000,7616],16000:[102000,2940,10492],19000:[83000,6600,13068],22000:[420000,23400,16348],25000:[1180000,41000,18816]}}; // 1, 2, 2.5, 4, 7, 10, 13, 16 and 19 km are tuned to a person who dodges late or misses the cue (owner, 2026-12-22). 22 and 25 km are harder than the formula, which everyone beat first time
// Mini-boss and gate boss, times the row and the boss's own multipliers.
const REGION_MINI=[5,2.2,25],REGION_GATE=[20,12,40];
// The World boss chapter: fixed too, one gentle step above region 9 and again every block of 2 km, the last row for good.
// Every foe there takes the chapter's row, wherever its home is, as in a later rank. World bosses are the gates.
const CHAPTER_ROAD=25000; // here and not in save.js, because Rig Studio reads this file only
const CHAPTER_ROW={hp:20000,dmg:235,xp:490},CHAPTER_STEP={hp:1.4,dmg:1.14,xp:1.16},CHAPTER_BLOCK=2000,CHAPTER_BLOCKS=9;
function chapterRow(at){
  const n=Math.min(CHAPTER_BLOCKS-1,Math.floor((at-CHAPTER_ROAD)/CHAPTER_BLOCK));
  return Object.fromEntries(Object.keys(CHAPTER_ROW).map(k=>[k,CHAPTER_ROW[k]*CHAPTER_STEP[k]**n]));
}
const inChapter=at=>at>=CHAPTER_ROAD&&at<Infinity;
const regionBoss=(at,p)=>REGIONS.some(r=>r.end===Math.floor(at/500)*500)||inChapter(at)&&p.chapter?.startsWith("W")?REGION_GATE:REGION_MINI; // the last gate stands where the chapter road begins
// Fixed [health, damage, XP] of a type at a distance, or null on the old road between the last region and the chapter. kind is "boss", "large" or nothing.
function regionStats(id,p,at,kind){
  const boss=kind==="boss",early=at<OPENING.end,tier=boss?regionBoss(at,p):[1,1,1];
  if(boss&&OPENING.bosses[Math.floor(at/500)*500])return OPENING.bosses[Math.floor(at/500)*500];
  if(boss)at=Math.floor(at/500)*500-1; // the boss on a boundary closes the region behind it
  const here=REGIONS.findIndex(r=>at<r.end),times=(v,m)=>[v[0]*p.health*m[0],v[1]*p.power*m[1],v[2]*p.health*m[2]];
  if(inChapter(at)){const row=chapterRow(at);return times([row.hp,row.dmg,row.xp],tier)}
  if(here<0)return null;
  if(!boss&&OPENING.foes[id])return OPENING.foes[id];
  if(early&&kind)return boss?OPENING.bosses[500]:OPENING.large;
  const home=REGIONS.findIndex(r=>r.foes.includes(id)),row=REGIONS[home<0?here:Math.min(here,home)];
  return times([row.hp,row.dmg,row.xp],tier);
}
// Where Practice and Rig Studio meet a type: its home region, or a boss's own crossing. Infinity means it has no fixed stats yet.
function practiceAt(id,p,boss){return boss?p.unlock:(REGIONS.find(r=>r.foes.includes(id))?.end??Infinity)-1}
const REGION_BOSSES=Object.assign({},...REGIONS.map(r=>r.bosses));
const EFFECT_FROM=Object.assign({},...REGIONS.map(r=>r.effects)),effectOn=k=>G.dist>=EFFECT_FROM[k];
// The next boss crossing after a distance, chapters aside.
function bossAfter(at){
  let next=Math.max(500,(Math.floor(at/500)+1)*500);
  while(next<=REGIONS.at(-1).end&&!REGION_BOSSES[next])next+=500;
  return next;
}
// Past the last region the old scaling still runs, but reads a shorter distance so its first foes are one gentle step up.
// Each region that is added re-tunes the shift. Bosses, chapters and gear keep the real distance for when they appear.
const OLD_SHIFT=18500; // the regions now reach the chapter, so nothing reads the old stats: this only keeps route tiers off (REG-20 deletes both)
const scaleDist=()=>G.dist<REGIONS.at(-1).end?G.dist:Math.min(G.dist,CHAPTER_ROAD)-OLD_SHIFT; // the chapter has fixed stats, so nothing climbs there
// Depth scaling (simulated: without it the hero's compounding stats made 6 km+ bosses fall in 3 s). Extra HP and damage
// grow faster than the level roll, so a build has to keep improving.
const depthHp=d=>1+Math.pow(Math.max(0,d-500)/1100,1.5),depthDmg=d=>1+Math.pow(Math.max(0,d-500)/3000,1.3);
// Counter-archetypes (difficulty plan step 3): stats alone should not answer every foe. Armour takes a flat bite out of every
// hit, so a few big hits (finisher, crit, specials) beat many small ones; bruisers hit for a share of max HP, so stacking
// Vitality stops being a free answer. Flat amounts follow the foe's own HP, so they scale with depth, not with the hero.
const ARCH={skeleton_guard:"armour",sun_knight:"armour",siege_tortoise:"armour",bone_colossus:"armour",amber_stag:"armour",prism_scorpion:"armour",
  orc_warrior:"bruiser",ash_reaver:"bruiser",ogre_brute:"bruiser",orc_warchief:"bruiser",reef_tyrant:"bruiser",iron_boar:"bruiser",mire_king:"bruiser"};
// Elite affixes (difficulty plan step 5): each elite gets abilities with a visible label, as many as its region says,
// so certain foes stay hard for any build and each asks for a different answer.
const AFFIXES=["shielded","hasted","vampiric","warded","summoner","unyielding"];
const AFFIX_NAME={shielded:"SHIELDED",hasted:"HASTED",vampiric:"VAMPIRIC",warded:"WARDED",summoner:"SUMMONER",unyielding:"UNYIELDING"};
function addAffixes(e){
  const n=REGIONS.find(r=>G.dist<r.end)?.affixes??3, // the old road past the regions; a fourth affix per route tier made elites take 60 to 100 s (bot), so tiers add HP only
    pool=AFFIXES.slice();e.affix=[];
  while(e.affix.length<n){const a=pool.splice(rint(0,pool.length-1),1)[0];e.affix.push(a);e[a]=true}
  if(e.shielded)e.armor=(e.armor||0)+Math.round(e.maxHp/(ARMOUR_K*2.2)); // as much again as an armoured foe
  if(e.hasted){e.spd*=1.4;e.haste=.7}
  if(e.unyielding){e.maxHp=Math.round(e.maxHp*1.25)}
}
function swarmify(foe){foe.maxHp=foe.hp=Math.max(1,Math.round(foe.maxHp*SWARM_HP));foe.dmg=Math.max(1,Math.round(foe.dmg*SWARM_DMG));foe.xp=Math.round(foe.xp*SWARM_HP);if(RIG.chars[foe.rig].motion)foe.size*=.85}
const ADAPT_BOSS_TTK=20,ADAPT_ELITE_TTK=10,ADAPT_TRASH_TTK=2; // targets sit above the 15 s / 8 s goals: trash-measured DPS undershoots a boss fight's
// Damage per second while an enemy is in reach, over roughly the last minute of fighting (both sums decay together)
const heroDps=()=>G.dpsT>3?G.dpsD/G.dpsT:0;
// Area effects (difficulty plan step 7): four areas punish one way of stacking, so where a build is weak changes with the
// scenery. Each covers its one area, never a whole region (owner, 2026-12-22). Mire is region 3's, Chill region 5's, Burn region 7's and Eclipse region 8's. The Crypt and the Celestial Court have none.
const BIOME_MOD={"Frostpeak":["chill","CHILL: slower walk and swings"],"Mire Hollow":["mire","MIRE: regen and leech halved"],
  "Cinder Wastes":["burn","BURN: lose HP while fighting"],"The Hollow Sun":["eclipse","ECLIPSE: crits hit softer"]};
// Route tiers (difficulty plan step 8): difficulty steps up at 7,000 m and every 6,500 m thereafter, on scaleDist, never inside a region. Each step is a tier that makes
// every foe tougher and elites stranger, so a hero who has stacked everything still meets new pressure.
const TIER_FIRST=7000,TIER_LEN=6500,TIER_HP=1.5,TIER_DMG=1.25,TIER_XP=1.2;
const routeTier=()=>practice||G.dist<REGIONS.at(-1).end||scaleDist()<TIER_FIRST?0:1+Math.floor((scaleDist()-TIER_FIRST)/TIER_LEN);
function biomeMod(){
  if(practice)return null;
  const name=biomeName();
  return BIOME_MOD[name]?{key:BIOME_MOD[name][0],text:name.toUpperCase()+" · "+BIOME_MOD[name][1]}:null;
}
// Blood Moon (owner, 2026-12-20: trigger on a combo of distance and a timer): see moonUpdate in campaign.js.
const MOON_FIRST=90,MOON_GAP=[150,210],MOON_LEN=60,MOON_HP=1.3,MOON_DMG=1.2,MOON_XP=1.5,MOON_DROP=2;
const PLATE_HP=.25,PLATE_TAKEN=.5;
const HEAVY_WIND=1.6,HEAVY_PCT=.3,HEAVY_ELITE_PCT=.2;
const ARMOUR_K=40,BRUISER_PCT=.03,BRUISER_BOSS_PCT=.07;
// Heights are measured against the bare Samurai, independent of gear and transparent margins.
const HORRORS={wraith_knight:"knight",dusk_wyrm:"dragon",hollow_gaze:"eye",veiled_seraph:"angel"};
// Past the regions: what a boss adds to an ordinary foe's damage. Only a giant's light attacks use its damage, its heavies take a share of max HP.
const bossMight=id=>HORRORS[id]?5:1.3;
function bossScale(id,p){
  const height=key=>RIG.master.ground[1]-rigPt(key,"bar")[1];
  const ratio=p.height??({dragon:5,knight:4,eye:5,angel:6})[HORRORS[id]]??
    Math.min(6,1.7+p.unlock/1500+(p.unlock>=3500?.65:0));
  return Math.max(p.scale,ratio*height("samurai")/height(id));
}
// Family describes behaviour. Only rigs with custom anatomy have a motion map.
function enemyScale(id,p,boss){
  if(!RIG.chars[id].motion)return 1;
  return boss?bossScale(id,p):p.scale;
}
function makeEnemy(lvl,boss,rig=enemyRig(boss),elite=false){
  if(!rig)return null;
  const p=RIG.manifest.combat[rig],size=enemyScale(rig,p,boss);
  const el=elite&&!boss; // elites: tougher normal enemies, worth more XP
  const at=practice?practiceAt(rig,p,boss):G.dist,fixed=regionStats(rig,p,at,boss?"boss":RIG.manifest.enemies.big.includes(rig)?"large":"");
  const bulk=boss?(fixed?regionBoss(at,p)[0]:3.5):el?2.2:1,might=boss?(fixed?1:bossMight(rig)):el?1.35:1;
  const gate=boss&&fixed&&regionBoss(at,p)===REGION_GATE; // gate bosses are exempt from the Blood Moon (owner, 2026-12-22)
  const moon=G.moon&&!gate?[MOON_HP,MOON_DMG,MOON_XP]:[1,1,1];
  let hp,dmg,xp;
  if(fixed){ // nothing but an elite and the Blood Moon changes these
    const b=el?bulk:1;
    hp=fixed[0]*b*moon[0];dmg=fixed[1]*might*moon[1];xp=fixed[2]*b*moon[2];lvl=1; // the level roll would only shorten cooldowns
  }else{
    const at=scaleDist(),dh=practice?1:depthHp(at),baseHp=rnd(.9,1.1)*bulk*p.health,tier=routeTier();
    hp=(16+lvl*9)*baseHp*dh*TIER_HP**tier*moon[0];
    dmg=(3+lvl*.7)*moon[1]*rnd(.9,1.1)*might*p.power*(practice?1:depthDmg(at))*TIER_DMG**tier;
    xp=(6+lvl*4)*(boss?6:1)*baseHp*Math.sqrt(dh)*TIER_XP**tier*moon[2]; // XP follows only the square root of the depth HP, so levels do not run away
  }
  const e={boss,horror:HORRORS[rig],elite:el,lvl,size,hue:rint(0,359),rig,p,style:p.style,
    maxHp:Math.round(hp),
    dmg:Math.max(1,Math.round(dmg)),
    spd:36*p.speed,hp:0,x:W+60,cd:rnd(.12,.38),hurt:0,dead:0,seed:Math.random()*100,
    atk:0,hit:0,ko:0,moving:true,phase:1,cycle:0,guarding:false,
    xp:Math.round(xp)};
  if(e.style==="block")e.cd=1.1;
  e.arch=ARCH[rig];
  if(boss||p.greater)e.x+=(rigPt(rig,"body")[2]-RIG.master.ground[0])*foeScale(e);
  if(e.arch==="armour")e.armor=Math.round(e.maxHp/(ARMOUR_K*bulk)); // about a quarter of an on-curve hit
  if(e.arch==="bruiser")e.pct=boss?BRUISER_BOSS_PCT:BRUISER_PCT;
  // Soft adaptive scaling (difficulty plan step 6): a boss or elite that the hero's measured damage per second would drop
  // faster than the target gets more HP (and a little more damage), so stacking still shows but never trivialises
  // it. Driven by real damage dealt, because tap rate, not stats, made 6 km bosses fall in 2 s in bot runs.
  // Uncapped, with trash included (owner, 2026-12-21): stat levels are unlimited, so enemies must keep pace with any build.
  // Never inside a region: fixed stats there (owner, 2026-12-22).
  const dps=heroDps();
  if(!practice&&!fixed&&dps>0){
    const target=boss?ADAPT_BOSS_TTK:el?ADAPT_ELITE_TTK:ADAPT_TRASH_TTK,fast=e.maxHp/dps;
    if(fast<target){const m=Math.pow(target/fast,.7);e.maxHp=Math.round(e.maxHp*m);e.dmg=Math.round(e.dmg*(1+(m-1)/6));e.adapt=m}
  }
  if(el&&!practice)addAffixes(e);
  // Boss armour plate (plan step 5b, owner delegated the design 2026-12-20): once regions switch it on, a boss wears a plate worth
  // PLATE_HP of its max HP. While it holds, hits do only PLATE_TAKEN of their damage to the boss but wear the plate down in full;
  // breaking it staggers the boss. One generic rule for all 27 bosses, so no per-boss art is needed.
  if(boss&&(practice||effectOn("plate")))e.plate=e.plateMax=Math.round(e.maxHp*PLATE_HP);
  e.hp=e.maxHp;return e;
}
