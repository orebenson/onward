const WEAPON_COMBAT={
  reef_hook:{style:"blade",interval:.88,damage:.95,note:"Close slash · 12% shorter interval · short reach · −5% damage"},
  trench_fork:{style:"lance",damage:.9,prongs:{count:2,ratio:.3},note:"Finisher adds two prong strikes for 30% each · −10% damage"},
  undertow_axe:{style:"axe",interval:1.12,undertow:.35,note:"Finisher draws back out of normal hits for 0.35 s · 12% slower"},
  guard_sword:{style:"blade",damage:.92,parry:.75,note:"Parries ordinary hits for 25% and primes a counter · −8% damage"},
  regent_halberd:{style:"lance",interval:1.15,reach:14,sweep:{range:150,damage:.3},note:"Finisher sweeps every foe within reach · 15% slower"},
  crown_splitter:{style:"blade",interval:1.1,solo:1.4,note:"+40% against a lone foe · 10% slower"},
  bark_maul:{style:"maul",interval:1.2,stagger:.55,note:"Finisher staggers ordinary attacks · 20% slower"},
  thorn_spear:{style:"lance",damage:.87,reach:23,follow:{range:105,count:2,damage:.42},note:"Finisher pierces two · −13% direct damage"},
  summit_edge:{style:"blade",interval:1.15,finisher:1.65,note:"65% stronger finisher · 15% slower"},
  scale_knife:{style:"blade",openerCost:12,damage:.91,note:"Short blade · 12 stamina opener · −9% damage"},
  fang_pike:{style:"lance",damage:.89,afterHit:{delay:.28,ratio:.2},note:"Long reach · delayed sting · −11% direct damage"},
  coil_saber:{style:"blade",interval:1.12,afterHit:{delay:.16,ratio:.48,finisher:true},note:"Return cut after finishers · 12% slower"},
  quarry_blade:{style:"blade",interval:.88,damage:.92,note:"Quarry Blade · quick cuts · −8% strike damage"},
  pillar_lance:{style:"lance",reach:22,damage:.9,follow:{range:80,count:1,damage:.45},note:"Pillar Lance · piercing thrust · −10% strike damage"},
  fault_axe:{style:"axe",interval:1.12,plate:1.4,note:"Fault Axe · +40% plate wear · 12% longer interval"},
  samurai:{style:"blade",note:"Blade · varied cuts and thrusts"},
  jade_sabre:{style:"blade",interval:.88,damage:.92,note:"Quick blade · 12% shorter attack interval · −8% strike damage"},
  thorn_lance:{style:"lance",reach:20,damage:.9,follow:{range:72,count:1,damage:.45},note:"Lance · +20 reach · −10% strike damage · finisher pierces one nearby foe"},
  storm_maul:{style:"maul",interval:1.25,damage:1.2,throughGuard:.5,follow:{range:112,count:2,damage:.35},note:"Heavy · +20% strike damage · 25% longer attack interval · guard pressure and a crowd finisher"},
  tide_axe:{style:"axe",interval:1.1,damage:1.1,throughGuard:.5,note:"Axe · +10% strike damage · 10% longer attack interval · stronger against guards"}
};
const WEAPON_FAMILIES={
  samurai:["crescent_samurai","neris","roman_legionnaire","solara","dune_khopesh","fin_falchion","foxfire_blade"],
  jade_sabre:["rose_rapier","sunblade","wind_shear"],
  thorn_lance:["abyss_harpoon","branch_fork","hive_pike","riptide_trident","starfall_glaive"],
  storm_maul:["oni_club","spore_mallet","magma_fist"],
  tide_axe:["bolt_cleaver","crow_pick","frost_splitter","ratchet_axe","rift_splitter","lunar_sickle","talon_hook"]
};
for(const [base,ids] of Object.entries(WEAPON_FAMILIES)){
  for(const id of ids)WEAPON_COMBAT[id]=WEAPON_COMBAT[base];
}
// Giant swords keep an existing move class. Only the art, and the reach measured from it, is oversized.
Object.assign(WEAPON_COMBAT,{
  gatebreaker:{...WEAPON_COMBAT.storm_maul,poseMax:.5,note:"Giant sword · +20% strike damage · 25% longer attack interval · guard pressure and a crowd finisher"},
  noonfall:{...WEAPON_COMBAT.tide_axe,poseMax:.5,note:"Giant sword · +10% strike damage · 10% longer attack interval · stronger against guards"},
  glacier_tomb:{...WEAPON_COMBAT.samurai,poseMax:.5,note:"Giant sword · varied cuts and thrusts"}
});
// Mantles pivot behind the body. Animate only that layer so the weapon
// tip follows the same contact path in the game and the Moves preview.
function wingBeat(time,dive,dodge,cast,reduced){
  const idle=Math.sin(time*9);
  if(reduced)return .25*idle-.45*dive+.5*dodge;
  const fan=Math.max(dodge,cast);
  return idle*(1-Math.max(dive,fan))-1.55*dive+1.8*fan;
}
const ARMOUR_COMBAT={
  deepwatch:{note:"Diving bell · −15% heavy-hit damage"},
  voidwalker:{note:"Flight · a successful dodge restores 10 more stamina"},
  leviathan:{note:"Sea-serpent pauldrons · +15% damage to bosses"},
  abyssal:{note:"Flight · heal 5% of hit damage, at most 2% max HP per hit"},
  trench_warden:{note:"Anchor chains · a finisher halves the next normal hit within 3 s"},
  void_sovereign:{note:"Special · basic hits store 25% of their damage, released in one capped pulse"},
  crown_guard:{taken:.9,note:"Fluted gorget · −10% damage taken"},
  bannerlord:{note:"Flight · +15% damage from the third connected hit on"},
  thousand_blades:{note:"Sword halo · finishers call one extra blade for 30%"},
  undying_king:{note:"Ghost crown · +50% healing received below 35% HP"},
  royal_ascendant:{note:"Flight · +20% critical damage"},
  last_dynasty:{note:"Special · the next three connected basic attacks each call one soldier"},
  rootbound:{note:"Bark · +0.3% HP regen"},
  mosswing:{note:"Flight · +25% healing received"},
  fault_knight:{note:"Split granite · +20% finisher damage"},
  cloudpeak:{note:"Flight · +25% damage to elites"},
  earthshaker:{note:"Seismic boots · finishers splash 35% to nearby foes"},
  living_fortress:{note:"Special · a stone ward absorbs the next heavy hit and sends one shockwave back"},
  feathercoil:{note:"Flight · combo openers cost 4 less stamina"},
  scaleguard:{note:"Scales · 20% less projectile damage"},
  gale_viper:{note:"Flight · lunges cost 5 less stamina"},
  coil_knight:{note:"Shield · blocking damage primes a counter"},
  sky_leviathan:{note:"Flight · +20% opening strike damage"},
  ouroboros:{note:"Special · dodge to recover stamina and prime one venom strike"},
  titan:{note:"Riveted plates · +6% HP"},
  ancient_titan:{note:"Pillar guard · +2.5% guard"},
  runic_ascendant:{note:"Flight · +20% stamina recovery"},
  stonewing:{note:"Flight · stronger perfect-dodge counter"},
  worldbreaker:{note:"Fractured stone · +30% plate wear"},
  primordial_giant:{note:"Special · a spectral giant echoes your next finisher for four seconds"},
  jade_ranger:{interval:.9,taken:1.1,note:"Light · 10% shorter attack interval · +10% damage taken"},
  dawn_guard:{interval:1.12,taken:.85,note:"Heavy · −15% damage taken · 12% longer attack interval"},
  ember_oni:{damage:1.12,taken:1.08,note:"Aggressive · +12% strike damage · +8% damage taken"}
};
for(const id of ["cinder_fox","moon_hare","sky_courier"])ARMOUR_COMBAT[id]=ARMOUR_COMBAT.jade_ranger;
for(const id of ["caldera_regent","glacier_warden","volcano_smith","scarab_lord"])ARMOUR_COMBAT[id]=ARMOUR_COMBAT.dawn_guard;
for(const id of ["sunfire_archon","thunder_ram"])ARMOUR_COMBAT[id]=ARMOUR_COMBAT.ember_oni;
const BLADE_EXCHANGES=[
  [{arc:-.65,pose:.9,lean:2},{arc:.65,pose:-.82,lean:3},{arc:-.34,pose:1.15,lean:2}],
  [{arc:.1,pose:.45,lean:8,thrust:true},{arc:-.72,pose:1,lean:3},{arc:.66,pose:-1.1,lean:2}],
  [{arc:.84,pose:-.88,lean:3},{arc:-.28,pose:.76,lean:4},{arc:.35,pose:1.2,lean:3}]
];
const LANCE_EXCHANGE=[
  {arc:-.13,pose:.32,lean:7,thrust:true},{arc:.22,pose:-.37,lean:7,thrust:true},
  {arc:-.05,pose:.47,lean:9,thrust:true}
];
const MAUL_EXCHANGE=[
  {arc:.78,pose:1.02,lean:2},{arc:-.48,pose:.72,lean:4},
  {arc:1.1,pose:1.35,lean:5}
];
const AXE_EXCHANGE=[
  {arc:-.98,pose:-.72,lean:3},{arc:.78,pose:.92,lean:3},
  {arc:1.38,pose:1.4,lean:6}
];
const ALTERNATE_EXCHANGES={
  lance:[
    {arc:.52,pose:-.72,lean:4},{arc:-.32,pose:.62,lean:9,thrust:true},
    {arc:.03,pose:.22,lean:13,thrust:true}
  ],
  maul:[
    {arc:-.4,pose:-.96,lean:4},{arc:.22,pose:1.16,lean:6},
    {arc:1.46,pose:1.44,lean:7}
  ],
  axe:[
    {arc:.46,pose:1.04,lean:6},{arc:-.92,pose:-1.12,lean:1},
    {arc:.86,pose:1.32,lean:8}
  ]
};
function weaponExchange(style, variant=0){
  if(variant%2&&ALTERNATE_EXCHANGES[style])return ALTERNATE_EXCHANGES[style];
  if(style==="blade")return BLADE_EXCHANGES[variant%BLADE_EXCHANGES.length];
  if(style==="lance")return LANCE_EXCHANGE;
  if(style==="maul")return MAUL_EXCHANGE;
  if(style==="axe")return AXE_EXCHANGE;
  return BLADE_EXCHANGES[variant%BLADE_EXCHANGES.length];
}
function weaponStrokePose(stroke, progress){
  return stroke?stroke.pose*Math.sin(Math.PI*progress)*Math.sin((progress-.24)*Math.PI*1.35):undefined;
}
