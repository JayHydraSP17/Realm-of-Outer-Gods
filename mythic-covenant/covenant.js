(function(){"use strict";
var C=window.CHAR||{};
var KEY=(C.id||"sheet")+"_v3:sheet";
/* ===================== GESTALT ATTACKS · DYNAMIC REACTIONS · REVISED MONK ===================== */
/* Extra Attacks stack across gestalt classes (Handbook). Each class lists the class levels that add one attack. */
var EA_TABLE=[[/fighter|banneret/i,[5,11,20]],[/sword\s*saint/i,[5,13]],[/duskworn/i,[5,11]],[/plantsmith/i,[5]],
 [/monk|barbarian|paladin|ranger|warlord|vagabond|ravager|troubadour/i,[5]]];
function eaDefault(name){for(var i=0;i<EA_TABLE.length;i++)if(EA_TABLE[i][0].test(name||""))return EA_TABLE[i][1].slice();return [];}
/* A tracker that already exists in a save keeps its value; only brand-new trackers start full. */
function markRes(d){S.resInit=S.resInit||{};Object.keys((d&&d.res)||{}).forEach(function(k){S.resInit[k]=1;});}
function monkLevel(){var l=0;(S.classes||[]).forEach(function(c){if(/monk/i.test(c.name||""))l+=Math.max(0,+c.level||0);});return l;}
/* J.T.'s Revised Monk: Ki pool is double the baseline (one per monk level), minimum 4, +5 at 10/20/30/40/50. */
function jtKi(L){return L<=0?0:Math.max(4,2*L)+5*Math.floor(L/10);}
function maDice(L){return 1+[5,10,17].filter(function(x){return L>=x;}).length;}
var MA_WEAPONS=[["Fist",6,"Bludgeoning","Default"],["Elbow",8,"Piercing","Ignores temp HP"],["Knee",8,"Piercing","5 ft knockback"],["Kick",10,"Bludgeoning","5 ft reach, +10 ft knockback, Vulnerable on a miss"]];
var JT_FEATURES=[[1,"Ki Surge","Ki pool doubled (minimum 4), +5 Ki at monk 10, 20, 30, 40 and 50."],[1,"Athletic Flow","After any successful attack in a chain, attempt a grapple or shove as a free action, using Acrobatics instead of Athletics if you like."],
 [1,"Unarmed weapons","Fist d6 · Elbow d8 (ignores temp HP) · Knee d8 (5 ft knockback) · Kick d10 (5 ft reach, +10 ft knockback, Vulnerable on a miss)."],
 [1,"2024 monk buffs","Flurry of Blows, Patient Defense and Step of the Wind as written for the 2024 monk (Flurry is three strikes from monk 10)."],
 [2,"Parry","Exclusive Dynamic Reaction. When a melee attack hits you, both roll attacks; higher wins. Win: the hit is cancelled and your strike lands. Lose: the hit lands with +20% damage."],
 [5,"Martial arts dice","+1 damage die at monk 5, 10 and 17."],[6,"Stillness of Mind","Proficiency in all saving throws and resistance to psychic damage."],
 [14,"Ki Siphon","Touch a magical weapon to take its enchantment into your limbs (and its charges) until the end of combat or your next siphon."],
 [20,"Enlightenment","Flurry, Patient Defense and Step of the Wind cost 0 Ki; one Ki ability per turn even at 0 Ki; advantage on DEX and WIS saves; +4 DEX and +4 WIS."]];
(function(){C.resources=(C.resources||[]).slice();
 var hasMonk=(C.classes||[]).some(function(c){return /monk/i.test(c.name||"");});
 C.resources.forEach(function(r,i){if(r.id==="ki"&&hasMonk&&C.kiFormula!==false){C.resources[i]=Object.assign({},r,{max:undefined,maxFn:function(){return jtKi(monkLevel());},note:r.note||"J.T. Revised Monk",rest:r.rest||"short",fillNew:true});}});
 if(hasMonk&&!C.resources.some(function(r){return r.id==="ki";}))C.resources.unshift({id:"ki",name:"Ki",maxFn:function(){return jtKi(monkLevel());},rest:"short",steps:[1,3],note:"J.T. Revised Monk",color:"#c2abff",fillNew:true});
 if(!C.resources.some(function(r){return /tempo/i.test(r.id+" "+r.name);}))C.resources.push({id:"tempo",name:"Tempo",maxFn:function(d){return d.pb;},rest:"short",steps:[1],note:"PB · Feints, Deflects and Tempo Moves · short rest",color:"#5fd2c0",fillNew:true});
 /* Tempo Moves (Mythic Covenant Reference · Tempo & Feinting): every character can spend Tempo on these */
 var TID=(C.resources.filter(function(r){return /tempo/i.test(r.id+" "+r.name);})[0]||{id:"tempo"}).id;
 function TM(n,k,c,t){var p={res:{}};p.res[TID]=c;return {n:n,k:k,cost:c+" Tempo",pay:p,text:t};}
 C.kit=(C.kit||[]).slice();if(!C.kit.some(function(x){return x.id==="tempo-moves";}))C.kit.push({id:"tempo-moves",title:"Tempo Moves",sub:"any character · spend Tempo (PB per short rest)",items:[
  TM("Catch Your Breath","free",2,"On your turn, gain <b>1 extra Dynamic Reaction</b> until the start of your next turn. It can take you above your normal maximum."),
  TM("Measured Strike","free",1,"Time the opening: a called shot's AC modifier is <b>halved</b> (round down) for that attack. <i>Limb Targeting.</i>"),
  TM("Quickstep","free",1,"<b>+10 ft</b> movement this turn."),
  TM("Keep the Pressure","free",1,"On a hit, the target loses an <b>extra 5 Morale</b>."),
  TM("Find Your Footing","free",1,"Stand up from <b>prone</b> without spending movement."),
  TM("Shrug It Off","free",1,"Ignore one <b>Tier I physical</b> status's effect until the start of your next turn. It stays on you, its duration keeps running, and anything that checks for it still counts.")]});
})();
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function clone(o){return JSON.parse(JSON.stringify(o==null?null:o));}
function num(v,d){var n=parseFloat(v);return isNaN(n)?(d||0):n;}
function sgn(n){return (n>=0?"+":"")+n;}
function mod(v){return Math.floor((num(v)-10)/2);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}

/* ===================== RULES CONSTANTS ===================== */
var KINDS=[["attack","Attack"],["action","Action"],["bonus","Bonus action"],["reaction","Reaction"],["free","Free action"],["passive","Passive"]];
var KNAME={};KINDS.forEach(function(k){KNAME[k[0]]=k[1];});
var TIERS=["F","D","C","B","A","S"];
var RANKS=["F","D","C","B","A","S"],RANK_TH=[0,4,10,20,35,55],RANK_PROPS=[0,1,1,2,2,3];
var RANK_REWARD=["No unlocks","Combat Infusion #1 · Property Slot 1","Combat Infusion #2 · +1 to hit with this type","Combat Infusion #3 · Property Slot 2","Combat Infusion #4 · infusions cost 1 less durability (min 1) · first rank A unlocks your Star Infusion","Signature Infusion (written by the DM) · Property Slot 3 · two infusions per turn"];
var RARITY=[["","— unset —",0],["Common","Common",5],["Uncommon","Uncommon",10],["Rare","Rare",15],["Very Rare","Very Rare",20],["Legendary","Legendary",25]];
function rarityDur(r){for(var i=0;i<RARITY.length;i++)if(RARITY[i][0]===r)return RARITY[i][2];return 0;}
var SLOTS=[["head","Head","head"],["armor","Armor","armor"],["legs","Legs","legs"],["feet","Feet","feet"],["w1","Weapon I","weapon"],["w2","Weapon II","weapon"],["acc1","Accessory I","accessory"],["acc2","Accessory II","accessory"],["acc3","Accessory III","accessory"]];
var SLOTCAT={};SLOTS.forEach(function(s){SLOTCAT[s[0]]=s[2];});
var CATS=[["weapon","Weapon"],["armor","Armor"],["head","Head"],["legs","Legs"],["feet","Feet"],["accessory","Accessory"],["consumable","Consumable"],["material","Material"],["resource","Resource"],["key","Key item"],["other","Other"]];
var CATN={};CATS.forEach(function(c){CATN[c[0]]=c[1];});
var TIER_BONUS=[0,0,2,4,6,8],UD_CAP=[0,20,30,40,50,60],AC_MAX=[0,28,40,52,66,80];
/* ===================== ARMOR PROPERTIES (Armor Overhaul, JH's Version · Part II) =====================
   Each: [name, tagline, tier 1–2, tier 3–4, tier 5]. Tier 1–2 scales on PB, 3–4 on Prime Stat, 5 adds its own effect. */
var ARMOR_PROPS={
 light:[
  ["Slipstream","You are hardest to catch while in motion.","If you moved at least 10 feet this turn, the first attack against you each round takes a penalty equal to PB.","Use PS instead.","If that attack misses, you may immediately reposition 10 feet without provoking, and the attacker cannot use offensive reactions against you this turn."],
  ["Deadeye","You make called shots matter.","Your first called shot each round gains +PB.","Use PS instead.","If that called shot succeeds, choose one: the target loses 1 Dynamic Reaction, loses 1 Momentum stack, or takes a penalty equal to PS on its next Disable save or defensive contest."],
  ["Trickster","Your Feints force bad decisions.","Gain +PB to Feints.","Use PS instead.","If a creature falls for your Feint, your next attack this turn cannot be Deflected, or it ignores part of the called-shot penalty, your choice."],
  ["Counterstep","A missed attack gives you a better angle.","When a creature misses you in melee, gain +PB to your next attack against it.","Use PS instead.","If that attack hits, you may either move 5 feet for free, strip 1 Dynamic Reaction from the target, or reduce its next attack roll by PS."],
  ["Perfect Deflect","A successful Deflect turns defense into immediate pressure.","Gain +PB to Deflect contests.","Use PS instead.","After a successful Deflect, your next attack this round gains +PS, cannot be blocked, and if it hits the target, cannot Deflect before the end of its next turn."],
  ["Pursuit","Distance does not buy safety.","After you hit a creature, you may move 5 feet.","Move 10 feet instead, and this movement does not provoke.","If you end this movement outside the target's reach, that target cannot use opportunity attacks or anti-movement reactions until the start of its next turn."],
  ["Airborne","You thrive when the fight leaves the ground.","Gain +PB against launch effects and airborne recovery checks.","Use PS instead.","Once per round, if you recover while airborne, you may immediately make a basic attack or move up to half your speed before landing. Against airborne targets, your attacks gain +PS."],
  ["Flowstate","Movement sharpens your offense without becoming a Momentum exploit engine.","If you move at least 10 feet before attacking, gain +PB to that attack.","Use PS instead.","If the attack hits, gain 1 Momentum stack once per round, and Momentum does not fully decay from one failed attack this round."],
  ["Ghostline","You attack from places the enemy thought were safe.","Difficult terrain does not reduce your speed while you move toward an attack.","You may move through hostile creature spaces during your turn, though you cannot end there.","The first reaction used against your movement each round suffers disadvantage or a penalty equal to PS."],
  ["Ambush","You are strongest at the first true opening.","Gain +PB on the first attack you make each round against a creature that has not targeted you yet this round.","Use PS instead.","That first hit each round deals bonus damage equal to PS and reduces the target's next defensive contest by PS."],
  ["Mirage","Enemy precision becomes less reliable against you.","The first called shot against you each round takes a penalty equal to PB.","Use PS instead.","If that called shot fails, the attacker loses its bonus action or 10 feet of movement, attacker's choice."],
  ["Opportunist","You capitalize when the enemy has already been opened.","Gain +PB to attacks against creatures that are airborne, prone, rattled, or otherwise compromised.","Use PS instead.","Against compromised targets, your attacks gain +PS damage and ignore one layer of defensive mitigation as determined by the table's normal rules."]],
 medium:[
  ["Brace","You do not take the full force of a clean hit.","Reduce damage from the first attack that hits you each round by PB.","Reduce it by PS.","If that hit is a heavy hit, reduce it by PS more, then gain Bonus ADR equal to PS until the start of your next turn."],
  ["Read Through","You see tricks for what they are.","Gain +PB against Feints and reaction baits.","Use PS instead.","The first Feint used against you each round automatically fails unless the attacker exceeds your defense by PS or more, and that attacker takes a penalty equal to PS on its next attack."],
  ["Counterweight","You are hard to throw out of the exchange.","Reduce knockback and forced movement by PB, rounded up.","Reduce it by PS.","If forced movement is reduced to 0, gain +PS on your next Block, Deflect, or Dodge before the end of your next turn."],
  ["Tempered","The second hit is never as good as the first.","It builds up: the 2nd hit against you each round is reduced by PB, the 3rd by 2 × PB, and the 4th and later by 3 × PB.","The same build-up, using PS.","The same build-up, using PS + PB, and each additional hit grants Bonus ADR equal to PS ÷ 2 until the start of your next turn, up to PS."],
  ["Catch","You stop one nearby ally from getting opened up for free.","When an ally within 5 feet is hit, reduce that damage by PB.","Reduce it by PS.","That ally also gains +PS AC against the next attack made against it before the start of your next turn."],
  ["Recenter","A successful defense lets you recover your structure.","When you succeed on a saving throw against an attack, effect, or Disable, gain temp HP equal to PB.","Gain temp HP equal to PS.","Also remove one temporary movement penalty, attack penalty, or similar debuff."],
  ["Deflect Line","You defend with good form, not desperation.","Gain +PB to Block.","Use PS instead.","After a successful Block or Deflect, gain +PS AC until the start of your next turn and +PS against the next called shot made against you in that time."],
  ["Surefooted","You stay upright, armed, and useful.","Gain +PB to resist prone, shove, and disarm effects.","Use PS instead.","The first time each round you would be knocked prone, disarmed, or lose your footing, ignore it."],
  ["Interfere","You make nearby attacks less clean.","When a creature within 5 feet attacks an ally, that attack takes a penalty equal to PB.","Use PS instead.","If the attack misses, you may immediately move 5 feet or make one basic attack against the attacker."],
  ["Hold Fast","Your defense improves when you commit to your stance.","If you move no more than 10 feet this turn, gain +PB AC until the start of your next turn.","Use PS instead.","Also gain Bonus ADR equal to PS."],
  ["Layered Guard","Precision attacks do not unravel you as easily.","Gain +PB against called shots, limb-targeting, and Disable attempts.","Use PS instead.","The first successful called shot against you each round has its duration halved or its effect downgraded, and any Disable duration applied to you is reduced by 50%."],
  ["Backswing","A failed defense does not mean the exchange is lost.","The first time each round your Block, Deflect, or Dodge fails, reduce the resulting damage by PB.","Reduce it by PS.","Gain +PS to your next defensive contest before the end of your next turn, and the attacker takes a penalty equal to PS on its next attack."]],
 heavy:[
  ["Juggernaut","The things meant to crack tanks work worse on you.","Lower the percentage of percent-based, max HP and takedown damage against you by 5 points (a 25% max HP hit becomes 20%).","Lower it by 10 points.","Lower it by 15 points, and when this applies gain Bonus ADR equal to PS until the start of your next turn."],
  ["Anchor","You are not where the enemy wants you.","Reduce knockback and forced movement by PB × 5 feet.","Reduce it by PS × 5 feet.","Once per round, if forced movement or launch would still apply, you may ignore it entirely."],
  ["Fortress","Burst does not land cleanly against you.","Reduce critical bonus damage by 25%.","Reduce critical bonus damage by 50%.","Critical hits against you are normal hits (no bonus damage). Only an attack that beats your AC by 10 or more crits as usual."],
  ["Last Stand","The closer you are to falling, the harder you are to finish.","While below half HP, gain +PB ADR. Below a quarter, it doubles.","While below half HP, gain +PS ADR, doubled below a quarter.","While below half HP, gain +2 × PS ADR, doubled below a quarter, and resistance to forced movement, disarm, and Disable effects."],
  ["Lockdown","Getting close to you costs movement and freedom.","When you hit a creature, reduce its speed by PB.","Reduce it by PS.","If its speed is reduced to 0 this way, it also loses a reaction."],
  ["Suppress","Enemies near you do not execute cleanly.","Enemies within 5 feet take a penalty equal to PB on attack rolls.","Penalty becomes PS.","Those enemies also deal reduced damage equal to PS."],
  ["Phalanx","Your armor protects the line, not just yourself.","Allies within 5 feet gain +PB AC against ranged attacks, opportunity attacks, and movement-triggered reactions.","Use PS instead.","The first time an ally within 5 feet would be knocked back, launched, or forced prone each round, reduce that effect by PS."],
  ["Intercept","If they try to attack through you, they pay for it.","When a creature within 5 feet attacks an ally, that attack takes a penalty equal to PB.","Penalty becomes PS.","If that attack misses, you may immediately make one basic attack against that creature."],
  ["Bastion","Standing your ground makes you even harder to break.","If you move no more than 5 feet this turn, gain +PB AC until the start of your next turn.","Gain +PS AC instead.","Also gain Bonus ADR equal to PS."],
  ["Bulwark","You refuse to become an easy finish.","Gain +PB against becoming prone, airborne, Vulnerable, or otherwise takedown-eligible.","Gain +PS instead.","Once per round, if you would become takedown-eligible, you may immediately end one qualifying condition, and the percentage of takedown damage against you is lowered by 15 points."],
  ["Platebreak Resist","You are harder to dismantle with precision and called shots.","Gain +PB against called shots, limb-targeting, and precision-based Disable attempts.","Gain +PS instead.","The first successful called shot against you each round is downgraded, shortened, or negated if the attack did not exceed your AC by at least PS."],
  ["Weight","Your mass affects the fight before your weapon does.","Enemies within 5 feet take a penalty equal to PB on Dynamic Reaction checks.","Penalty becomes PS.","The first Dynamic Reaction used by an adjacent enemy each round is made with disadvantage or a penalty equal to PS."],
  ["Iron Grip","You turn control attempts into control of your own.","Gain +PB on shove and grapple attempts.","Gain +PS instead.","If you succeed on a shove or grapple, the target also loses 1 Momentum stack or takes damage equal to PS."]]};
var ARMOR_LEGENDARY={
 light:[["Phantom Step","Once per round, when you successfully Dodge, Deflect, or cause an attack to miss you, you may immediately teleport or reposition up to 15 feet to a space you can see. This movement does not provoke opportunity attacks. If you end adjacent to a creature, your next attack against it before the end of the turn gains advantage, and your next called shot this turn ignores part of its normal penalty."],
  ["Killing Intent","The first time each round a creature fails a reaction, falls for your Feint, misses you in melee, or fails to defend against one of your precision attacks, you mark it until the end of your turn. Your next attack against it gains bonus damage equal to PS, ignores resistance, and if it is a called shot, applies an additional penalty to the target's next Dynamic Reaction, save, or contested defense roll."],
  ["Vanishing Point","Once per round, when a creature misses you, fails to hit you with a called shot, or fails a reaction against your movement or Feint, you may become untargetable by that creature until the end of its turn. If you attack that creature before the end of your next turn, your attack gains bonus damage equal to PS and reduces the normal called-shot penalty by PB or PS, depending on tier."],
  ["Razor Thread","The first time each round you land a called shot, Deflect into an attack, or hit a creature that fell for your Feint, apply one pressure effect: the target loses 1 Dynamic Reaction, loses 1 Momentum stack, or takes a penalty equal to PS on its next save or contested defense roll. Only one per round."]],
 medium:[["Aegis Script","At the start of each round choose a stance. Guard: Bonus ADR equal to PS. Poise: +PS against knockback, prone, Feints, and called shots. Shelter: one ally within 10 feet gains +PS AC and Bonus ADR equal to PS against the first hit that lands on them this round. You may change stance each round."],
  ["Overture","Once per round, when a creature hits you or an ally within 5 feet of you twice in the same round, the next attack against that creature before the end of your next turn gains advantage, bonus damage equal to PS, and makes it lose all Momentum or 1 Dynamic Reaction, your choice."],
  ["Second Nature","The first time each round you are hit by an attack, targeted by a called shot, or targeted by a Feint, choose until the start of your next turn: Bonus ADR equal to PS, +PS to Block, Deflect, and Dodge contests, or +PS against called shots, Feints, and Disable effects."],
  ["Guardian's Exchange","Once per round, when an ally within 10 feet would be hit, knocked back, launched, or made takedown-eligible, reduce the triggering damage or effect by PS, then move up to 10 feet toward that ally or the attacker without provoking. Ending adjacent to the attacker gives your next attack against it advantage."]],
 heavy:[["Throne of Iron","While you are standing and conscious, enemies within 10 feet treat the area as difficult terrain and take a penalty equal to PS on shove, launch, takedown setup, and movement-based reaction plays. A creature that starts its turn adjacent to you must stay engaged with you or take a penalty equal to PS on its first attack or movement-based action."],
  ["Juggernaut Core","Reduce percent-based damage, max HP damage, takedown damage, and other durability-based effects by 10%. Once per round when this applies, gain Bonus ADR equal to PS until the start of your next turn. If the effect would also make you prone, airborne, Vulnerable, or takedown-eligible, make an immediate resistance check at +PS."],
  ["Iron Verdict","Once per round, when a creature within 5 feet attacks you or an adjacent ally, before the roll impose one: reduce the attack roll by PS, reduce the damage by PS, or prevent knockback, launch, or takedown setup. If it still hits, the attacker's speed drops by PS × 5 feet until the end of its next turn."],
  ["Last Wall","Once per long rest, when you would become prone, airborne, Vulnerable, takedown-eligible, or drop below a major HP threshold chosen by the table, ignore that state until the end of your next turn. During that time gain Bonus ADR equal to PS × 2, resistance to percent-based, max HP, and critical damage, and enemies within 5 feet take a penalty equal to PS on attacks against anyone but you."]]};
var ARMOR_PICKS={light:3,medium:2,heavy:2};
function armorPropDef(kind,name){var L=ARMOR_PROPS[kind]||[];for(var i=0;i<L.length;i++)if(L[i][0].toLowerCase()===String(name).toLowerCase())return L[i];return null;}
function legendaryDef(kind,name){var L=ARMOR_LEGENDARY[kind]||[];for(var i=0;i<L.length;i++)if(L[i][0].toLowerCase()===String(name).toLowerCase())return L[i];return null;}
/* What the worn armor's properties do right now, at its tier, with PB/PS filled in. */
function armorPropsActive(d){var it=slotItem("armor");if(!it||!it.armor||!it.armor.kind)return [];var a=it.armor,k=a.kind,t=clamp(num(a.tier,1),1,5),ps=d.def.ps||"dex",psm=d.mod[ps];
 var out=[],band=t<=2?"T1–2":t<=4?"T3–4":"T5",val=t<=2?d.pb:psm,vlab=t<=2?"PB "+sgn(d.pb):"PS ("+ps.toUpperCase()+") "+sgn(psm);
 (it.props||[]).slice(0,ARMOR_PICKS[k]).forEach(function(p){var df=armorPropDef(k,p);
  if(!df){out.push({n:p,src:it.name,custom:true,line:"Not on the "+k+" armor list. Check with the DM.",band:band,val:val,vlab:vlab});return;}
  var line=t<=2?df[2]:(/^Use PS instead/.test(df[3])?df[2].replace(/\bPB\b/g,"PS"):df[2]+" Tier 3–4: "+df[3]);
  if(t===5)line+=" Tier 5: "+df[4];
  out.push({n:df[0],src:it.name,tag:df[1],line:line,band:band,val:val,vlab:vlab,def:df});});
 if(it.legendary){var lg=legendaryDef(k,it.legendary);out.push({n:it.legendary,src:it.name,legendary:true,line:lg?lg[1]:(it.legendaryText||"Custom legendary property."),band:band,val:psm,vlab:"PS "+sgn(psm),locked:t<4});}
 return out;}
/* Reaction synergy as numbers, plus the two properties that add straight to a defensive contest. */
function reactionMods(d){var k=d.def.kind;if(!k){var ld0=num((d.link||{}).dodge);return ld0?{dodge:ld0,block:0,deflect:0}:null;}var pb=d.pb,h=Math.floor(pb/2);
 var r=k==="light"?{dodge:pb,block:-pb,deflect:pb}:k==="medium"?{dodge:h,block:h,deflect:h}:{dodge:-pb,block:pb,deflect:0};
 armorPropsActive(d).forEach(function(p){if(p.n==="Perfect Deflect")r.deflect+=p.val;if(p.n==="Deflect Line")r.block+=p.val;});var ld=num((d.link||{}).dodge);if(ld)r.dodge+=ld;return r;}

var LIGHT_CAP=[0,4,7,10,13,16],MED_CAP=[0,3,5,7,9,12];
var ARMOR_VAL={light:[0,6,10,16,24,34],medium:[0,10,16,24,36,48],heavy:[0,16,24,36,52,70]};
var ARMOR_BASE={light:{"Padded":[13,16,20,24,29],"Leather":[14,17,21,25,30],"Studded Leather":[15,18,22,26,31]},
 medium:{"Hide":[18,23,28,34,40],"Chain Shirt":[19,24,29,35,41],"Scale Mail":[20,25,30,36,42],"Breastplate":[21,26,31,37,43],"Half Plate":[22,27,32,38,44]},
 heavy:{"Ring Mail":[20,26,32,38,46],"Chain Mail":[22,28,34,40,48],"Splint":[23,29,35,41,49],"Plate":[24,30,36,42,50]}};
var SYNERGY={light:"Dodge +PB, and once per round a successful Dodge grants 1 Tempo. Deflect +PB. Block −PB.",
 medium:"Dodge, Block and Deflect each gain +½PB (round down). Adaptation: once per round a successful defensive reaction grants 1 Tempo.",
 heavy:"Block +PB, and the first Block each round costs no reaction. Dodge −PB. Deflect gets no bonus."};
var MORALE=[{n:"Broken",lo:0,hi:49,c:"#d8434f",fx:"Disadvantage on attack rolls. No reactions. WIS save at start of turn or spend movement moving away from enemies. Keeps action and bonus action."},
 {n:"Shaken",lo:50,hi:99,c:"#e8b04a",fx:"Disadvantage on first attack roll each round. Reactions need a WIS save, DC +1 per round spent Shaken (max +10). Vulnerable to Frightened."},
 {n:"Steady",lo:100,hi:149,c:"var(--dim)",fx:"No modifiers."},
 {n:"Driven",lo:150,hi:199,c:"#5fd2c0",fx:"Advantage on first attack roll each round. Advantage on opportunity attacks. Resistant to Frightened."},
 {n:"Heroic",lo:200,hi:200,c:"#ffffff",fx:"Advantage on first attack roll and first save each round. +1 reaction. Immune to Frightened."}];
function moraleTier(v){for(var i=MORALE.length-1;i>=0;i--)if(v>=MORALE[i].lo)return i;return 0;}
var PROPS=[["Slayer (type)","Major","The weapon becomes effective against one chosen tag."],["Warding (type)","Major","Attacks that would be effective against you are not."],["Keen","Major","Crit range +1 (19–20)."],["Brave","Major","Once per turn, one extra attack with this weapon. Costs 1 durability."],["Resonant","Major","Infusions with this weapon cost 1 less durability (min 1)."],["Levin","Major","30 ft ranged magic attack using your spellcasting modifier. 1 durability per use."],
 ["Sundering","Minor","Ignore up to PB points of ADR."],["Balanced","Minor","+1 to hit."],["Reinforced","Minor","+5 max durability."],["Mending","Minor","Regain 1 durability when you kill with this weapon."],["Elemental (type)","Minor","+1d4 damage of that element. A crit applies that element's Tier I status."],["Rallying","Minor","On a kill, allies within 10 ft gain +5 Morale."],["Dreadful","Minor","On a crit, the target loses 10 Morale."],["Vampiric","Minor","On a crit, heal HP equal to PB."],["Swift","Minor","+2 initiative."]];
function propInfo(name){var b=String(name).replace(/\s*\(.*\)$/,"");for(var i=0;i<PROPS.length;i++)if(PROPS[i][0].replace(/\s*\(.*\)$/,"")===b)return PROPS[i];return null;}
/* Combat Infusion pools (Guide · Combat Infusions). Per weapon: [type, theme, [rank D, C, B, A]]; each rank is the d4 list of [name, durability, effect, from the original list]. */
var INF_POOLS=[["Sword","precision and dueling",[[["Twin Fang",1,"if this and your next attack both hit the same target, it gains Bleeding I.",1],["Disarm",1,"on a hit, STR save or the target drops its weapon.",0],["Keen Edge",1,"crit range +1 for this attack.",0],["Parry Stance",1,"+PB to Deflect against that target until your next turn.",0]],[["Crescent Sweep",2,"one roll against up to 2 creatures in reach, half damage each.",1],["Feint",1,"attack with advantage; the target can’t Dodge it.",0],["Wrath Strike",2,"+1 weapon die, or +2 if you’re below half HP.",0],["Counter Edge",1,"until your next turn, when that target misses you in melee, make a basic attack against it as a reaction.",0]],[["Through the Guard",2,"can’t be Dodged or Blocked; on a hit the target loses its reaction until your next turn.",0],["Blade Dance",2,"after the hit, move 15 ft without provoking and attack a different creature at half damage.",0],["Vital Thrust",2,"on a hit, Bleeding I; if it already bleeds, raise it one tier.",0],["Duelist’s Mark",2,"for 1 minute, +2 to hit the target, and it has disadvantage attacking anyone but you.",0]],[["Sevenfold Edge",3,"resolve as 3 hits at half damage; each can crit and triggers on-hit properties.",0],["Mirror Guard",2,"until your next turn, the first attack that would hit you misses, and you make a basic attack against the attacker.",0],["Severing Arc",3,"one roll against every creature in a 15 ft cone, full damage; a crit adds Bleeding I.",0],["Lethal Verdict",3,"a Faltering target takes an automatic crit; Bosses and Commanders are Staggered instead.",0]]]],["Dagger","status, throws and executions",[[["Pinning Throw",1,"thrown (20/60); on a hit, speed 0 until the end of its next turn.",1],["Backstab",1,"advantage if an ally is within 5 ft of the target.",0],["Venom Edge",1,"on a hit, Poison I.",0],["Slip Away",1,"after the attack, Disengage and gain +10 ft speed.",0]],[["Fan of Knives",2,"one thrown roll against up to 3 creatures in a 15 ft cone, half damage each.",0],["Hamstring",1,"on a hit, the target’s speed is halved and it can’t Dash until the end of its next turn.",0],["Quickdraw",1,"make this attack as a bonus action instead.",0],["Ricochet",1,"a thrown hit bounces to a second creature within 15 ft at half damage.",0]],[["Opening Wound",2,"on a hit, Bleeding I and Poison I together.",0],["Shadow Feint",2,"if the target can’t see you, this hit is a crit.",0],["Throat Cut",2,"on a hit, the target can’t speak or cast verbal spells until the end of its next turn; a Commander can’t use command abilities.",0],["Ricochet Storm",2,"a thrown hit bounces to 2 more creatures within 15 ft at full damage.",0]],[["Assassinate",3,"Faltering target only; advantage, and on a hit a d4 roll of 4 kills it. Bosses and Commanders are Staggered.",1],["Thousand Cuts",3,"4 hits at quarter damage; each raises Bleeding one tier (max III).",0],["Death Mark",2,"the next crit any ally lands on the target before your next turn deals triple damage.",0],["Vanishing Strike",3,"after the hit, become invisible until your next turn or until you attack.",0]]]],["Polearm","reach, control and anti-cavalry",[[["Swift Step",1,"+5 to Dodge checks against that target until your next turn.",1],["Shatter Guard",1,"the target can’t Block until your next turn.",1],["Sweeping Haft",1,"on a hit, STR save or Prone (Medium or smaller).",0],["Brace",1,"until your next turn, the first creature entering your reach takes a basic attack; a Cavalry target also stops moving.",0]],[["Impaling Thrust",2,"+5 ft reach and +1 weapon die; a Cavalry target is dismounted and knocked Prone.",1],["Vault",1,"vault 15 ft before the attack; it counts as 10 ft of straight movement for Momentum.",0],["Hook and Drag",1,"on a hit, pull the target 10 ft toward you.",0],["Phalanx",1,"allies adjacent to you gain +2 AC until your next turn.",0]],[["Skewer",2,"one roll against every creature in a 15 ft line.",0],["Launcher",2,"this hit launches the target without the movement requirement, if it beats the launch DC.",0],["Pinning Spear",2,"on a hit, the target is Restrained until it spends its action on a STR check to pull free.",0],["Whirling Haft",2,"hit every enemy in reach at half damage and push each 5 ft.",0]],[["Dragoon Dive",3,"leap up to 30 ft (counts for Momentum) and strike; creatures within 5 ft of where you land take half damage.",0],["Heaven Piercer",3,"+2 weapon dice; a Flying target falls and lands Prone.",0],["Fortress Line",2,"until your next turn, enemies can’t move through spaces in your reach; trying provokes.",0],["Run Through",3,"the target and one creature behind it in a line take full damage, and both are knocked Prone.",0]]]],["Axe","raw damage, armor and cleaving",[[["Smash",1,"on a hit, push 10 ft; a collision knocks it Prone.",1],["Heavy Swing",1,"−2 to hit, +2 weapon dice.",0],["Intimidating Chop",1,"on a hit, the target loses 10 Morale.",0],["Shield Splitter",1,"the target’s shield gives no Block bonus until the end of its next turn.",0]],[["Cleave",2,"if this kills, attack a different creature in reach.",1],["Berserk Swing",1,"advantage on this attack; attacks against you have advantage until your next turn.",0],["Bloodlust",1,"if this kills, regain HP equal to 2 × PB and gain 10 Morale.",0],["Ground Splitter",2,"a 10 ft line past the target takes half damage.",0]],[["Armor Break",2,"this hit ignores ADR.",1],["Executioner",2,"+1 weapon die for every 25% of HP the target is missing.",0],["Earthshaker",2,"creatures within 10 ft make a DEX save or fall Prone; the target takes full damage.",0],["Savage Rend",2,"on a hit, Bleeding I, and the target can’t regain HP until the end of its next turn.",0]],[["Titan Cleave",3,"one roll against every creature in reach, full damage.",0],["Ruin",3,"ignores ADR, Block and resistance, and breaks every Barrier on the target.",0],["Warcry Swing",2,"on a hit, the target loses 20 Morale and allies within 30 ft gain 10.",0],["Unstoppable",2,"this turn you can’t be knocked Prone or grappled, and being hit doesn’t reset Momentum.",0]]]],["Bow","range and positioning",[[["Curved Shot",1,"ignore half and three-quarters cover; +30 ft range.",1],["Sapping Arrow",1,"on a hit, −2 on the target’s next attack roll.",1],["Pin Shot",1,"on a hit, the target’s speed drops by 15 ft until its next turn.",0],["Volley Step",1,"move 10 ft after the shot without provoking.",0]],[["Deadeye",2,"double range and advantage; you can’t move this turn.",1],["Split Shot",2,"two targets within 10 ft of each other, half damage each.",0],["Flare Arrow",1,"hidden and invisible creatures within 15 ft of the hit are revealed until the end of your next turn.",0],["Skyfall",1,"+1 weapon die against Flying; the target loses 20 ft of flying speed until its next turn.",0]],[["Arrow Rain",2,"one roll against every creature in a 15 ft radius, half damage.",0],["Piercing Shot",2,"hits every creature in a 60 ft line.",0],["Suppressing Fire",2,"the target and creatures within 5 ft of it have disadvantage on attacks until your next turn.",0],["Hunter’s Snare",2,"on a hit, the target is Restrained until the end of its next turn.",0]],[["Starfall Barrage",3,"5 shots at half damage against any targets in range.",0],["Heartseeker",3,"misses only on a natural 1, and ignores cover and Dodge.",0],["Sniper’s Perch",2,"if you haven’t moved this turn, crit on 17–20 and triple range.",0],["Breaker Bolt",3,"breaks every Barrier on the target.",0]]]],["Unarmed / Gauntlet","grapples, combos and guarding",[[["Guarded Flurry",1,"after the attack, +5 Dodge until your next turn.",1],["Suplex",1,"on a hit, grapple, move it 10 ft, then drop it Prone.",1],["Jab-Cross",1,"two strikes at half damage, each triggering on-hit effects.",0],["Leg Sweep",1,"on a hit, DEX save or Prone.",0]],[["Deadly Blow",2,"disadvantage; a hit is a crit. Crit-immune targets take a normal hit.",1],["Launch Uppercut",1,"this hit launches without the movement requirement, if it beats the launch DC.",0],["Counter Palm",1,"until your next turn, when a melee attack misses you, push the attacker 10 ft.",0],["Grit",1,"gain temporary HP equal to 2 × PB.",0]],[["Pressure Point",2,"on a hit, CON save or Stunned until the end of its next turn.",0],["Piledriver",2,"grappled target only; +2 weapon dice, Prone, and it can’t stand until the end of its next turn.",0],["Rising Combo",2,"this hit grants 2 Momentum stacks.",0],["Iron Body",2,"resistance to physical damage until your next turn.",0]],[["Hundred Fists",3,"5 hits at half damage; each can crit.",0],["Meteor Drop",3,"grappled or airborne target only; +3 weapon dice, and creatures within 10 ft make a DEX save or fall Prone.",0],["Shockwave Palm",3,"push the target 30 ft; if it hits a creature or wall, both take full damage.",0],["Endless Juggle",2,"an airborne target hit by this can take 5 juggle hits instead of 3.",0]]]],["Magic","elements and barriers",[[["Overcharge",2,"your attack cantrip deals +1 damage die.",1],["Element Twist",1,"change the cantrip’s damage type to another element you can cast.",0],["Siphon",1,"on a hit, regain HP equal to PB.",0],["Long Cast",1,"+30 ft range.",0]],[["Arcane Pierce",2,"Heavy Armor loses its ADR until the end of its next turn.",1],["Status Weave",1,"a hit applies the Tier I status of its element.",0],["Mirror Cast",2,"a second creature within 15 ft takes half damage.",0],["Spellguard",1,"+PB to saves against spells until your next turn.",0]],[["Detonate",2,"consume the target’s elemental status for +2 dice per tier; creatures within 5 ft take half.",0],["Chain Bolt",2,"jumps to 2 more creatures within 15 ft at half damage.",0],["Null Lance",2,"on a hit, the target loses concentration and one magical buff ends.",0],["Dual Element",2,"apply two Tier I statuses at once, triggering Status Mixing when they combine.",0]],[["Arcane Torrent",3,"spell attack against every creature in a 60 ft line, full damage.",0],["Shatterpoint",3,"breaks a row of Barriers on the target.",0],["Overload",3,"+3 damage dice; you take half of the damage dealt.",0],["Ascension",3,"raise every status on the target one tier.",0]]]],["Shield", "guard and control", [[["Shield Bash", 1, "on a hit, STR save or the target is pushed 10 ft.", 0], ["Steady Guard", 1, "the next hit you Block this round doesn’t advance your Block ladder.", 0], ["Raise the Wall", 1, "after the hit, +2 AC until your next turn.", 0], ["Interpose", 1, "Block for an ally within 5 ft; you take the reduced damage instead of them.", 0]], [["Shield Charge", 2, "move up to 15 ft in a straight line first; on a hit, STR save or the target falls Prone.", 0], ["Spell Guard", 1, "your Block also works against a spell or magical attack this round.", 0], ["Rampart", 2, "until your next turn, allies adjacent to you get +2 AC.", 0], ["Shove Back", 1, "when you Block a melee hit, push the attacker 10 ft.", 0]], [["Bulwark", 2, "reset your Block ladder to 100%.", 0], ["Concussive Slam", 2, "on a hit, the target can’t take reactions and has disadvantage on its next attack.", 0], ["Arrow Wall", 2, "until your next turn, ranged attacks against you and allies within 5 ft of you have disadvantage.", 0], ["Iron Momentum", 2, "this bash ignores ADR and adds the shield’s AC bonus to its damage.", 0]], [["Unbroken", 3, "until your next turn, your Block ladder doesn’t advance and crits don’t drop it.", 0], ["Bastion", 3, "until your next turn, allies within 10 ft take half damage from area effects and can’t be pushed or knocked Prone.", 0], ["Retribution", 2, "this bash deals extra damage equal to the damage your Blocks stopped this round (max 5 × PB).", 0], ["Seismic Slam", 3, "on a hit, every creature within 10 ft of the target makes a STR save or falls Prone.", 0]]]]];
/* Star Infusion d8 pool: works with any weapon, no durability, no equipped slot, once per encounter. */
var STAR_POOL=[["Drag Back","Pull a creature back 5 ft."],["Swap","Swap places with an adjacent creature."],["Push","Push a creature 5 ft."],["Charge Up","Gain +2 Momentum stacks before moving."],["Breaking Point","Instantly break one barrier on a creature."],["Requiem","If this attack kills, take one more action this turn."],["Steady Footing","Ignore the next push, pull or Prone effect before your next turn."],["Mend","The weapon you’re holding regains 2 durability."]];
/* School class traits (Guide · Class Traits): passive, by grade C, B, A, S. Equip up to 5; a trait locks while its grade is below that letter. */
var CLASS_TRAITS={"Celestial Theory":[["Imbued Mind","+2 INT."],["Efficiency","Reduce TL cost for abilities by 5."],["Steady Covenant","Overflow TL deals half its true damage to you (rounded down to the nearest 10)."],["Covenant Scholar","Gain one legendary resistance against a divine or magical effect (recharges on a long rest)."]],"Forgery":[["Ironheart","+2 STR."],["Weapon Sense","+2 to attack rolls with weapons you’re proficient in."],["Hardened Steel","+5 max durability on every weapon you wield, and a weapon regains 1 durability when you land an effective hit with it."],["Living Arsenal","Gain +1 infusion slot and a second Star infusion, rolled from the Star pool."]],"Athletics":[["Cardio","+2 DEX."],["Unbroken","Being hit, grappled or knocked Prone halves your Momentum stacks (round down) instead of resetting them."],["Air Control","Launch DC −2, and you can juggle 4 hits instead of 3."],["Peak Form","When your turn ends, keep up to 2 Momentum stacks instead of resetting."]],"Transformations":[["Pain is Gain","+2 CON."],["Deep Reserve","Increase max TL by 20."],["Long Lasting","Reduce upkeep cost by PB."],["Strain Tolerance","Transformation Strain counts as one step lower; once per long rest, when you would Collapse, drop to 1 TL instead."]],"History":[["Olden Wisdom","+2 WIS."],["Old Tricks","+1 Tempo, and enemies have disadvantage on the read check against your Feints."],["Lessons of War","Once per encounter, reroll a failed save."],["Living Chronicle","Once per encounter, when an enemy uses an ability you’ve seen before (in this fight or an earlier one), react to it without spending a Dynamic Reaction."]],"Alchemy":[["Potent Brews","Once per weekly cycle, an Alchemy craft makes one extra copy of the item."],["Deep Pockets","+1 Item Slot."],["Volatile Mixtures","Thrown alchemical items splash creatures within 5 ft of the target for half the effect, and a hit breaks one Barrier."],["Grand Alchemist","Once per long rest, mix two potion consumables into one Item Slot; using it applies both."]],"Creative Arts":[["Stage Presence","You start combat with +10 Morale."],["Unshaken Performer","Once per encounter, when your Morale would drop a tier, it stops at the bottom of your current tier instead."],["Showstopper","Your crits drop enemies within 30 ft by 10 Morale."],["Muse","Your Morale can’t fall below Steady, and you gain 10 Morale whenever you land a crit."]],"Culinary":[["Hearty Meal","Eating a meal grants an extra PBd4 temp HP (once per combat)."],["Signature Dish","Eating a dish increases a skill of your choice by +2 (once per combat)."],["Comfort Food","Eating a dish restores 25 TL to you (once per combat)."],["Royal Banquet","Once per long rest, after eating a meal start the combat Driven."]],"Team Combat":[["Formation","Increase Gambit Hit chance +5."],["Linked Attack","Once per turn when you hit, roll a d4; on a 4 the Linked Support makes one basic attack (still has to roll)."],["Coordinated Strike","+2 to hit against a creature an ally attacked since the end of your last turn."],["Commander","Your battalion gets +1 gambit use, and you gain +1 Dynamic Reaction each round while an Active Support is within 5 ft of you."]],"Herbology":[["Field Medic","Healing you give heals an extra PB."],["Antidote","Gain resistance to Poison."],["Evergreen","Statuses on you last 1 round less (minimum 1)."],["Cleansing Sap","Once per encounter, a bonus action ends every status of Tier II or lower on you, and you can’t gain new statuses (up to Tier II) until the start of your next turn."]]};
var TRAIT_LET=["C","B","A","S"],TRAIT_CAP=5,TRAIT_STAT={"Ironheart":"str","Cardio":"dex","Pain is Gain":"con","Imbued Mind":"int","Olden Wisdom":"wis"},TRAIT_ON={};
/* A school class name may carry an owner suffix ("Forgery · Chori" on the twins' sheet); traits come from the base class. */
function traitBase(cls){return String(cls||"").split(" · ")[0];}
function traitOwner(cls){var p=String(cls||"").split(" · ");return p.length>1?p.slice(1).join(" · "):"";}
function traitInfo(key){var p=String(key||"").split("|"),L=CLASS_TRAITS[traitBase(p[0])],i=TRAIT_LET.indexOf(p[1]);if(!L||i<0)return null;return {key:key,cls:p[0],own:traitOwner(p[0]),g:p[1],i:i,n:L[i][0],t:L[i][1]};}
function gradeMeets(g,need){var a=GRADES.indexOf(g),b=GRADES.indexOf(need);return a>=0&&b>=0&&a>=b;}
function traitsEq(){if(!S.school)return [];if(!Array.isArray(S.school.traits))S.school.traits=[];return S.school.traits;}
/* Grades come from the base stats (d.modBase), so a trait's own +2 can't hold up the grade that unlocks it. */
function traitState(d){var G={},on={},lock=[];((S.school||{}).classes||[]).forEach(function(c){G[c.name]=c.grade||classCalc(c,d).letter;});
 traitsEq().forEach(function(k){var t=traitInfo(k);if(!t)return;if(gradeMeets(G[t.cls],t.g))on[t.own+"|"+t.n]=t;else lock.push(t);});return {grades:G,on:on,lock:lock};}
function traitOn(n){for(var k in TRAIT_ON)if(TRAIT_ON[k].n===n)return true;return false;}
function traitCount(own){return traitsEq().filter(function(k){var t=traitInfo(k);return t&&t.own===(own||"");}).length;}
function cap1(t){t=String(t||"");return t.charAt(0).toUpperCase()+t.slice(1);}
function infPoolRow(w,r,i){var P=INF_POOLS[w];if(!P)return null;var e=(P[2][r]||[])[i];if(!e)return null;return {name:e[0],weapon:P[0],dur:e[1],text:cap1(e[2]),rank:"DCBA".charAt(r),orig:!!e[3]};}
/* rank index (0 D … 3 A) that a weapon type's next infusion is rolled from: its current rank, D at minimum, A at most */
function infRankFor(w){var P=INF_POOLS[w];if(!P)return 0;var row=profRow(P[0].split(" / ")[0]);var r=rankIdx(row)-1;return Math.max(0,Math.min(3,r));}
var EFFECTIVE={Polearm:"Cavalry",Lance:"Cavalry",Bow:"Flying",Magic:"Heavy Armor"};
var STATS=[["str","Strength"],["dex","Dexterity"],["con","Constitution"],["int","Intelligence"],["wis","Wisdom"],["cha","Charisma"]];
var SKILLS=[["Acrobatics","dex"],["Animal Handling","wis"],["Arcana","int"],["Athletics","str"],["Deception","cha"],["History","int"],["Insight","wis"],["Intimidation","cha"],["Investigation","int"],["Medicine","wis"],["Nature","int"],["Perception","wis"],["Performance","cha"],["Persuasion","cha"],["Religion","int"],["Sleight of Hand","dex"],["Stealth","dex"],["Survival","wis"]];
var SCHOOL_CLASSES=[["Athletics",["str","dex"],"Gym"],["Celestial Theory",["int"],""],["Forgery",["str","dex"],"Forgery (Tyler)"],["History",["wis"],""],["Transformations",["con"],""],["Alchemy",["int"],"Alchemy (Moore)"],["Creative Arts",["cha"],"Creative Arts"],["Culinary",["cha"],"Cafeteria (Barbara)"],["Herbology",["wis"],"Greenhouse (Sylvanna)"],["Team Combat",["cha","wis"],"Team Combat"]];
var GRADES=["F","D","D+","C","C+","B","B+","A","A+","S"];
var DEFAULT_SCALE={"D":60,"D+":67,"C":70,"C+":77,"B":80,"B+":87,"A":90,"A+":97};
var DEFAULT_PROF=[["Sword","F"],["Dagger","F"],["Polearm","F"],["Axe","F"],["Bow","F"],["Unarmed","F"],["Magic","F"],["Shield","F"]];

/* ===================== STATE ===================== */
function mkItem(o){var it={id:"",name:"",cat:"other",qty:1,rarity:"",weaponType:"",req:"",twoSlot:false,atk:"",dmg:"",dur:0,armor:{kind:"",tier:1,base:0,ps:"dex"},props:[],legendary:"",legendaryText:"",abilities:[],mods:{},tags:"",desc:"",loc:"storage"};
 for(var k in o)if(o.hasOwnProperty(k))it[k]=clone(o[k]);
 (it.abilities||[]).forEach(function(a,i){if(!a.id)a.id="a"+i+Math.random().toString(36).slice(2,6);});
 return it;}
function defaults(){
 var s={schema:3,seq:500,level:C.level||1,classes:clone(C.classes||[{name:"Class",level:1,die:8}]),hpAdj:C.hpAdj||0,
  ident:clone(C.identity||{}),stats:clone(C.stats||{str:10,dex:10,con:10,int:10,wis:10,cha:10}),saves:clone(C.saves||{}),
  skills:{},skillMisc:clone(C.skillMisc||{}),initMisc:C.initMisc||0,speed:C.speed||30,dcMisc:C.dcMisc||0,tags:clone(C.tags||[]),temper:{t:C.temperament||"Balanced",fav:"Block",bitten:false,monk:false,rank:"Soldier",last:""},
  hp:{cur:-1,temp:0,scar:0,burn:0},hd:{cur:C.hitDice||1,max:C.hitDice||1},death:{s:0,f:0},
  tl:{cur:(C.tx&&C.tx.startTL!=null)?C.tx.startTL:-1,stat:C.tlStat||"wis",bonus:C.tlBonus||0,adj:0},
  tx:{on:false,mode:"",tog:{},fractured:false,fracAmt:0,collapse:"",burning:false,locked:false},
  mor:{cur:100,start:100,lost:0,shaken:0},sit:{ac:0,speed:0,adr:0},dmg:{expr:"",label:"",target:"",n:1,crit:false,eff:false,vuln:false,half:false,xd:0,flat:0,riders:{},custRiders:[],atk:true,adr:0,sunder:false,pip:false,lines:[]},round:1,eco:{},res:{},resMax:{},effects:[],
  items:(C.items||[]).map(function(o,i){var it=mkItem(o);if(!it.id)it.id="i"+i;return it;}),
  prof:clone(C.prof||DEFAULT_PROF.map(function(p){return {type:p[0],start:p[1],wexp:0,unprof:false};})),
  inf:clone(C.infusions||[]),infUsed:0,star:clone(C.star||[]),unarmed:{cur:C.unarmedDur||10,max:C.unarmedDur||10},itemSlotsBase:C.itemSlots||3,
  rels:clone(C.rels||[]),wealth:clone(C.wealth||{cp:0,sp:0,gp:0,pp:0}),subs:(C.subs||[]).map(function(x,i){return {id:"sub"+i,name:x.name,amt:x.amt,type:x.type||"expense",on:x.on!==false};}),cycle:C.cycle||"Week",wlog:[],notes:{fight:"",char:"",story:""},
  kitPin:clone(C.kitPin||{}),bats:(C.battalions||[]).map(function(o,i){var x=clone(o);x.id=x.id||"bt"+i;return mkBat(x);}),batAllies:0,batBoost:C.batBoost||0,batAuto:false,batRepair:C.batRepair||0,school:schoolDefaults(),comps:(C.companions||[]).map(function(c,i){var o=clone(c);o.id=o.id||"cp"+i;if(o.hp==null)o.hp=o.hpMax;return o;}),spells:{slots:clone(C.spellSlots||{}),list:(C.spells||[]).map(function(x,i){var o=clone(x);o.id="sp"+i;return o;})},kitOwn:{},kitCustom:[],log:[],dead:false,kit:clone(C.kitState||{}),
  status:[],links:[],linkLimit:1,packLocal:null,porterUse:{},linkShield:0,linkLast:0,
  ui:{stQ:"",stCat:"all",stPick:false,stOpen:"",gambit:"",spell:-1,cls:"",pane:"turn",fold:false,slot:"",item:"",storeCat:"all",storeQ:"",relFilter:"all",kitKind:"all",kitQ:""}};
 SKILLS.forEach(function(k){s.skills[k[0]]=(C.skills&&C.skills[k[0]]!=null)?C.skills[k[0]]:0;});
 econDefs().forEach(function(e){s.eco[e.id]={max:e.max,left:e.max};});
 (C.resources||[]).forEach(function(r){s.res[r.id]=(r.start!=null)?r.start:(typeof r.max==="number"?r.max:0);});
 s.rels.forEach(function(r,i){if(!r.id)r.id="r"+i;if(r.pips==null)r.pips=0;if(r.cap==null)r.cap=5;});
 s.inf.forEach(function(f,i){if(!f.id)f.id="f"+i;});
 s.udDie=(C.unarmored&&C.unarmored.die)||8;s.combat={on:false,tough:0};
 if(C.stateDefaults)deep(s,clone(C.stateDefaults));
 return s;
}
function econDefs(){var L=(C.economy||[]).map(function(e){var o=Object.assign({},e);if(o.id==="rx")o.name="Dynamic Reactions";if(o.id==="atk")o.name="Attacks";return o;});
 if(!L.some(function(e){return e.id==="atk";}))L.unshift({id:"atk",name:"Attacks",max:1});
 if(!L.some(function(e){return e.id==="rx";}))L.push({id:"rx",name:"Dynamic Reactions",max:3});
 return [{id:"act",name:"Action",max:1},{id:"bon",name:"Bonus action",max:1}].concat(L);}
function cfgEco(id){var e=(C.economy||[]).filter(function(x){return x.id===id;})[0];return e?num(e.max):null;}
/* Keep pip maxima in line with the rules every render; manual +/- adjusts the "other sources" bonus instead. */
var STATUS_CATS=[["elemental", "Elemental"], ["physical", "Physical"], ["mental", "Mental"], ["meta", "Metaphysical"], ["mobility", "Mobility"]];
var STATUS_COLORS={"elemental": "#e8794a", "physical": "#d8434f", "mental": "#c2abff", "meta": "#5fd2c0", "mobility": "#d9b154"};
var STATUS_DB=[{"k":"burn-fire-first-degree-burn","fam":"Burn (Fire)","cat":"elemental","t":1,"n":"First Degree Burn","fx":["Trigger: fire damage ≥ 25% of max HP.","1d6 fire damage at the start of the turn.","Disadvantage on the next weapon attack and on Charisma checks.","Duration: until extinguished (action or Dynamic Reaction) or healed by a magical source.","Worsens into Second Degree if more fire damage is taken within 2 rounds."],"m":{"dot":"1d6 fire"}},{"k":"burn-fire-second-degree-burn","fam":"Burn (Fire)","cat":"elemental","t":2,"n":"Second Degree Burn","fx":["Trigger: fire damage ≥ 30% of max HP, or stacking fire effects.","Disadvantage on DEX saving throws and checks. Speed halved.","Flame persists: 1d6 fire per turn unless an action extinguishes it.","Fire vulnerability applies.","Duration: until a full action (or Dynamic Reaction) extinguishes it, or magical healing."],"m":{"spdHalf":1,"dot":"1d6 fire"}},{"k":"burn-fire-third-degree-burn","fam":"Burn (Fire)","cat":"elemental","t":3,"n":"Third Degree Burn","fx":["Trigger: fire damage ≥ 50% of max HP.","Skin chars black: CON save or fall Unconscious for 1 hour.","3d10 fire damage per round. Speed halved; all actions also cost a bonus action.","Fire immunity/resistance only halves this damage if applied after the burn.","Vulnerable to Cold and Psychic damage (nerve exposure)."],"m":{"spdHalf":1,"dot":"3d10 fire"}},{"k":"burn-fire-cauterized-core","fam":"Burn (Fire)","cat":"elemental","t":4,"n":"Cauterized Core","fx":["Trigger: a Tier III burn + fire damage from a critical hit.","6d10 fire damage per round. Immune to healing for 3 turns.","Glows red-hot: any melee attacker takes 2d8 fire.","DEX saves at disadvantage.","Ends early only by magical water or complete submersion."],"m":{"dot":"6d10 fire"}},{"k":"chill-ice-chilled","fam":"Chill (Ice)","cat":"elemental","t":1,"n":"Chilled","fx":["Trigger: cold damage ≥ 25% of max HP.","Speed −10 ft. −4 AC.","Only an action or a bonus action (not both). Loses one attack from multiattack.","Duration: 1 minute or until warmed by fire or a spell.","More cold damage, or receiving this while Soaked, worsens it to Frozen."],"m":{"spd":-10,"ac":-4}},{"k":"chill-ice-frozen","fam":"Chill (Ice)","cat":"elemental","t":2,"n":"Frozen","fx":["Trigger: a Chilled creature takes cold again, or a Soaked creature takes cold.","Frozen in place (Restrained): can't move or use reactions.","Melee attacks against it have advantage; it takes double bludgeoning damage.","Fire damage removes Frozen but deals an extra 2d6 thermal shock.","Duration: until fire or heat is applied; auto-ends after 3 rounds in a warm climate."],"m":{"spd0":1,"noRx":1}},{"k":"chill-ice-frozen-solid","fam":"Chill (Ice)","cat":"elemental","t":3,"n":"Frozen Solid","fx":["Trigger: prolonged ice exposure or failing multiple saves while Chilled.","Encased in ice: Incapacitated and Stunned.","Resistance to slashing; vulnerability to bludgeoning and fire.","DC 20 STR or a burst of fire damage to break free; 30 fire damage frees it instantly.","Still frozen after 3 turns → Petrified (Ice) until thawed."],"m":{"spd0":1,"noRx":1}},{"k":"chill-ice-cryoshock","fam":"Chill (Ice)","cat":"elemental","t":4,"n":"Cryoshock","fx":["Trigger: Frozen Solid + another cold source, or a failed CON save.","Speed 0. All damage taken becomes critical hits.","Gains 2 levels of Exhaustion over 2 turns.","1d10 cold damage per turn internally (ignores resistance).","Fire or lightning damage of 20+ ends it early."],"m":{"spd0":1,"dot":"1d10 cold"}},{"k":"soaked-water-soaked","fam":"Soaked (Water)","cat":"elemental","t":1,"n":"Soaked","fx":["Resistance to fire. Vulnerability to cold and lightning.","Disadvantage on DEX saves and Acrobatics; advantage on Grapple checks.","Cold while Soaked immediately triggers Chilled or Frozen. Lightning while Soaked triggers Shocked and amplifies the damage."],"m":{}},{"k":"soaked-water-drenched","fam":"Soaked (Water)","cat":"elemental","t":2,"n":"Drenched","fx":["Trigger: Soaked + cold, lightning, or frost damage in combination.","Automatically Soaked. Lightning or cold deals 1.5× damage.","Disadvantage on Initiative and Stealth.","STR-based attacks deal half damage (water resistance).","Duration: 3 rounds unless dried or ignited."],"m":{}},{"k":"soaked-water-internal-drowning","fam":"Soaked (Water)","cat":"elemental","t":4,"n":"Internal Drowning","fx":["Trigger: Soaked or Drenched + forced inhalation of magical or tainted water.","5d10 bludgeoning damage from water pressure.","Can't speak or cast verbal spells.","Grappled by its own lungs: CON save each turn or fall Unconscious.","Treated as underwater, even on dry land."],"m":{}},{"k":"shock-lightning-shocked","fam":"Shock (Lightning)","cat":"elemental","t":1,"n":"Shocked","fx":["Speed halved. −5 to STR checks and melee attacks (stacks to −10).","Lightning damage gains +10 flat per damage die (e.g. 8d6 + 80).","Duration: 1 round (longer if Soaked or standing in water).","Contagion: touching other creatures transfers Shock; metal weapons, armor, and structures carry it."],"m":{"spdHalf":1,"hit":-5,"hitPer":-5,"hitNote":"STR checks and melee attacks","maxStacks":2}},{"k":"shock-lightning-overloaded","fam":"Shock (Lightning)","cat":"elemental","t":2,"n":"Overloaded","fx":["Trigger: more lightning damage while Shocked.","−10 to STR checks, saves, and melee attacks.","Speed 0 unless the creature passes a DC 16 CON save at the start of its turn.","Each metallic item worn or held deals 1d10 lightning per turn.","Touching another creature forces a DC 14 DEX save or it becomes Shocked.","Duration: 2 rounds (+2 if Soaked or in water)."],"m":{"hit":-10,"hitNote":"STR checks, saves and melee attacks","svStr":-10}},{"k":"shock-lightning-supercharged","fam":"Shock (Lightning)","cat":"elemental","t":3,"n":"Supercharged","fx":["Trigger: over 40 lightning damage in one round while Shocked or Soaked.","Deals 3d12 lightning to every creature within 5 ft at the start of its turn; touching or grappling it means automatic Shocked.","Takes 2d12 lightning per turn; can't Dash or Disengage.","On death, explodes in a 15 ft radius for 5d12 lightning."],"m":{"dot":"2d12 lightning"}},{"k":"shock-lightning-overcharged","fam":"Shock (Lightning)","cat":"elemental","t":4,"n":"Overcharged","fx":["Trigger: Tier III Shock while Soaked or wearing metal.","4d12 lightning per round.","At the start of its turn, creatures within 5 ft make a DEX save or take 3d8.","Can't take bonus actions (neural overload).","On death, detonates for 6d10 lightning in a 10 ft radius."],"m":{"dot":"4d12 lightning","noBonus":1}},{"k":"corrosion-acid-corrosive","fam":"Corrosion (Acid)","cat":"elemental","t":1,"n":"Corrosive","fx":["Immediate −2 AC, then −1 more AC each round.","2d6 acid damage per turn.","Bleed worsens toward Hemorrhage.","Counter: splashing with water or gaining Soaked ends it."],"m":{"ac":-2,"acPer":-1,"tick":1,"dot":"2d6 acid"}},{"k":"corrosion-acid-melting","fam":"Corrosion (Acid)","cat":"elemental","t":2,"n":"Melting","fx":["Trigger: prolonged acid exposure while Corrosive, or acid while Bleeding.","AC penalty becomes −4 flat, ignoring magical armor bonuses.","4d6 acid per round.","DC 15 CON save each turn or Bleed escalates to Hemorrhage.","Metal armor and weapons lose 1 durability.","Duration: until washed (Soaked) or neutralized with an alchemical base."],"m":{"ac":-4,"dot":"4d6 acid"}},{"k":"corrosion-acid-acid-meltdown","fam":"Corrosion (Acid)","cat":"elemental","t":3,"n":"Acid Meltdown","fx":["Trigger: Corrosive for more than 3 turns.","AC drops to 10 (or lower) for the rest of the encounter.","Gains Weakened and Hemorrhage.","4d10 acid per turn; DC 20 CON save each turn or fall Prone.","Constructs and natural armor permanently lose plating unless repaired."],"m":{"acSet":10,"dot":"4d10 acid"}},{"k":"corrosion-acid-acid-collapse","fam":"Corrosion (Acid)","cat":"elemental","t":4,"n":"Acid Collapse","fx":["Trigger: Tier III Corrosion for 3+ turns, or failing 2 STR saves in a row.","Non-magical armor is destroyed.","5d10 acid per round.","CON save each round or lose a limb-based action (attacking, casting with hands).","At 0 HP, becomes a corroded statue; no revival without Remove Curse or Greater Restoration."],"m":{"dot":"5d10 acid"}},{"k":"poison-tainted","fam":"Poison","cat":"elemental","t":1,"n":"Tainted","fx":["Poisoned (disadvantage on attack rolls and ability checks).","1d8 poison damage per turn.","If already Weakened, also Nauseated (disadvantage on saving throws).","Cure: DC 14 CON save at the end of the turn ends it."],"m":{"dot":"1d8 poison"}},{"k":"poison-neurotoxic","fam":"Poison","cat":"elemental","t":2,"n":"Neurotoxic","fx":["Trigger: repeated or high-intensity poison (wyvern venom, concentrated gas).","DC 16 CON save at the start of the turn or lose the action to spasms.","Disadvantage on WIS and INT saves; can't cast concentration spells.","Confusion overlays it (roll d4 for behavior each turn).","Duration: 3 rounds or until cured."],"m":{}},{"k":"wind-buffeted","fam":"Wind","cat":"elemental","t":1,"n":"Buffeted","fx":["Pushed 10 ft in the direction of the blast.","Loses the Dodge reaction; using it anyway knocks the creature Prone.","CON save or disoriented (disadvantage on next attack).","If airborne, becomes Juggled.","Duration: until end of turn, or until it regains footing."],"m":{}},{"k":"wind-wind-whipped","fam":"Wind","cat":"elemental","t":2,"n":"Wind-Whipped","fx":["Trigger: sustained wind damage (e.g. Tornado).","Pushed back 10 ft per turn unless it passes a DC 14 STR save.","Non-magical ranged attacks automatically miss.","Flying creatures make a DC 16 DEX save or fall Prone. Open flames extinguish.","Disadvantage on Concentration checks.","Duration: while in the area or until the wind source ceases."],"m":{}},{"k":"wind-tempest-wounds","fam":"Wind","cat":"elemental","t":3,"n":"Tempest Wounds","fx":["Trigger: multiple instances of wind or force damage, or windstorm exposure.","2d12 slashing per round.","Disadvantage on Concentration checks and ranged attacks.","Projectiles targeting it have advantage.","Flying creatures are Grounded, and Prone if airborne when inflicted."],"m":{"dot":"2d12 slashing"}},{"k":"wind-cyclonic-trauma","fam":"Wind","cat":"elemental","t":4,"n":"Cyclonic Trauma","fx":["Trigger: Tempest Wounds twice, or a major wind hazard.","Knocked Prone each round unless it passes a STR save.","2d10 slashing + 2d10 force per turn.","Ranged weapon attacks against it have advantage.","Can be grounded by a successful grapple or being pinned to terrain."],"m":{"dot":"2d10 slashing + 2d10 force"}},{"k":"earth-petrifying-dust","fam":"Earth","cat":"elemental","t":1,"n":"Petrifying Dust","fx":["DC 15 CON save or gain 1 Petrification stack.","3 stacks = Restrained and turning to stone. 5 stacks = Petrified unless cured.","Counter: curse-curing magic or Restoration.","May occur in areas of divine decay or ruined golem battlefields."],"m":{"maxStacks":5,"stackNote":"3 stacks: Restrained and turning to stone. 5 stacks: Petrified unless cured."}},{"k":"earth-crushed","fam":"Earth","cat":"elemental","t":2,"n":"Crushed","fx":["Trigger: sustained earth or stone damage, or being buried.","Restrained by debris; speed 0; 2d8 bludgeoning each turn it remains.","DEX-based actions fail until it breaks free (DC 17 STR or magic).","Duration: until it escapes or an ally uses Help to unearth it."],"m":{"spd0":1,"dot":"2d8 bludgeoning"}},{"k":"earth-magmatic-fracture-earth-fire","fam":"Earth","cat":"elemental","t":3,"n":"Magmatic Fracture (Earth/Fire)","fx":["Trigger: combined earth + fire magic, or a magma ability.","Every hit against it deals +2 weapon damage dice.","1d6 fire + 1d6 bludgeoning per turn. Difficult terrain costs triple.","Shatter, Thunderwave, or any bludgeoning spell forces a DC 18 CON save or it is Stunned for 1 turn."],"m":{"dot":"1d6 fire + 1d6 bludgeoning"}},{"k":"earth-pressure-rupture","fam":"Earth","cat":"elemental","t":4,"n":"Pressure Rupture","fx":["Trigger: Tier III Petrification or Tremorfall + bludgeoning spell damage.","2d12 bludgeoning per round from internal fractures.","Moving causes self-damage unless it passes a DEX save.","Vulnerable to thunder and force. 20+ thunder damage in a round knocks it Prone."],"m":{"dot":"2d12 bludgeoning"}},{"k":"radiant-blinded-by-light","fam":"Radiant","cat":"elemental","t":2,"n":"Blinded by Light","fx":["Trigger: repeated radiant damage while Cleansed, or exposure to a holy artifact.","Blinded. Disadvantage on saves against Turn Undead and fear effects.","Undead and fiends take double radiant damage and can't regenerate HP.","Allies of the Cleansed have advantage on attacks against it.","Duration: 2 rounds (Undead 4). Ends early on healing or moving into darkness."],"m":{}},{"k":"bleed-bleeding-minor","fam":"Bleed","cat":"physical","t":1,"n":"Bleeding (Minor)","fx":["1d6 damage at the start of each turn.","Moving more than 10 ft costs an extra 6 damage.","Ends on magical healing, a DC 12 Medicine check, or an action to apply pressure or bandage."],"m":{"dot":"1d6"}},{"k":"bleed-hemorrhage","fam":"Bleed","cat":"physical","t":2,"n":"Hemorrhage","fx":["Bleeds each turn and stacks rapidly.","Disadvantage on saving throws.","Reached by Corrosion, Compound Fracture, Amputation, or stacking Bleed."],"m":{}},{"k":"bleed-major-internal-bleeding","fam":"Bleed","cat":"physical","t":3,"n":"Major Internal Bleeding","fx":["Trigger: two or more different limbs struck in one round, or failing two CON saves from massive damage.","1d12 Bleed per turn. All saving throws at disadvantage.","DC 15 CON save each round or gain a level of Exhaustion.","Duration: until magically healed or a DC 20 Medicine check."],"m":{"dot":"1d12"}},{"k":"dizzy-dizzy","fam":"Dizzy","cat":"physical","t":1,"n":"Dizzy","fx":["Off-balance and unable to focus.","Disadvantage on attack rolls and DEX saving throws.","Movement −10 ft. Disadvantage on Perception checks (blurred vision).","Disrupts concentration. Stacks with Exhaustion and Poison.","Save: CON saving throw."],"m":{"spd":-10}},{"k":"dizzy-nauseous","fam":"Dizzy","cat":"physical","t":2,"n":"Nauseous","fx":["Can't take reactions.","Speed halved.","Disadvantage on attack rolls and on Strength/Dexterity saves.","Cannot maintain concentration.","Cannot eat or drink consumables."],"m":{"spdHalf":1,"noRx":1}},{"k":"limb-injury-sprained-joint","fam":"Limb Injury","cat":"physical","t":1,"n":"Sprained Joint","fx":["Arm, wrist, ankle, or knee: disadvantage on checks or attacks with that limb.","Sprinting, climbing, or using the limb causes 1d6 damage.","DC 15 Medicine braces it, removing the disadvantage after 1 minute."],"m":{}},{"k":"limb-injury-dislocated-shoulder","fam":"Limb Injury","cat":"physical","t":1,"n":"Dislocated Shoulder","fx":["From being slammed, thrown, or a massive upper-body strike.","Can't wield two-handed weapons or shields; −2 to attacks with that arm.","DC 15 Medicine and 1 round to reset. On a failure, 1d4 damage and it persists."],"m":{"hit":-2,"hitNote":"attacks with that arm"}},{"k":"limb-injury-fractured-bone","fam":"Limb Injury","cat":"physical","t":2,"n":"Fractured Bone","fx":["−2 to attacks with that limb; disadvantage on checks with it (DEX for arms, STR for legs).","Using it: roll d20, and on 1–5 it becomes a Broken Limb."],"m":{"hit":-2,"hitNote":"attacks with that limb"}},{"k":"limb-injury-broken-limb","fam":"Limb Injury","cat":"physical","t":2,"n":"Broken Limb","fx":["The limb is unusable.","Leg: speed halved; no Dash or jump. Arm: drop held items, can't attack or perform somatic components with it.","Requires magical healing, or splinting and rest."],"m":{}},{"k":"limb-injury-dislocated-joint","fam":"Limb Injury","cat":"physical","t":2,"n":"Dislocated Joint","fx":["A shoulder, hip, or jaw comes out.","−5 to attacks with that limb; can't use that arm or leg; double stamina loss if applicable."],"m":{"hit":-5,"hitNote":"attacks with that limb"}},{"k":"limb-injury-compound-fracture","fam":"Limb Injury","cat":"physical","t":2,"n":"Compound Fracture","fx":["The bone breaks through the skin.","1d10 Bleed per turn and −4 to any physical check or save.","Also causes Weakened and Pain Shock."],"m":{"dot":"1d10","svStr":-4,"svDex":-4,"svCon":-4}},{"k":"limb-injury-bone-shatter","fam":"Limb Injury","cat":"physical","t":3,"n":"Bone Shatter","fx":["Trigger: bludgeoning over 100 damage in a single hit.","All movement in the limb is lost (leg = Prone, arm = can't wield).","DEX and STR checks with the limb auto-fail.","Duration: until healed or splinted (10 minutes or a special item)."],"m":{}},{"k":"limb-injury-amputated-limb","fam":"Limb Injury","cat":"physical","t":3,"n":"Amputated Limb","fx":["Trigger: a critical hit to an injured limb, or a slashing called shot.","The limb is removed: 4d12 bleeding damage immediately and Hemorrhage.","Leg lost: falls Prone and speed is permanently halved. Arm lost: loses weapon use or shield bonus.","Cure: high-level magic (Regenerate, Wish) or surgical prosthetics. May permanently change the character's fighting style."],"m":{}},{"k":"limb-injury-skeletal-collapse","fam":"Limb Injury","cat":"physical","t":4,"n":"Skeletal Collapse","fx":["All bones in a major limb or the torso are pulverized; the limb is unusable.","Torso: paralyzed and Unconscious; speed 0; DC 20 CON save every round to remain conscious."],"m":{}},{"k":"limb-injury-multilimb-amputation","fam":"Limb Injury","cat":"physical","t":4,"n":"Multilimb Amputation","fx":["One limb severed and another broken or paralyzed.","Gains Bleeding, Weakened, and Imbalanced; 2d6 damage per round until stabilized.","Only high-tier regeneration restores full function."],"m":{"dot":"2d6"}},{"k":"limb-injury-nerve-death","fam":"Limb Injury","cat":"physical","t":4,"n":"Nerve Death","fx":["A limb or region is necrotized or numb beyond recovery.","Attacks with that limb have disadvantage and deal half damage. Pain-based abilities can't target it."],"m":{}},{"k":"head-trauma-blunt-concussion-light","fam":"Head Trauma","cat":"physical","t":1,"n":"Blunt Concussion (Light)","fx":["From head trauma, falls, or sonic impacts.","Disadvantage on Perception checks and DEX saves for 1 round.","Moving more than 15 ft requires a DC 12 DEX save or fall Prone.","Hit again → Concussed."],"m":{}},{"k":"head-trauma-skull-trauma","fam":"Head Trauma","cat":"physical","t":2,"n":"Skull Trauma","fx":["After massive blunt trauma to the head.","Dazed (no reactions) and Confused (random action rolls).","On a failed DC 16 CON save, also Concussed and Prone."],"m":{}},{"k":"head-trauma-crushed-skull","fam":"Head Trauma","cat":"physical","t":3,"n":"Crushed Skull","fx":["Trigger: a critical hit to the head while Dazed or Stunned.","Unconscious and rolling death saves, even with HP remaining. Advantage on death saves only from magic.","Stabilized only by DC 18 Medicine or magic. On revival, gains Concussed and Sleep Deprived (Stage II)."],"m":{}},{"k":"head-trauma-brain-trauma","fam":"Head Trauma","cat":"physical","t":3,"n":"Brain Trauma","fx":["Trigger: multiple head hits or concussive force.","Confused. When casting, roll d4: on a 1 the spell misfires at a random creature.","Each failed concentration check deals 1d10 psychic damage."],"m":{}},{"k":"head-trauma-cranial-shatter","fam":"Head Trauma","cat":"physical","t":4,"n":"Cranial Shatter","fx":["Unconscious and making death saves.","Even if stabilized, suffers Confusion, Buffeted, and possible Memory Loss until restored."],"m":{}},{"k":"torso-breathing-bruised-blunt-trauma","fam":"Torso & Breathing","cat":"physical","t":1,"n":"Bruised (Blunt Trauma)","fx":["Disadvantage on STR checks for 1 round.","Hit again by bludgeoning: DC 12 CON save or become Winded."],"m":{}},{"k":"torso-breathing-winded","fam":"Torso & Breathing","cat":"physical","t":1,"n":"Winded","fx":["Can't Dash, Disengage, or take bonus actions.","Taking damage again before recovering: CON save (DC 10 + damage dealt) or fall Prone.","Ends at the end of your next turn or on a CON save at the start of your turn."],"m":{"noBonus":1}},{"k":"torso-breathing-organ-damage","fam":"Torso & Breathing","cat":"physical","t":2,"n":"Organ Damage","fx":["After a powerful piercing or bludgeoning strike to the torso.","1d8 unresistable internal damage per round. DC 15 CON save each round to delay organ collapse."],"m":{"dot":"1d8"}},{"k":"torso-breathing-punctured-lung","fam":"Torso & Breathing","cat":"physical","t":2,"n":"Punctured Lung","fx":["From critical piercing or fall damage.","Choking: CON save each round or fall Unconscious. Speed halved.","Reaching 0 HP while under this means instant death unless stabilized."],"m":{"spdHalf":1}},{"k":"torso-breathing-disemboweled","fam":"Torso & Breathing","cat":"physical","t":2,"n":"Disemboweled","fx":["Disadvantage on all attacks, death saves, and checks.","Automatic death if not stabilized within 2 rounds. Only magical or divine healing."],"m":{}},{"k":"torso-breathing-collapsed-lung","fam":"Torso & Breathing","cat":"physical","t":3,"n":"Collapsed Lung","fx":["Trigger: piercing damage to the torso, or a failed CON save after massive blunt trauma.","DC 15 CON save at the start of each turn or fall Prone and be Incapacitated for 1 turn.","Disadvantage on concentration checks and DEX saves. No Dash or bonus actions.","Duration: until magically healed or 1 hour of rest outside combat."],"m":{"noBonus":1}},{"k":"torso-breathing-organ-rupture","fam":"Torso & Breathing","cat":"physical","t":4,"n":"Organ Rupture","fx":["Lung: begins suffocating. Stomach: Hemorrhage and Poisoned. Heart: enters Death Gasp immediately."],"m":{}},{"k":"torso-breathing-death-gasp","fam":"Torso & Breathing","cat":"physical","t":4,"n":"Death Gasp","fx":["A terminal state: loses 1d6 max HP every round.","Can only speak or act once per turn before falling Prone.","Curable only by Resurrection-tier magic or full reconstructive surgery."],"m":{}},{"k":"spinal-injury-spinal-rupture","fam":"Spinal Injury","cat":"physical","t":3,"n":"Spinal Rupture","fx":["Trigger: struck in the spine while Vulnerable or Prone.","CON save. On a failure, paralyzed from the waist down for 3 rounds (can't move or Dodge). On a success, Slowed, −4 DEX checks, no Dash or Disengage.","Cure: 6th-level+ magical healing or advanced medical care."],"m":{}},{"k":"spinal-injury-fractured-spine","fam":"Spinal Injury","cat":"physical","t":3,"n":"Fractured Spine","fx":["Trigger: knockback into a solid surface, or a critical hit to the back while airborne.","Speed 5 ft; can't jump or be launched.","Buffeted for 3 turns; no bonus actions or opportunity attacks.","Full movement returns only after a series of CON checks during rest."],"m":{"spdSet":5,"noBonus":1}},{"k":"spinal-injury-paralyzed","fam":"Spinal Injury","cat":"physical","t":3,"n":"Paralyzed","fx":["Movement 0. Automatically fails STR and DEX saves."],"m":{"spd0":1}},{"k":"spinal-injury-crushed-spine","fam":"Spinal Injury","cat":"physical","t":4,"n":"Crushed Spine","fx":["Movement 0. Automatically fails DEX and STR saves. Paralyzed from the waist down.","Magical restoration must also pass a DC 22 Medicine check to reknit the spine."],"m":{"spd0":1}},{"k":"spinal-injury-full-paralysis","fam":"Spinal Injury","cat":"physical","t":4,"n":"Full Paralysis","fx":["Can't move, speak, or take actions, bonus actions, or reactions.","Only magical or surgical methods undo it. Usually from spinal trauma or electrical overload."],"m":{"spd0":1,"noRx":1,"noBonus":1}},{"k":"muscle-strain-fatigued-grip","fam":"Muscle & Strain","cat":"physical","t":1,"n":"Fatigued Grip","fx":["Two-handed weapon attacks at disadvantage for 1 round.","Continuing high-effort attacks requires a DC 10 CON save to prevent escalation."],"m":{}},{"k":"muscle-strain-limp-minor-leg-injury","fam":"Muscle & Strain","cat":"physical","t":1,"n":"Limp (Minor Leg Injury)","fx":["Speed −10 ft; Momentum takes 15 ft to generate.","Disadvantage on Athletics and Acrobatics. Can't jump, lunge, or make momentum attacks.","Treated with Medicine or a full rest."],"m":{"spd":-10}},{"k":"muscle-strain-pulled-muscle","fam":"Muscle & Strain","cat":"physical","t":2,"n":"Pulled Muscle","fx":["Lose your bonus action. −2 to movement and attack rolls for the next minute."],"m":{"noBonus":1,"hit":-2,"hitNote":"attack rolls"}},{"k":"muscle-strain-torn-ligament","fam":"Muscle & Strain","cat":"physical","t":2,"n":"Torn Ligament","fx":["Slowed; can't Dash or Disengage; disadvantage on Acrobatics and Athletics."],"m":{"spdHalf":1}},{"k":"muscle-strain-severed-tendon","fam":"Muscle & Strain","cat":"physical","t":2,"n":"Severed Tendon","fx":["Permanent −10 movement and can't take reactions.","Requires regeneration or high-tier healing."],"m":{"spd":-10,"noRx":1}},{"k":"infection-septic-shock","fam":"Infection","cat":"physical","t":3,"n":"Septic Shock","fx":["Trigger: Bleed, an infected wound, or internal injury untreated for more than 3 turns.","2d10 necrotic per round, Weakened, and all healing halved.","Once per day, DC 17 CON save or fall Unconscious.","Duration: until cured by antibiotics, divine purification, or extreme treatment."],"m":{"dot":"2d10 necrotic"}},{"k":"infection-septic-collapse","fam":"Infection","cat":"physical","t":4,"n":"Septic Collapse","fx":["From untreated open wounds in toxic or magical environments.","DC 18 CON save each round or take 4d8 necrotic. Three failures → Death Gasp."],"m":{}},{"k":"pain-pain-surge","fam":"Pain","cat":"physical","t":4,"n":"Pain Surge","fx":["All rolls at disadvantage; can't concentrate.","DC 17 WIS save each turn or become Stunned.","Can't take long rests until treated."],"m":{}},{"k":"general-physical-conditions-off-guard","fam":"General Physical Conditions","cat":"physical","t":1,"n":"Off-Guard","fx":["Trigger: hit by an unfamiliar or never-before-seen technique, or caught unaware by a new enemy.","Attacks from that source have advantage against you for 1 round.","Disadvantage on saving throws against that source's abilities.","Excellent for letting a one-time unique ability land cleanly."],"m":{}},{"k":"general-physical-conditions-weakened","fam":"General Physical Conditions","cat":"physical","t":1,"n":"Weakened","fx":["Reduced melee output; targets STR-based builds. With Tainted, causes Nauseated."],"m":{}},{"k":"general-physical-conditions-slowed","fam":"General Physical Conditions","cat":"physical","t":1,"n":"Slowed","fx":["Movement halved. No bonus movement."],"m":{"spdHalf":1}},{"k":"general-physical-conditions-concussed","fam":"General Physical Conditions","cat":"physical","t":1,"n":"Concussed","fx":["Sensory loss; chance to mis-target or miss steps."],"m":{}},{"k":"general-physical-conditions-spasmic","fam":"General Physical Conditions","cat":"physical","t":2,"n":"Spasmic","fx":["Loses bonus actions and reactions."],"m":{"noBonus":1,"noRx":1}},{"k":"fear-fear-frightened","fam":"Fear","cat":"mental","t":1,"n":"Fear / Frightened","fx":["Can't move closer to the source of the fear.","Disadvantage on attacks against the source (and on checks while it's in sight).","Untreated, it can evolve into Panic."],"m":{}},{"k":"fear-unnerved","fam":"Fear","cat":"mental","t":1,"n":"Unnerved","fx":["Disadvantage on saves against frightening or intimidating effects.","−1 to all Dynamic Reactions for one round."],"m":{"dr":-1}},{"k":"fear-panic","fam":"Fear","cat":"mental","t":2,"n":"Panic","fx":["Must use all movement to flee the nearest perceived threat; can't willingly move closer to it.","Disadvantage on all saving throws. If cornered, takes the Dodge action and weeps.","Cured by: Calm Emotions or a WIS save at the end of each turn."],"m":{}},{"k":"fear-terror","fam":"Fear","cat":"mental","t":3,"n":"Terror","fx":["Paralyzed on its first turn under this condition.","Then a DC 18 WIS save at the start of each turn, or drop to 1 Dynamic Reaction per round and disadvantage on all attacks.","Failing by 5+: flees at full speed from the source.","Re-exposure to the same stimulus triggers it automatically, no save."],"m":{}},{"k":"despair-doubt","fam":"Despair","cat":"mental","t":1,"n":"Doubt","fx":["The next attack or spellcasting check is made with disadvantage.","If it fails, take 1d4 psychic damage. Ends after that action."],"m":{}},{"k":"despair-despair","fam":"Despair","cat":"mental","t":3,"n":"Despair","fx":["Takes double psychic damage.","Can't benefit from Inspiration or healing above 50% of max HP.","Each turn roll d6: 1–2 refuses to act; 3–4 a single attack or move; 5–6 acts normally but at disadvantage.","Lasting more than 5 turns: WIS save or fall into Existential Dread."],"m":{}},{"k":"despair-existential-dread","fam":"Despair","cat":"mental","t":4,"n":"Existential Dread","fx":["WIS save on its turn or skip its action entirely.","Takes psychic damage equal to PB + WIS mod at the start of each turn.","Disadvantage on saves against charm, fear, and illusions.","Can't benefit from Bardic Inspiration or hope/motivation effects (DM discretion)."],"m":{}},{"k":"sleep-deprivation-sleep-deprived-stage-i","fam":"Sleep Deprivation","cat":"mental","t":1,"n":"Sleep Deprived (Stage I)","fx":["Visual and auditory hallucinations.","Disadvantage on Charisma and Stealth checks."],"m":{}},{"k":"sleep-deprivation-sleep-deprived-stage-ii","fam":"Sleep Deprivation","cat":"mental","t":2,"n":"Sleep Deprived (Stage II)","fx":["Hallucinations may become tangible: 1d6 psychic per round.","1 level of Exhaustion per 10 minutes in combat.","Disadvantage on attacks and mental saves.","May randomly attack an ally (DC 15 Insight to resist)."],"m":{"dot":"1d6 psychic"}},{"k":"sleep-deprivation-sleep-deprived-stage-iii","fam":"Sleep Deprivation","cat":"mental","t":3,"n":"Sleep Deprived (Stage III)","fx":["Heavy disadvantage on all mental checks.","Hallucinations gain hit points and deal psychic damage.","Two levels of Exhaustion. −1 Dynamic Reaction per round.","Can cascade into a Deathlike State if untreated."],"m":{"dr":-1}},{"k":"sleep-deprivation-deathlike-state","fam":"Sleep Deprivation","cat":"mental","t":4,"n":"Deathlike State","fx":["Between life and death: can't regain HP and indistinguishable from a corpse.","Can't benefit from healing or rest. Incapacitated, Unconscious, and Prone.","Must be stabilized by divine means (e.g. Resurrection) or it dies when the condition ends.","A soulbound or necrotic entity may be feeding on it."],"m":{"spd0":1,"noRx":1}},{"k":"hallucination-hallucinations-stage-i","fam":"Hallucination","cat":"mental","t":1,"n":"Hallucinations (Stage I)","fx":["Occasionally sees or hears things that aren't there.","The DM secretly rolls d20; on a 1 it loses its action reacting to a false stimulus."],"m":{}},{"k":"hallucination-auditory-hallucinations","fam":"Hallucination","cat":"mental","t":2,"n":"Auditory Hallucinations","fx":["Whispers, screams, or taunting voices.","−2 Initiative; disadvantage on hearing-based Perception.","On a failed DC 16 WIS save, can't concentrate for 1 round. Stacks with Sleep Deprivation and fear effects."],"m":{"init":-2}},{"k":"hallucination-hallucination-storm","fam":"Hallucination","cat":"mental","t":3,"n":"Hallucination Storm","fx":["Constantly perceives threats that don't exist.","DC 16 WIS save each turn or lose an action to self-defense, strike allies, or cast defensive spells at empty space.","In high-stress environments, worsens to Madness after 3 rounds unless cured."],"m":{}},{"k":"hallucination-endless-nightmare","fam":"Hallucination","cat":"mental","t":4,"n":"Endless Nightmare","fx":["Blinded and Deafened, trapped in a waking nightmare.","DC 20 WIS save each turn or attack a hallucinated enemy; each failure adds 1 Exhaustion.","May attack allies without realizing (DM rolls in secret).","Only Dispel Evil and Good, or returning from the Dream Realm, removes it."],"m":{}},{"k":"delusion-paranoia","fam":"Delusion","cat":"mental","t":2,"n":"Paranoia","fx":["Convinced others are conspiring against it.","Can't be helped or healed unless the healer passes a DC 15 Persuasion check.","Disadvantage on Insight and Perception; advantage on saves against Charm (not Dominate).","Uncured after 3 turns → Delusion."],"m":{}},{"k":"delusion-delusion","fam":"Delusion","cat":"mental","t":2,"n":"Delusion","fx":["Each round the DM secretly rolls d4: 1 believes it's winning (auto-fails concentration); 2 believes allies are enemies (attacks nearest); 3 believes it's invincible (no Dodge or retreat); 4 believes it's already dead (skips its turn).","WIS save ends."],"m":{}},{"k":"delusion-delirium","fam":"Delusion","cat":"mental","t":3,"n":"Delirium","fx":["Every 1d4 rounds the DM picks one: sees allies as enemies; takes actions out of order; believes it's dead and stops fighting; believes it's invincible and acts recklessly.","Healing on it requires a DC 18 Persuasion check or fails."],"m":{}},{"k":"delusion-mindfracture","fam":"Delusion","cat":"mental","t":3,"n":"Mindfracture","fx":["On reaching 0 HP while under a mental status, roll d100: 1–30 nothing; 31–60 a Permanent Flaw; 61–90 a stress-triggered Split Personality; 91–100 Delirium."],"m":{}},{"k":"delusion-ego-death","fam":"Delusion","cat":"mental","t":4,"n":"Ego Death","fx":["Loses all sense of identity; unaware of allies, enemies, or its own body.","Can't cast spells or use targeted abilities. Each round d4: 1 attack nearest; 2 run randomly; 3 drop weapons and curl up; 4 talk to a hallucination.","All attacks against it have advantage.","Cured only by Greater Restoration, Wish, or a memory-restoring divine item."],"m":{}},{"k":"confusion-mental-fog","fam":"Confusion","cat":"mental","t":1,"n":"Mental Fog","fx":["Disadvantage on INT-based checks and saves.","Other mental statuses count one tier higher for resistance rolls."],"m":{}},{"k":"confusion-confused","fam":"Confusion","cat":"mental","t":2,"n":"Confused","fx":["Rolls to determine behavior each turn; can target allies.","Disadvantage on INT, WIS, and CHA saves and checks.","Spell attacks don't add proficiency. On a 1–2 when casting, the spell fizzles; AoE spells include the caster."],"m":{}},{"k":"confusion-mental-strain","fam":"Confusion","cat":"mental","t":2,"n":"Mental Strain","fx":["1d4 psychic damage per spell cast or reaction used.","Each round sustained, concentration DCs rise by +2."],"m":{}},{"k":"confusion-mental-collapse","fam":"Confusion","cat":"mental","t":4,"n":"Mental Collapse","fx":["Automatically fails INT, WIS, and CHA checks and saves.","Can't concentrate; loses all reactions and bonus actions; disadvantage on death saves.","Cured only by Lesser Restoration with magical sedation, or Remove Curse plus 3 long rests of downtime therapy."],"m":{"noRx":1,"noBonus":1}},{"k":"withdrawal-catatonia","fam":"Withdrawal","cat":"mental","t":3,"n":"Catatonia","fx":["Incapacitated; no actions or reactions.","Automatically fails CHA, INT, and WIS saves.","Only Restoration, Remove Curse, or telepathic contact from a loved one or trauma-linked figure wakes it. If supernatural, an ally's Insight check may reveal a symbolic anchor."],"m":{"noRx":1}},{"k":"withdrawal-abyssal-regression","fam":"Withdrawal","cat":"mental","t":4,"n":"Abyssal Regression","fx":["Regresses to a terrified childlike state.","No spells above 1st level or complex abilities; can't speak in full sentences.","Must stay within 10 ft of an ally or become Frightened. Isolated, it becomes Paralyzed until an ally interacts with it."],"m":{}},{"k":"alertness-distracted","fam":"Alertness","cat":"mental","t":1,"n":"Distracted","fx":["Can't use reactions this round.","Disadvantage on Perception and Insight. Usually from illusions or misdirection."],"m":{"noRx":1}},{"k":"alertness-startled","fam":"Alertness","cat":"mental","t":1,"n":"Startled","fx":["Can't use Legendary Actions or Dynamic Reactions next round. −1 AC."],"m":{"ac":-1,"noRx":1}},{"k":"alertness-uneasy","fam":"Alertness","cat":"mental","t":1,"n":"Uneasy","fx":["A sense of being hunted: rolls initiative twice and takes the lower."],"m":{}},{"k":"alertness-dazed","fam":"Alertness","cat":"mental","t":1,"n":"Dazed","fx":["No reactions; struggles to focus. Often limb-based."],"m":{"noRx":1}},{"k":"control-charmed","fam":"Control","cat":"mental","t":1,"n":"Charmed","fx":["Can't harm the source; may follow its commands."],"m":{}},{"k":"control-taunted","fam":"Control","cat":"mental","t":1,"n":"Taunted","fx":["Can't target anyone but the taunter."],"m":{}},{"k":"control-stunned","fam":"Control","cat":"mental","t":2,"n":"Stunned","fx":["Skips its turn; no reactions or movement.","Bosses can't be Stunned; they Stagger instead (see Takedowns)."],"m":{"spd0":1,"noRx":1}},{"k":"control-berserk","fam":"Control","cat":"mental","t":2,"n":"Berserk","fx":["Must use its turn to attack the nearest creature, ally or enemy.","Can't choose targets or cast concentration spells. Disadvantage on WIS saves.","Immune to Charm, Frightened, and Calm Emotions while active."],"m":{}},{"k":"rattled-rattled","fam":"Rattled","cat":"mental","t":2,"n":"Rattled","fx":["Movement reduced to 0.","Damage dealt reduced by 10%.","Disadvantage on attack rolls and physical saves."],"m":{"spd0":1,"dmgOut":0.9}},{"k":"soul-erosion-weakened-soul","fam":"Soul Erosion","cat":"meta","t":1,"n":"Weakened Soul","fx":["Takes 10% more damage from necrotic and Soul Erosion sources.","Disadvantage on saving throws against soul-based effects."],"m":{}},{"k":"soul-erosion-flickering-soul","fam":"Soul Erosion","cat":"meta","t":2,"n":"Flickering Soul","fx":["Magical resistances are suppressed.","25% chance at the start of each turn to lose its action, bonus action, or reaction."],"m":{}},{"k":"soul-erosion-soul-broken","fam":"Soul Erosion","cat":"meta","t":3,"n":"Soul Broken","fx":["Loses all resistances and immunities.","Stunned for 3 rounds as its spirit tries to re-anchor.","Vulnerable to psychic, necrotic, Hellfire, and any ability that targets the soul.","If it dies while Soul Broken, it can't be revived."],"m":{}},{"k":"hellfire-scorched-essence","fam":"Hellfire","cat":"meta","t":1,"n":"Scorched Essence","fx":["Takes 10% of max HP as Hellfire damage at the start of its turn."],"m":{"pct":10,"dotType":"hellfire"}},{"k":"hellfire-infernal-curse","fam":"Hellfire","cat":"meta","t":2,"n":"Infernal Curse","fx":["Takes 15% of max HP as Hellfire damage.","Whenever it takes damage from another source, Hellfire deals an additional 5%."],"m":{"pct":15,"dotType":"hellfire"}},{"k":"hellfire-damnation-flame","fam":"Hellfire","cat":"meta","t":3,"n":"Damnation Flame","fx":["Takes 20% of max HP as Hellfire damage.","Whenever it takes damage, Hellfire erupts, dealing 5% max HP damage in a 10 ft radius."],"m":{"pct":20,"dotType":"hellfire"}},{"k":"voidburn-void-scar","fam":"Voidburn","cat":"meta","t":1,"n":"Void Scar","fx":["Whenever it rolls below 10 on a d20, it takes Voidburn damage (amount TBD)."],"m":{}},{"k":"voidburn-void-rot","fam":"Voidburn","cat":"meta","t":2,"n":"Void Rot","fx":["Max HP reduced by 20%.","Healing restores only half."],"m":{"hpPct":20}},{"k":"voidburn-void-consumption","fam":"Voidburn","cat":"meta","t":3,"n":"Void Consumption","fx":["Max HP reduced by 30%.","Can no longer regain HP.","Its attacks have a 50% chance to deal double damage."],"m":{"hpPct":30}},{"k":"deathtouched-deathtouched","fam":"Deathtouched","cat":"meta","t":1,"n":"Deathtouched","fx":["Source: failed divine rebirth, soul trauma, undeath exposure.","Counts as Undead for spells and abilities. Can't regain HP from magical healing.","Duration: until a long rest or Greater Restoration."],"m":{}},{"k":"soul-severance-soul-severed","fam":"Soul Severance","cat":"meta","t":3,"n":"Soul Severed","fx":["Treated as both alive and undead.","Regains HP only through divine intervention or True Resurrection.","Vulnerable to radiant and necrotic; can't benefit from concentration spells or buffs.","Affected again → Soul Shatter."],"m":{}},{"k":"soul-severance-soul-unravel","fam":"Soul Severance","cat":"meta","t":4,"n":"Soul Unravel","fx":["No healing works on it.","Each 24 hours, gains a level of Exhaustion that can't be removed normally.","If it dies, resurrection requires a true Wish, divine intervention, or a godblood ritual."],"m":{}},{"k":"dream-flickering-dream","fam":"Dream","cat":"meta","t":1,"n":"Flickering Dream","fx":["Each turn roll d4: 1 lose your action; 2 half speed; 3 no bonus actions; 4 act normally.","Duration: 2 rounds."],"m":{}},{"k":"dream-waking-sleep","fam":"Dream","cat":"meta","t":2,"n":"Waking Sleep","fx":["Treated as both conscious and unconscious: takes actions, but counts as unconscious for saves and targeting (advantage to hit, melee auto-crits).","Targetable in both the physical and dream realms.","Under a Nightmare ability: 1d20 psychic each turn and disadvantage on WIS saves.","Ends by Wake, Dreamwalk, or a DC 18 WIS save at the start of the turn."],"m":{}},{"k":"dream-dream-bloom","fam":"Dream","cat":"meta","t":3,"n":"Dream Bloom","fx":["Takes an additional action each turn, but must make a DC 18 WIS save or take psychic damage equal to the spell level or weapon damage used.","Allies appear as shadows; can't tell friend from foe unless the ally speaks.","After 3 rounds → Nightmare Blossom unless cleansed."],"m":{}},{"k":"dream-nightmare-blossom","fam":"Dream","cat":"meta","t":3,"n":"Nightmare Blossom","fx":["Blinded and Deafened while it lasts.","Each attack: d4, and on a 1 it hits an ally.","If defeated, consumed by the nightmare; can't be resurrected until the dream is purified in the Night Realm."],"m":{}},{"k":"dream-eternal-sleep","fam":"Dream","cat":"meta","t":4,"n":"Eternal Sleep","fx":["Unconscious; can't be awakened physically.","Three DC 20 WIS saves to escape, one per long rest.","Trapped more than 7 days → Soul Unravel."],"m":{"spd0":1,"noRx":1}},{"k":"ki-ki-disruption","fam":"Ki","cat":"meta","t":1,"n":"Ki Disruption","fx":["Can't use internal-resource abilities (Ki, Focus Points, Rage, Divine Smite).","Duration: 1 round."],"m":{}},{"k":"ki-ki-rupture","fam":"Ki","cat":"meta","t":2,"n":"Ki Rupture","fx":["Can't spend Ki or use spiritual-flow features (Monk, Soulblade, Talent).","2d6 force damage at the start of each turn.","Attempting a Ki ability: DC 17 CON save or it fails and deals 3d6 psychic to you.","Ends on a long rest, Ki Cleanse, or a sanctified area."],"m":{"dot":"2d6 force"}},{"k":"ki-ki-inversion","fam":"Ki","cat":"meta","t":3,"n":"Ki Inversion","fx":["Ki abilities damage the user for half their cost.","Defensive Ki techniques (Step of the Wind, Patient Defense) automatically fail.","Reaching 0 HP from a Ki ability → Death Stance."],"m":{}},{"k":"ki-death-stance","fam":"Ki","cat":"meta","t":3,"n":"Death Stance","fx":["Considered dead for external effects (no healing, buffs, or commands).","For 3 rounds: can't die, +2 to attack and damage, may ignore statuses.","Then a DC 20 CON save: fail and die instantly; pass and regain 1 HP with Exhaustion 3."],"m":{"hit":2,"hitNote":"attack and damage rolls"}},{"k":"ki-nirvana-chain","fam":"Ki","cat":"meta","t":4,"n":"Nirvana Chain","fx":["Loses all bonus actions and reactions.","Can't speak unless it passes a DC 18 CHA save.","Crits against it are devastating: double all damage and inflict a Tier I metaphysical effect of the attacker's choice.","Meditating or standing still for more than 2 turns turns it to stone for 24 hours."],"m":{"noBonus":1,"noRx":1}},{"k":"divine-judgment-judged","fam":"Divine Judgment","cat":"meta","t":1,"n":"Judged","fx":["Attacks from divine sources have advantage against it.","Performing a selfish action deals 2d6 radiant.","Duration: 2 rounds."],"m":{}},{"k":"divine-judgment-divine-scourge","fam":"Divine Judgment","cat":"meta","t":3,"n":"Divine Scourge","fx":["Can't regain HP from divine sources; other healing deals radiant damage equal to half the healing.","Undead and fiends: DC 18 WIS save each turn or Blinded and Charmed for 1 round.","Affected again → Godmarked."],"m":{}},{"k":"divine-judgment-godmarked","fam":"Divine Judgment","cat":"meta","t":3,"n":"Godmarked","fx":["Each day roll d20: 1–5 disadvantage on all rolls; 6–15 nothing; 16–19 +1d6 to all saves; 20 a god intervenes (DM fiat).","Immune to resurrection unless its god permits. Always visible to truesight and celestial/demonic entities."],"m":{}},{"k":"divine-judgment-sanctified-echo","fam":"Divine Judgment","cat":"meta","t":3,"n":"Sanctified Echo","fx":["A divine echo mimics your actions 1 round later; on a hit it deals radiant equal to your WIS mod.","If you fall, it finishes your last action. Dispelled only by a god or Desecrate Soul."],"m":{}},{"k":"divine-judgment-godscar","fam":"Divine Judgment","cat":"meta","t":4,"n":"Godscar","fx":["Can't regain HP from divine sources; ally healing halved.","Disadvantage on saves against radiant, necrotic, and force.","Fiends, celestials, and aberrations always sense its location; faint whispers audible within 10 ft."],"m":{}},{"k":"corruption-tainted-by-shadow","fam":"Corruption","cat":"meta","t":1,"n":"Tainted by Shadow","fx":["1d6 necrotic at the end of the turn; can't be reduced if it harmed an ally or innocent this round.","Duration: 3 rounds."],"m":{"dot":"1d6 necrotic"}},{"k":"corruption-corrupted","fam":"Corruption","cat":"meta","t":2,"n":"Corrupted","fx":["Bleeds 1d12 per turn (stacks with Bleed/Hemorrhage); Hemorrhage if already wounded.","Can't regain HP until cleansed. 3d12 necrotic at the end of each round, bypassing temp HP.","Cleansing requires a DC 22 Religion check; Cleansed cures it instantly."],"m":{"dot":"1d12 bleed + 3d12 necrotic"}},{"k":"corruption-desecrate-soul","fam":"Corruption","cat":"meta","t":3,"n":"Desecrate Soul","fx":["All healing is reversed into damage.","Clerics, paladins, and priests targeting it with positive energy are Stunned for 1 turn.","Can't benefit from rest, prayer, or Inspiration. If killed, resurrection fails unless the body is anointed in sacred water."],"m":{}},{"k":"spirit-displacement-spirit-tugged","fam":"Spirit Displacement","cat":"meta","t":1,"n":"Spirit-Tugged","fx":["+1 damage per die from force and psychic attacks.","Duration: 3 rounds."],"m":{}},{"k":"spirit-displacement-echoed-pain","fam":"Spirit Displacement","cat":"meta","t":1,"n":"Echoed Pain","fx":["The first damage each round is duplicated at half value.","Duration: 2 rounds."],"m":{}},{"k":"spirit-displacement-weightless","fam":"Spirit Displacement","cat":"meta","t":1,"n":"Weightless","fx":["Immune to knockback, fall damage, and grapples, but can't use reactions or opportunity attacks.","Duration: 3 rounds."],"m":{"noRx":1}},{"k":"spirit-displacement-spiritual-fracture","fam":"Spirit Displacement","cat":"meta","t":2,"n":"Spiritual Fracture","fx":["Loses resistance to radiant and necrotic; existing vulnerability becomes 3× damage.","1d10 radiant or necrotic (whichever is greater) at the end of each turn.","Healing or condition-removal spells cast by it have a 25% fail chance unless it passes a DC 16 CHA save.","Duration: 1 minute or Greater Restoration / divine blessing."],"m":{"dot":"1d10 radiant or necrotic"}},{"k":"spirit-displacement-astral-dissonance","fam":"Spirit Displacement","cat":"meta","t":2,"n":"Astral Dissonance","fx":["Advantage on DEX saves; enemies have disadvantage to hit it.","25% chance for its attacks or spells to fail; a failed attack deals 1d10 psychic backlash.","Duration: 3 turns or until grounded by a Reality Anchor."],"m":{}},{"k":"spirit-displacement-voidbound","fam":"Spirit Displacement","cat":"meta","t":4,"n":"Voidbound","fx":["All attacks against it have advantage.","25% chance for its spells to fizzle. Held items lose magic after 1 minute.","After 10 minutes, allies need a DC 15 INT check to remember it clearly."],"m":{}},{"k":"identity-fugue-state","fam":"Identity","cat":"meta","t":1,"n":"Fugue State","fx":["Disadvantage on CHA checks and INT saves. Can't benefit from Bardic Inspiration or morale effects.","Duration: 2 rounds."],"m":{}},{"k":"identity-shadowbrand","fam":"Identity","cat":"meta","t":1,"n":"Shadowbrand","fx":["Visible through all concealment; invisibility suppressed.","Duration: 1 minute."],"m":{}},{"k":"identity-echoed-thought","fam":"Identity","cat":"meta","t":2,"n":"Echoed Thought","fx":["When acting, roll d4: on a 1, repeat your last action instead.","Can't Ready or use reactions; disadvantage on INT and WIS saves.","Mind-affecting creatures read its surface thoughts.","Duration: 2 rounds or Restoration."],"m":{"noRx":1}},{"k":"binding-voice-silenced","fam":"Binding & Voice","cat":"meta","t":1,"n":"Silenced","fx":["Verbal casting fails; shouts and calls are ignored."],"m":{}},{"k":"binding-voice-choked","fam":"Binding & Voice","cat":"meta","t":1,"n":"Choked","fx":["Can't speak; bonus actions blocked."],"m":{"noBonus":1}},{"k":"binding-voice-tethered","fam":"Binding & Voice","cat":"meta","t":3,"n":"Tethered","fx":["Tethered by an outside force to share damage or healing; spreads effects."],"m":{}},{"k":"cleansed-blessing-cleansed","fam":"Cleansed (Blessing)","cat":"meta","t":2,"n":"Cleansed","fx":["Glows with divine or dream light; stealth is impossible.","Enemies ending their turn within 10 ft take 3d12 radiant and gain Burn I and Chilled; doubled against undead, fiends, aberrations, and monstrosities.","Immune to Frightened, Charmed, and Corrupted.","Allies it strikes have conditions removed without harm.","Duration: 3 rounds."],"m":{}},{"k":"mobility-conditions-knocked-prone","fam":"Mobility Conditions","cat":"mobility","t":1,"n":"Knocked Prone","fx":["The easiest target. Triggers takedown eligibility."],"m":{}},{"k":"mobility-conditions-imbalanced","fam":"Mobility Conditions","cat":"mobility","t":1,"n":"Imbalanced","fx":["Disadvantage on DEX saves. Easy to launch."],"m":{}},{"k":"mobility-conditions-grounded","fam":"Mobility Conditions","cat":"mobility","t":2,"n":"Grounded","fx":["Flight removed; wings disabled."],"m":{}},{"k":"mobility-conditions-crippled","fam":"Mobility Conditions","cat":"mobility","t":2,"n":"Crippled","fx":["Jump and Dash blocked. Can't use movement-based reactions."],"m":{}},{"k":"mobility-conditions-restrained","fam":"Mobility Conditions","cat":"mobility","t":2,"n":"Restrained","fx":["Grappled by a pet or enemy. Movement 0."],"m":{"spd0":1}}];
var STATUS_MIX=[["Soaked + Shocked","Arc Conduction","Lightning arcs. Double shock damage, longer duration."],["Chilled + Hemorrhage","Frostbite","Physical attacks reduce movement permanently unless treated."],["Burn + Corrupted","Festering Pyre","Healing fails. HP degeneration accelerates; corruption thresholds increase."],["Sleep Deprived + Confused","Hallucinatory Break","Hallucinations, random targeting, auto-fail on Insight checks."],["Burn + Bleeding","Hemorrhaging Flame","2d10 fire each round; can't benefit from healing."],["Frozen + Fractured Bone","Frost Splinter","The limb shatters. Lose its use until magically healed."],["Shocked + Crippled","Neuro-Spasm","CON save each turn or fall Prone."],["Corrosive + open wound","Infection Surge","Physical damage ignores resistance; Bleed upgrades a tier."],["Fire + Necrotic","Hellfire","See Hellfire."],["Necrotic + Psychic","Soul Erosion","See Soul Erosion."],["Hellfire + Soul Erosion","Voidburn","See Voidburn."]];

/* ---- Special-status core: shared by every sheet and by the DM Status Console ---- */
function spClone(o){return JSON.parse(JSON.stringify(o));}
function spNum(v,d){v=parseFloat(v);return isNaN(v)?(d||0):v;}
function spUid(){return "sp"+Math.random().toString(36).slice(2,9);}
function spStrip(d){d=spClone(d);delete d.pairDef;delete d.nextDef;return d;}
function spEmbed(def,findDef){var d=spStrip(def);
 if(def.pair&&findDef){var p=findDef(def.pair);if(p)d.pairDef=spStrip(p);}
 if(def.next&&findDef){var n=findDef(def.next.to);if(n)d.nextDef=spEmbed(n,findDef);}
 return d;}
function spMake(def,o,findDef){o=o||{};var d=def.pairDef||def.nextDef?spClone(def):spEmbed(def,findDef);
 var x={id:spUid(),k:d.k,n:d.n,fam:d.fam,cat:d.cat,t:d.t||1,stacks:Math.max(1,spNum(o.stacks,1)),rounds:spNum(o.rounds,d.rounds||0),
  m:spClone(d.m||{}),pct:spClone(d.pct||{}),note:o.note||"",sp:true,dm:true,def:d,cap:o.cap!=null&&o.cap!==""?spNum(o.cap):spNum(d.cap),
  perm:spClone(o.perm||d.perm||{}),ap:true,hold:0,ti:-1,ctr:d.counter?spNum(d.counter.start):0,ctrAlt:null,frz:false,owner:d.owner||""};
 return x;}
function spTierIdx(x){var T=(x.def||{}).tiers;if(!T)return -1;var i=-1;T.forEach(function(t,j){if(x.stacks>=t.at)i=j;});return i;}
function spSync(x,list,log){var d=x.def;if(!d)return false;var changed=false,cap=spNum(x.cap);
 if(cap>0&&x.stacks>cap){x.stacks=cap;changed=true;}
 if(d.tiers){var i=spTierIdx(x);if(i<0)i=0;
  if(i!==x.ti){var prev=x.ti,T=d.tiers[i],m=spClone(d.m||{});for(var k in T.m)m[k]=T.m[k];
   x.ti=i;x.n=T.n;x.t=T.t;x.m=m;changed=true;
   if(prev>=0&&log)log((d.n||x.fam)+": "+T.n+" (Tier "+["","I","II","III","IV"][T.t]+")");
   if(d.hold&&i===d.tiers.length-1&&prev<i)x.hold=d.hold;}}
 if(d.next&&d.nextDef&&x.stacks>=d.next.at&&!list.some(function(y){return y.k===d.next.to;})){
  var nx=spMake(d.nextDef,{perm:d.nextDef.perm},null);nx.dm=x.dm;list.push(nx);changed=true;if(log)log(x.n+" → "+nx.n);}
 return changed;}
function spSwap(x){var d=x.def;if(!d||!d.pairDef)return false;var nd=spClone(d.pairDef);nd.pairDef=spStrip(d);
 var t=x.ctr;x.ctr=x.ctrAlt!=null?x.ctrAlt:(nd.counter?spNum(nd.counter.start):0);x.ctrAlt=t;
 x.k=nd.k;x.n=nd.n;x.fam=nd.fam;x.cat=nd.cat;x.t=nd.t||1;x.m=spClone(nd.m||{});x.rounds=nd.rounds||0;x.def=nd;x.ti=-1;return true;}
/* end-of-round bookkeeping for one special; returns "remove" when it should drop off */
function spTick(x,parts){var d=x.def||{};
 if(d.decay&&!x.frz&&!x.ap){if(x.hold>0){x.hold--;}else{x.stacks--;parts.push(x.n+" decays to "+x.stacks);if(x.stacks<=0){parts.push(x.n+" faded");x.ap=false;return "remove";}}}
 x.ap=false;return "";}

/* ===================== STATUS EFFECTS 2.0 (Mythic Covenant Guide · Status Effects) =====================
   Own statuses live in S.status. Statuses the DM applies live in a separate cloud document (DMS) so this sheet's
   autosave can never overwrite them. Special (character-owned) statuses are DM-only: their catalog ships encrypted. */
var ROMAN=["","I","II","III","IV"];
var ST_ICON={elemental:"✶",physical:"✚",mental:"◉",meta:"✧",mobility:"➶",special:"♛"};
var ST_F=[
 {k:"ac",l:"AC",g:"Defense",per:"acPer"},
 {k:"acSet",l:"AC can't exceed",g:"Defense",np:1},
 {k:"dr",l:"Dynamic Reactions",g:"Defense",np:1},
 {k:"spd",l:"Speed",g:"Movement",per:"spdPer",ft:1},
 {k:"spdSet",l:"Speed can't exceed",g:"Movement",np:1,ft:1},
 {k:"sv",l:"All saves",g:"Saves"},
 {k:"svStr",l:"STR saves",g:"Saves",s:"str"},{k:"svDex",l:"DEX saves",g:"Saves",s:"dex"},{k:"svCon",l:"CON saves",g:"Saves",s:"con"},
 {k:"svInt",l:"INT saves",g:"Saves",s:"int"},{k:"svWis",l:"WIS saves",g:"Saves",s:"wis"},{k:"svCha",l:"CHA saves",g:"Saves",s:"cha"},
 {k:"init",l:"Initiative",g:"Offense"},
 {k:"hit",l:"To hit",g:"Offense",per:"hitPer",np:1},
 {k:"dmg",l:"Damage dealt (per hit)",g:"Offense"},
 {k:"hp",l:"Max HP",g:"Health"},{k:"tl",l:"Max TL",g:"Health"},
 {k:"turn",l:"Start-of-turn damage",g:"Health"}];
var ST_FL=[{k:"spdHalf",l:"Speed halved",g:"Movement"},{k:"spd0",l:"Speed 0",g:"Movement"},{k:"noRx",l:"No reactions",g:"Turn"},{k:"noBonus",l:"No bonus actions",g:"Turn"},{k:"tick",l:"+1 stack each end of turn",g:"Turn"}];
var ST_G=["Defense","Movement","Saves","Offense","Health","Turn"];
var ST_NUMK=["tl","ac","dr","spd","sv","svStr","svDex","svCon","svInt","svWis","svCha","init","dmg","hp"];
var DMS=[],dmPush=null,DMU=false,SPDB=null,ST_OFF=false,dmT=null;
/* Class-feature statuses. Visible to every player (Status picker → Class tab) and in the DM Status Console.
   Grouped by class ("cls"); a character "has" a class status when one of its classes matches cls, or the DM adds it. */
var CLASS_DB=[
 /* ---------- Warlord ---------- */
 {k:"cl-rallying-mark",n:"Rallying Mark",fam:"Rallying Mark",cls:"Warlord",src:"Rallying Mark",cat:"meta",t:1,sp:true,cl:true,
  fx:["Marked by a Warlord's Leadership Dice (dice spent: set the stacks to the dice).","The next ally to roll damage against it before the Warlord's next turn adds the dice to that damage and regains that many HP.","Ends once an ally cashes it in, or at the start of the Warlord's next turn."],
  m:{},cap:0,rounds:1,perm:{stk:true,rm:true}},
 /* ---------- Ravager ---------- */
 {k:"cl-provoked",n:"Provoked",fam:"Provoked",cls:"Ravager",src:"Warpath: Custode · Defender's Provocation / Aggravating Strikes",cat:"mental",t:1,sp:true,cl:true,
  fx:["Disadvantage on attacks against anyone but the Custode who provoked it.","Lasts 1 minute; WIS save at the end of each of its turns ends it.","Custode features key off it: Hold the Line, Fervent Intimidation, Custode's Shelter, Guardian's Reproach."],
  m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 /* ---------- Rogue ---------- */
 {k:"cl-cunning-poison",n:"Poisoned (Cunning Strike)",fam:"Cunning Strike",cls:"Rogue",src:"Cunning Strike · Poison",cat:"physical",t:1,sp:true,cl:true,
  fx:["Failed the CON save against a Rogue's Cunning Strike (Poison).","Poisoned: disadvantage on attack rolls and ability checks.","Lasts 1 minute; repeats the save at the end of each of its turns."],
  m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 {k:"cl-steady-aim",n:"Steady Aim",fam:"Steady Aim",cls:"Rogue",src:"Steady Aim",cat:"mobility",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["Hasn't moved this turn: advantage on the next attack.","Speed 0 until the end of the turn."],
  m:{spd0:1},cap:1,rounds:1,perm:{stk:false,rm:true}},
 {k:"cl-insightful-fighting",n:"Insightful Fighting",fam:"Insightful Fighting",cls:"Rogue",src:"Inquisitive · Insightful Fighting",cat:"mental",t:1,sp:true,cl:true,
  fx:["Read by an Inquisitive (Insight vs its Deception).","Sneak Attack works against it without advantage for 1 minute."],
  m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 /* ---------- Bard ---------- */
 {k:"cl-bardic-inspiration",n:"Bardic Inspiration",fam:"Bardic Inspiration",cls:"Bard",src:"Bardic Inspiration",cat:"mental",t:1,sp:true,cl:true,buff:true,
  fx:["Holds one Bardic Inspiration die (one at a time).","Once within the hour, when it fails a D20 Test it can roll the die and add it."],
  m:{},cap:1,rounds:0,perm:{stk:false,rm:true}},
 {k:"cl-cruel-jest",n:"Cruel Jest",fam:"Cruel Jest",cls:"Bard",src:"College of Fools · Cruel Jest",cat:"mental",t:1,sp:true,cl:true,
  fx:["Took psychic damage equal to the Inspiration die + CHA after failing a D20 Test.","Disadvantage on its next D20 Test before the end of its next turn."],
  m:{},cap:1,rounds:1,perm:{stk:false,rm:true}},
 {k:"cl-gallows-humor",n:"Gallows Humor",fam:"Gallows Humor",cls:"Bard",src:"College of Fools · Gallows Humor",cat:"mobility",t:1,sp:true,cl:true,
  fx:["Failed the WIS save after a nearby creature dropped to 0 HP.","Prone with Speed 0 until the end of its next turn."],
  m:{spd0:1},cap:1,rounds:1,perm:{stk:false,rm:true}},
 {k:"cl-words-of-terror",n:"Frightened (Words of Terror)",fam:"Words of Terror",cls:"Bard",src:"College of Whispers · Words of Terror",cat:"mental",t:1,sp:true,cl:true,
  fx:["Frightened of the bard (or a creature of their choice) for 1 hour.","Ends if it's attacked or damaged, or sees its allies attacked or damaged.","On a successful save it has no hint anyone tried."],
  m:{},cap:1,rounds:600,perm:{stk:false,rm:true}},
 /* ---------- Troubadour ---------- */
 {k:"cl-concordant-note",n:"Concordant Note",fam:"Concordance",cls:"Troubadour",src:"Concordance",cat:"mental",t:1,sp:true,cl:true,buff:true,
  fx:["Its next attack roll before the end of the Troubadour's next turn adds the Concordance die.","On a hit it rolls the die again and deals that much extra thunder damage.","One note per ally; doesn't stack with other bonus dice to hit."],
  m:{},cap:1,rounds:1,perm:{stk:false,rm:true}},
 /* ---------- Sword Saint ---------- */
 {k:"cl-falcon-wing",n:"Falcon Wing Deflection",fam:"Falcon Wing Deflection",cls:"Sword Saint",src:"Falcon Wing Deflection",cat:"physical",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["Against a melee attack: +5 AC until the start of its next turn, applied before the attack resolves.","Lost if restrained or prone."],
  m:{ac:5},cap:1,rounds:1,perm:{stk:false,rm:true}},
 {k:"cl-fortified-footing",n:"Fortified Footing",fam:"Fortified Footing",cls:"Sword Saint",src:"Fortified Footing",cat:"mobility",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["Hasn't moved: speed 0, Dodge as a bonus action, +2 to melee weapon attacks until its next turn.","Ends if it moves."],
  m:{spd0:1,hit:2},cap:1,rounds:1,perm:{stk:false,rm:true}},
 {k:"cl-superhuman-prospect",n:"Superhuman Prospect",fam:"Superhuman Prospect",cls:"Sword Saint",src:"Superhuman Prospect",cat:"meta",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["Enhance ability on itself.","Also advantage on saves of the chosen ability."],
  m:{},cap:1,rounds:600,perm:{stk:false,rm:true}},
 {k:"cl-carve-your-path",n:"Carve Your Own Path",fam:"Carve Your Own Path",cls:"Sword Saint",src:"Carve Your Own Path",cat:"meta",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["3 Ki while below half HP: +½ PB to attack rolls, saves and ability checks for 1 minute.","Suspended above half HP; the timer keeps running."],
  m:{sv:2,hit:2},cap:1,rounds:10,perm:{stk:false,rm:true}},
 /* ---------- Petal Knight ---------- */
 {k:"cl-charming-soul",n:"Charming Soul",fam:"Virtuous Flora",cls:"Petal Knight",src:"Virtuous Flora · Charming Soul",cat:"mental",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["Advantage on CHA checks and saves for 1 minute."],m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 {k:"cl-shroud",n:"Shroud (Virtuous Flora)",fam:"Virtuous Flora",cls:"Petal Knight",src:"Virtuous Flora · Shroud",cat:"physical",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["Resistance to one damage type (write it in the note) until its next turn."],m:{},cap:1,rounds:1,perm:{stk:false,rm:true}},
 {k:"cl-fortify",n:"Fortify (Virtuous Branches)",fam:"Virtuous Branches",cls:"Petal Knight",src:"Virtuous Branches · Fortify",cat:"meta",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["+1d4 to weapon and spell attacks until the end of its next turn."],m:{},cap:1,rounds:2,perm:{stk:false,rm:true}},
 /* ---------- Inventor ---------- */
 {k:"cl-arcane-armament",n:"Mage Armor (Arcane Armament)",fam:"Arcane Armament",cls:"Inventor",src:"Infusionsmith · Arcane Armament",cat:"meta",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["Mage armor for 8 hours: INT replaces DEX for AC.","Resistance to force damage while it lasts."],m:{},cap:1,rounds:0,perm:{stk:false,rm:true}},
 /* ---------- Blood Minister ---------- */
 {k:"cl-vile-resonance",n:"Vile Resonance",fam:"Vile Resonance",cls:"Blood Minister",src:"Vile Resonance",cat:"meta",t:1,sp:true,cl:true,
  fx:["Hunter's mark from a blood-boosted hit: no concentration, and it can't be moved."],m:{},cap:1,rounds:0,perm:{stk:false,rm:true}},
 /* ---------- Monk ---------- */
 {k:"cl-extort-truth",n:"Extort Truth",fam:"Extort Truth",cls:"Monk",src:"Way of the Cobalt Soul · Extort Truth",cat:"mental",t:1,sp:true,cl:true,
  fx:["Failed the CHA save: for 10 minutes it can't speak a deliberate lie.","All CHA checks directed at it have advantage."],m:{},cap:1,rounds:100,perm:{stk:false,rm:true}},
 {k:"cl-analyzed",n:"Analyzed",fam:"Extract Aspects",cls:"Monk",src:"Way of the Cobalt Soul · Extract Aspects",cat:"mental",t:1,sp:true,cl:true,
  fx:["The monk knows its damage vulnerabilities, resistances, immunities and condition immunities.","Whenever it misses the monk, the monk can use a reaction to make an unarmed strike against it if it's in reach."],m:{},cap:1,rounds:0,perm:{stk:false,rm:true}},
 /* ---------- Cleric ---------- */
 {k:"cl-invoked-judgement",n:"Invoked Judgement",fam:"Invoke Judgement",cls:"Cleric",src:"Judgment Domain · Invoke Judgement",cat:"meta",t:1,sp:true,cl:true,
  fx:["Failed the WIS save: knocked prone, speed 0 for 1 minute, and Judged.","Repeats the save at the end of each turn, with disadvantage if it dealt damage that turn.","Sacred Judgment always applies to it while this lasts."],m:{spd0:1},cap:1,rounds:10,perm:{stk:false,rm:true}},
 /* ---------- Inscriptor ---------- */
 {k:"cl-darkest-hour",n:"Darkest Hour",fam:"Narrative Twist",cls:"Inscriptor",src:"Narrative Twist · Darkest Hour",cat:"mental",t:1,sp:true,cl:true,
  fx:["Failed the INT save: disadvantage on attacks until the start of the Inscriptor's next turn."],m:{},cap:1,rounds:1,perm:{stk:false,rm:true}},
 {k:"cl-plot-armor",n:"Plot Armor",fam:"Narrative Twist",cls:"Inscriptor",src:"Narrative Twist · Plot Armor",cat:"meta",t:1,sp:true,cl:true,buff:true,
  fx:["The next damage it takes within 1 minute is reduced by 6 + the Inscriptor's INT."],m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 /* ---------- Empowered ---------- */
 {k:"cl-monstrous-imitation",n:"Monstrous Imitation",fam:"Monstrous Imitation",cls:"Empowered",src:"Mutant · Monstrous Imitation",cat:"meta",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["While grappling a hostile creature: gains its unique senses, resistances and immunities for 1 minute (not from items)."],m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 {k:"cl-stopping-power",n:"Stopping Power",fam:"Stopping Power",cls:"Empowered",src:"Astounding Powers · Stopping Power",cat:"physical",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["For 1 minute it can grapple or shove creatures of any size.","Can't move while grappling something two or more sizes larger."],m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 /* ---------- Pugilist ---------- */
 {k:"cl-brace-up",n:"Brace Up",fam:"Brace Up",cls:"Pugilist",src:"Brace Up",cat:"physical",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["Temp HP = fisticuffs die + pugilist level + CON for 1 minute."],m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 {k:"cl-dig-deep",n:"Dig Deep",fam:"Dig Deep",cls:"Pugilist",src:"Dig Deep",cat:"physical",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["Resistance to bludgeoning, piercing and slashing for 1 minute.","One level of exhaustion when it ends."],m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 {k:"cl-down-not-out",n:"Down but Not Out",fam:"Down but Not Out",cls:"Pugilist",src:"Down but Not Out",cat:"physical",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["With Bloodied but Unbowed: +PB to unarmed damage for 1 minute."],m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 /* ---------- Dancer ---------- */
 {k:"cl-invigorated",n:"Invigorated",fam:"Invigorating Dance",cls:"Dancer",src:"Invigorating Dance",cat:"mobility",t:1,sp:true,cl:true,buff:true,
  fx:["+4 STR or DEX (pick one), +30 ft speed, and advantage on saves."],m:{spd:30},cap:1,rounds:1,perm:{stk:false,rm:true}},
 {k:"cl-gambit-failed",n:"Gambit Failed",fam:"Gambits",cls:"Dancer",src:"Gambits",cat:"physical",t:1,sp:true,cl:true,self:true,
  fx:["A gambit failed: the next attack roll against the dancer has advantage."],m:{},cap:1,rounds:1,perm:{stk:false,rm:true}},
 /* ---------- Vagabond ---------- */
 {k:"cl-underhanded-blow",n:"Disoriented (Underhanded Blow)",fam:"Underhanded Blow",cls:"Vagabond",src:"Underhanded Blow",cat:"physical",t:1,sp:true,cl:true,
  fx:["Hit before it took a turn this combat: disadvantage on attacks until the end of its turn."],m:{},cap:1,rounds:1,perm:{stk:false,rm:true}},
 /* ---------- Barbarian (Sands of Momentum) ---------- */
 {k:"cl-honor-duel",n:"Honor Duel",fam:"Exploits",cls:"Barbarian",src:"Exploit · Honor Duel",cat:"mental",t:1,sp:true,cl:true,
  fx:["Challenged: for 1 minute, disadvantage on attacks against targets other than the challenger.","Ends if the challenger targets another creature with an attack, check, or save.","WIS save at the end of each of its turns ends it."],m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 {k:"cl-taunted",n:"Taunted (Taunting Strike)",fam:"Exploits",cls:"Barbarian",src:"Exploit · Taunting Strike",cat:"mental",t:1,sp:true,cl:true,
  fx:["Until the start of the taunter's next turn: disadvantage on attacks against targets other than the taunter."],m:{},cap:1,rounds:1,perm:{stk:false,rm:true}},
 {k:"cl-disorienting-blow",n:"Disoriented (Disorienting Blow)",fam:"Exploits",cls:"Barbarian",src:"Exploit · Disorienting Blow",cat:"physical",t:2,sp:true,cl:true,
  fx:["For 1 minute: speed halved and no reactions.","AC −2 (minimum 10) and disadvantage on DEX saves.","Action or bonus action only, and one attack per turn.","WIS save at the end of each of its turns ends it."],m:{spdHalf:1,noRx:1,ac:-2},cap:1,rounds:10,perm:{stk:false,rm:true}},
 {k:"cl-rallied",n:"Rallied (Rally and Conquer)",fam:"Way of the Dragonfly",cls:"Sword Saint",src:"Way of the Dragonfly · Rally and Conquer",cat:"meta",t:1,sp:true,cl:true,
  fx:["Hit by the barbarian's melee attack: until the start of its next turn, allies add 1d4 to attack rolls against it while it stays in the barbarian's reach."],m:{},cap:1,rounds:1,perm:{stk:false,rm:true}},
 /* ---------- Ranger ---------- */
 {k:"cl-hunters-mark",n:"Hunter's Mark",fam:"Hunter's Mark",cls:"Ranger",src:"Favored Enemy · Hunter's Mark",cat:"meta",t:1,sp:true,cl:true,
  fx:["Marked by the ranger: extra damage on the ranger's hits.","The ranger has advantage on Perception and Survival checks to find it."],m:{},cap:1,rounds:600,perm:{stk:false,rm:true}},
 /* ---------- Spells (any caster) ---------- */
 {k:"cl-shield",n:"Shield",fam:"Spells",cls:"Spells",src:"Shield",cat:"meta",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["+5 AC until the start of the caster's next turn, including against the triggering attack."],m:{ac:5},cap:1,rounds:1,perm:{stk:false,rm:true}},
 {k:"cl-mirror-image",n:"Mirror Image",fam:"Spells",cls:"Spells",src:"Mirror Image",cat:"meta",t:1,sp:true,cl:true,buff:true,self:true,
  fx:["Three illusory duplicates (AC 10 + DEX). Stacks = duplicates left."],m:{},cap:3,rounds:10,perm:{stk:true,rm:true}},
 {k:"cl-compelled-duel",n:"Compelled Duel",fam:"Spells",cls:"Spells",src:"Compelled Duel",cat:"mental",t:1,sp:true,cl:true,
  fx:["Failed the WIS save: disadvantage on attacks against anyone but the caster.","Can't willingly move more than 30 ft from the caster.","Concentration, up to 1 minute."],m:{},cap:1,rounds:10,perm:{stk:false,rm:true}},
 {k:"cl-hex",n:"Hex",fam:"Spells",cls:"Spells",src:"Hex",cat:"meta",t:1,sp:true,cl:true,
  fx:["The caster's hits deal +1d6 necrotic to it.","Disadvantage on checks with one ability the caster chose.","Concentration, up to 1 hour."],m:{},cap:1,rounds:600,perm:{stk:false,rm:true}}
];

var CATDB=[],CATG={},catRef=null;
function clMine(z){var g=CATG[z.k];if(Array.isArray(g)&&g.indexOf(C.id)>=0)return true;if(z.cls==="Spells")return false;var c=String(z.cls||"").toLowerCase();
 return (S.classes||[]).some(function(x){return String(x.name||"").toLowerCase().indexOf(c)>=0;});}
function catVis(z){return z.pub||DMU;}
function clListHtml(src,q,act,camp){var h="",grp="",shown=0,mine=[],rest=[];
 src.forEach(function(z){if(camp&&!catVis(z))return;if(q&&(z.n+" "+(z.cls||"")+" "+(z.src||"")+" "+(z.fx||[]).join(" ")).toLowerCase().indexOf(q)<0)return;(!camp&&clMine(z)?mine:rest).push(z);});
 function row(z,tag){var on=act.some(function(y){return y.k===z.k;});
  return '<button class="stpick" style="--sc:'+(STATUS_COLORS[z.cat]||"var(--dim)")+'" data-a="staddcl" data-id="'+z.k+'"><span class="stpips">'+stPips(z.t||1)+'</span> <b>'+esc(z.n)+'</b>'+(camp&&!z.pub?' <span class="stdm">DM</span>':'')+(z.buff?' <span class="chip ok">'+(z.self?'self':'buff')+'</span>':'')+(on?' <span class="chip warn">active · adds a stack</span>':'')+'<span class="stpx">'+esc((z.src?z.src+" · ":"")+((z.fx||[])[0]||""))+'</span></button>';}
 if(mine.length){h+='<div class="stfam" style="color:var(--ac)">⚔ From your classes</div>';mine.forEach(function(z){shown++;h+=row(z);});}
 rest.forEach(function(z){shown++;var g=camp?(z.fam||"Campaign"):z.cls;if(g!==grp){grp=g;h+='<div class="stfam" style="color:var(--dim)">'+(camp?'✎ ':'⚔ ')+esc(g)+'</div>';}h+=row(z);});
 return h||'<div class="empty">'+(camp?'No campaign statuses yet. The DM creates them in the Status Console.':'Nothing matches that.')+'</div>';}

var SPECIAL_ENC={"iter":600000,"salt":"GyNr7Di8RT03g3dipaKs7g==","iv":"tffaZszWvKDBW7Ah","ct":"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"};
function stAll(){return (S.status||[]).concat(DMS);}
function stDef(k){for(var i=0;i<STATUS_DB.length;i++)if(STATUS_DB[i].k===k)return STATUS_DB[i];return null;}
function spFind(k){var L=(SPDB||[]).concat(CLASS_DB,CATDB);for(var i=0;i<L.length;i++)if(L[i].k===k)return L[i];return null;}
function stDefOf(x){return x.def||stDef(x.k);}
function stNorm(x){if(!x||typeof x!=="object")return null;if(!x.id)x.id=uid("st");if(!x.m||typeof x.m!=="object")x.m={};if(!x.pct||typeof x.pct!=="object")x.pct={};
 x.stacks=Math.max(1,num(x.stacks,1));var m=x.m;
 if(m.hpPct!=null&&m.hp==null){m.hp=-num(m.hpPct);x.pct.hp=true;}delete m.hpPct;
 if(m.dmgOut!=null&&m.dmg==null&&num(m.dmgOut)>0&&num(m.dmgOut)!==1){m.dmg=Math.round((num(m.dmgOut)-1)*100);x.pct.dmg=true;}delete m.dmgOut;
 if(x.sp&&x.def)spSync(x,x.dm&&DMS.indexOf(x)>=0?DMS:(S.status||[]),null);
 return x;}
function stFx(x){var d=stDefOf(x)||{},fx=(d.fx||[]).slice();if(d.tiers&&x.ti>=0&&d.tiers[x.ti])fx=d.tiers[x.ti].fx.concat(fx);return fx;}
function stCan(x,w){if(!x.dm)return true;if(DMU)return true;return !!(x.perm||{})[w];}
function stTouch(x){if(DMS.indexOf(x)>=0){clearTimeout(dmT);dmT=setTimeout(function(){if(dmPush)dmPush();},300);}save();}
function stCap(x){var d=stDefOf(x)||{};return x.sp?num(x.cap):num((x.m||{}).maxStacks);}
function maxOfExpr(s){var t=0;String(s||"").replace(/(\d+)d(\d+)/g,function(_,a,b){t+=(+a)*(+b);return "";});var fl=String(s||"").replace(/\d+d\d+/g,"").match(/[+-]\s*\d+/g);(fl||[]).forEach(function(x){t+=parseInt(x.replace(/\s/g,""),10);});return t;}
function stDot(x,hpMax){var m=x.m||{},d=stDefOf(x)||{};
 if(m.pct)return {v:Math.floor(hpMax*num(m.pct)/100),txt:m.pct+"% max HP"+(m.dotType?" "+m.dotType:"")};
 if(m.dot)return {v:maxOfExpr(m.dot),txt:m.dot};
 if(d.dotPer)return {v:maxOfExpr(d.dotPer)*num(x.stacks,1),txt:d.dotPer+" × "+x.stacks};return null;}
function stPerHit(x,hpMax){var d=stDefOf(x)||{};if(!d.perHitPct)return null;var p=d.perHitPct*num(x.stacks,1);return {v:Math.floor(hpMax*p/100),p:p};}
function stVal(x,k,per){var m=x.m||{},ex=Math.max(0,num(x.stacks,1)-1);return num(m[k])+(per?num(m[per])*ex:0);}
function statusAgg(){var g={sets:{ac:null,spd:null},spdHalf:false,spd0:false,noRx:false,noBonus:false,hits:[],dots:[],per:[]};
 ST_NUMK.forEach(function(k){g[k]={f:0,p:0};});if(ST_OFF)return g;
 stAll().forEach(function(x){var m=x.m||{},P=x.pct||{};
  ST_F.forEach(function(f){if(g[f.k]==null)return;var v=stVal(x,f.k,f.per);if(!v)return;if(P[f.k]&&!f.np)g[f.k].p+=v;else g[f.k].f+=v;});
  if(m.acSet!=null&&m.acSet!=="")g.sets.ac=g.sets.ac==null?num(m.acSet):Math.min(g.sets.ac,num(m.acSet));
  if(m.spdSet!=null&&m.spdSet!=="")g.sets.spd=g.sets.spd==null?num(m.spdSet):Math.min(g.sets.spd,num(m.spdSet));
  if(m.spdHalf)g.spdHalf=true;if(m.spd0)g.spd0=true;if(m.noRx)g.noRx=true;if(m.noBonus)g.noBonus=true;
  var h=stVal(x,"hit","hitPer");if(h)g.hits.push({v:h,n:x.n,note:m.hitNote||"attack rolls"});
  if(m.dot||m.pct||(stDefOf(x)||{}).dotPer)g.dots.push(x);if((stDefOf(x)||{}).perHitPct)g.per.push(x);});
 g.hp.p=Math.max(-90,g.hp.p);return g;}
function stApply(base,k,G){var e=G[k];if(!e)return base;return base+(e.p?Math.trunc(base*e.p/100):0)+e.f;}
function statusSummary(g){var p=[];
 function pc(k,l,u){var e=g[k];if(e.p)p.push(l+" "+sgn(e.p)+"%");if(e.f)p.push(l+" "+sgn(e.f)+(u||""));}
 pc("ac","AC");pc("tl","Max TL");if(g.sets.ac!=null)p.push("AC ≤ "+g.sets.ac);
 if(g.spd0)p.push("speed 0");else{pc("spd","speed"," ft");if(g.sets.spd!=null)p.push("speed ≤ "+g.sets.spd+" ft");if(g.spdHalf)p.push("speed halved");}
 pc("sv","saves");[["svStr","STR"],["svDex","DEX"],["svCon","CON"],["svInt","INT"],["svWis","WIS"],["svCha","CHA"]].forEach(function(s){pc(s[0],s[1]+" saves");});
 pc("init","init");if(g.noRx)p.push("no reactions");else pc("dr","Dynamic Reactions");if(g.noBonus)p.push("no bonus actions");
 g.hits.forEach(function(h){p.push(sgn(h.v)+" "+h.note);});pc("hp","max HP");pc("dmg","damage dealt");
 return p;}
function stChip(x){var c=STATUS_COLORS[x.cat]||"var(--dim)",d=stDefOf(x)||{},cap=stCap(x);
 return '<button class="stchip'+(x.dm?' dm':'')+(d.buff?' buff':'')+'" style="--sc:'+c+'" data-a="stopen" data-id="'+x.id+'" title="'+esc((x.fam||"")+(x.dm?" · applied by the DM":"")+" · tap for details")+'">'+(x.dm?'<span class="stdm">DM</span>':'')+'<b>'+esc(x.n)+'</b>'+(x.t?' <span class="stpips">'+stPips(x.t)+'</span>':'')+
  (num(x.stacks,1)>1||cap>1?' <span class="stx">×'+x.stacks+(cap>1?'/'+cap:'')+'</span>':'')+(num(x.rounds)?' <span class="stx">'+x.rounds+'r</span>':'')+(x.hold>0?' <span class="stx">hold</span>':'')+'</button>';}
function stPips(t){var h="";for(var i=1;i<=4;i++)h+='<i class="'+(i<=t?'f':'')+'"></i>';return h;}
function renderStatusRow(d){var L=stAll(),g=d.stat,h='<div class="strow"><span class="lbl strow-l">Status</span>';
 if(!L.length)h+='<span class="sub" style="margin:0">None</span>';
 L.forEach(function(x){h+=stChip(x);});
 h+='<button class="btn sm" data-a="stpick">+ Status</button>';
 var sum=statusSummary(g);if(sum.length)h+='<span class="stsum">'+esc(sum.join(" · "))+'</span>';
 g.dots.forEach(function(x){var dt=stDot(x,d.hpMax);if(!dt)return;h+='<span class="stdot">'+esc(x.n)+': '+dt.v+' <span class="sl">('+esc(dt.txt)+')</span> <button class="btn sm" data-a="stdot" data-id="'+x.id+'" title="Take this start-of-turn damage">take</button></span>';});
 g.per.forEach(function(x){var ph=stPerHit(x,d.hpMax);if(!ph)return;h+='<span class="stdot">'+esc(x.n)+': '+ph.v+' per attack <span class="sl">('+ph.p+'% max HP)</span> <button class="btn sm" data-a="stphit" data-id="'+x.id+'" title="Take it for one attack">take</button></span>';});
 return h+'</div>';}
function stRecent(k){var r=(S.ui.stRecent||[]).filter(function(z){return z!==k;});r.unshift(k);S.ui.stRecent=r.slice(0,5);}
function stAdd(k){var df=stDef(k),x;
 if(df){var same=(S.status||[]).filter(function(y){return y.k===k;})[0];stRecent(k);
  if(same){var mx=num(same.m.maxStacks)||99;same.stacks=Math.min(mx,num(same.stacks,1)+1);logline(same.n+" stacks to "+same.stacks);return same;}
  x=stNorm({id:uid("st"),k:k,n:df.n,fam:df.fam,cat:df.cat,t:df.t,stacks:1,rounds:0,m:clone(df.m||{}),pct:{},note:""});}
 else x={id:uid("st"),k:"custom",n:"Custom status",fam:"Custom",cat:(STATUS_COLORS[S.ui.stCat]?S.ui.stCat:"physical"),t:1,stacks:1,rounds:0,m:{},pct:{},note:""};
 S.status.push(x);logline("Status: "+x.n+(x.t?" ("+ROMAN[x.t]+")":""));return x;}
function stAddSpecial(k){var df=spFind(k);if(!df)return null;var list=dmPush?DMS:S.status;
 var same=list.filter(function(y){return y.k===k;})[0];
 if(same){var cap=num(same.cap);same.stacks=cap>0?Math.min(cap,same.stacks+1):same.stacks+1;same.ap=true;spSync(same,list,logline);logline(same.n+" ×"+same.stacks+" (DM)");return same;}
 var x=spMake(df,{},spFind);spSync(x,list,logline);list.push(x);logline("DM applied "+x.n);return x;}
function stById(id){return stAll().filter(function(x){return x.id===id;})[0];}
function stRemove(x){if(DMS.indexOf(x)>=0){DMS.splice(DMS.indexOf(x),1);if(dmPush)dmPush();}else S.status=S.status.filter(function(y){return y!==x;});}
function stPreview(k,d,d0){
 switch(k){case "ac":case "acSet":return [d0.acNow,d.acNow];case "dr":return [d0.drMax,d.drMax];case "spd":case "spdSet":return [d0.speedNow+" ft",d.speedNow+" ft"];
 case "sv":return ["DEX "+sgn(d0.save.dex),sgn(d.save.dex)];case "init":return [sgn(d0.init),sgn(d.init)];case "hp":return [d0.hpMax,d.hpMax];}
 var f=ST_F.filter(function(z){return z.k===k;})[0];if(f&&f.s)return [sgn(d0.save[f.s]),sgn(d.save[f.s])];return null;}
function stEditorHtml(x,d){var df=stDefOf(x)||{},c=STATUS_COLORS[x.cat]||"var(--dim)",ed=!x.dm||DMU,cust=x.k==="custom",h="",cap=stCap(x);
 var d0=(function(){ST_OFF=true;try{return compute();}finally{ST_OFF=false;}})();
 h+='<div class="stm-h" style="--sc:'+c+'"><div class="stm-band"></div><div style="flex:1;min-width:0"><span class="eb" style="color:'+c+'">'+(ST_ICON[x.cat]||"")+' '+esc((x.fam||"Custom")+" · "+((STATUS_CATS.filter(function(z){return z[0]===x.cat;})[0]||[,""])[1]))+(x.owner?' · '+esc(x.owner):'')+'</span>'+
  '<h3>'+(cust?'<input type="text" data-st="'+x.id+'" data-f="n" value="'+esc(x.n)+'" class="stname">':esc(x.n))+(x.dm?' <span class="stdm big">DM</span>':'')+(df.buff?' <span class="chip ok">buff</span>':'')+'</h3>'+
  '<div class="stpips lg">'+(cust?[1,2,3,4].map(function(t){return '<i class="'+(t<=num(x.t,1)?'f':'')+'" data-a="stsettier" data-id="'+x.id+'" data-n="'+t+'" title="Tier '+ROMAN[t]+'"></i>';}).join(""):stPips(x.t))+'<span class="sub" style="margin:0 0 0 8px">Tier '+ROMAN[x.t||1]+'</span></div></div><button class="btn sm" data-a="stclose">close</button></div>';
 if(cust){h+='<div class="row" style="margin:2px 0 8px">';STATUS_CATS.forEach(function(z){var on=x.cat===z[0];h+='<button class="chip'+(on?' on':'')+'" style="color:'+STATUS_COLORS[z[0]]+(on?';border-color:'+STATUS_COLORS[z[0]]:'')+'" data-a="stsetcat" data-id="'+x.id+'" data-k="'+z[0]+'">'+ST_ICON[z[0]]+' '+z[1]+'</button>';});h+='</div>';}
 /* counters */
 var canS=stCan(x,"stk");
 h+='<div class="stpills">'+(x.sp&&cap===1?'':'<div class="stpill"><span class="lbl">Stacks</span><div class="row"><button class="btn sm" data-a="ststack" data-id="'+x.id+'" data-n="-1"'+(canS?'':' disabled')+'>−</button><span class="stbig">'+num(x.stacks,1)+(cap>0?'<small>/ '+cap+'</small>':'')+'</span><button class="btn sm" data-a="ststack" data-id="'+x.id+'" data-n="1"'+(canS?'':' disabled')+'>+</button></div>'+(df.capNote?'<span class="sub" style="margin:0">'+esc(df.capNote)+'</span>':'')+'</div>');
 h+='<div class="stpill"><span class="lbl">Rounds left</span><div class="row"><button class="btn sm" data-a="stround" data-id="'+x.id+'" data-n="-1"'+(ed?'':' disabled')+'>−</button><span class="stbig">'+(num(x.rounds)||"∞")+'</span><button class="btn sm" data-a="stround" data-id="'+x.id+'" data-n="1"'+(ed?'':' disabled')+'>+</button></div><span class="sub" style="margin:0">ticks on End turn</span></div>';
 if(df.counter)h+='<div class="stpill"><span class="lbl">'+esc(df.counter.label)+'</span><div class="row"><button class="btn sm" data-a="stctr" data-id="'+x.id+'" data-n="-1"'+(ed?'':' disabled')+'>−</button><span class="stbig">'+num(x.ctr)+'</span><button class="btn sm" data-a="stctr" data-id="'+x.id+'" data-n="1"'+(ed?'':' disabled')+'>+</button></div><span class="sub" style="margin:0">'+esc(df.counter.note||"")+'</span></div>';
 h+='</div><div class="row" style="margin-top:6px">';
 if((x.m||{}).tick)h+='<span class="chip warn">+1 stack each end of turn</span>';
 if(df.decay)h+='<button class="chip'+(x.ap?' on':'')+'" data-a="stap" data-id="'+x.id+'"'+(canS?'':' disabled')+' title="Marked automatically when a stack is added. Unmarked at End turn means it decays by 1.">'+esc(df.hitLabel||"stack applied this round")+'</button>';
 if(x.hold>0)h+='<span class="chip warn">holds '+x.hold+' more round'+(x.hold>1?'s':'')+'</span>';
 if(df.decay&&DMU)h+='<button class="chip'+(x.frz?' on':'')+'" data-a="stfrz" data-id="'+x.id+'" title="DM: pause decay (e.g. Wilting Breath)">no decay</button>';
 if(df.atMax&&cap>0&&x.stacks>=cap)h+='<span class="chip bad">At max: '+esc(df.atMax)+'</span>';
 if(df.pairDef&&DMU)h+='<button class="btn sm" data-a="stswap" data-id="'+x.id+'">⇄ Swap to '+esc(df.pairDef.n)+'</button>';
 h+='</div>';
 /* guide text */
 var fx=stFx(x),more=S.ui.stMore;
 if(fx.length){h+='<div class="stfxbox"><ul class="stfx">'+fx.slice(0,more?99:2).map(function(f){return '<li>'+esc(f)+'</li>';}).join("")+'</ul>'+(fx.length>2?'<button class="linkbtn" data-a="stmore">'+(more?'show less':'show all '+fx.length)+'</button>':'')+((x.m||{}).stackNote?'<p class="sub">'+esc(x.m.stackNote)+'</p>':'')+'</div>';}
 /* changes */
 h+='<h4 class="sth4">Changes to the sheet <span class="sub2">'+(ed?'applied automatically while active':'set by the DM')+'</span></h4><div class="strows">';
 var m=x.m||{},P=x.pct||{},any=false;
 ST_F.forEach(function(f){var has=f.k==="turn"?(m.dot!=null||m.pct!=null):(m[f.k]!=null);if(!has)return;any=true;
  h+='<div class="strow2"><span class="stl">'+f.l+'</span>';
  if(f.k==="turn"){var isP=m.pct!=null;
   h+=ed?(isP?'<input class="num w60" type="number" data-st="'+x.id+'" data-f="m.pct" value="'+num(m.pct)+'"><span class="sl">% max HP</span>':'<input type="text" class="w110" data-st="'+x.id+'" data-f="m.dot" value="'+esc(m.dot||"")+'" placeholder="1d6 fire">')+'<button class="chip sm" data-a="stturn" data-id="'+x.id+'">'+(isP?'use dice':'use % max HP')+'</button>':'<b>'+(isP?m.pct+'% max HP':esc(m.dot))+'</b>';
   var dt=stDot(x,d.hpMax);if(dt)h+='<span class="stpv">→ '+dt.v+' damage</span>';}
  else{var u=P[f.k]&&!f.np?"%":(f.ft?" ft":"");
   h+=ed?'<input class="num w60" type="number" data-st="'+x.id+'" data-f="m.'+f.k+'" value="'+num(m[f.k])+'">'+(f.np?'<span class="sl">'+(f.ft?'ft':'')+'</span>':'<button class="chip sm unit'+(P[f.k]?' on':'')+'" data-a="stpct" data-id="'+x.id+'" data-k="'+f.k+'" title="Switch between a flat value and a percentage of the value before statuses">'+(P[f.k]?'%':(f.ft?'ft':'flat'))+'</button>'):'<b>'+sgn(num(m[f.k]))+u+'</b>';
   if(f.per&&(ed||m[f.per]))h+=ed?'<span class="sl">per extra stack</span><input class="num w44" type="number" data-st="'+x.id+'" data-f="m.'+f.per+'" value="'+(m[f.per]==null?"":m[f.per])+'" placeholder="0">':'<span class="sl">'+sgn(num(m[f.per]))+u+' per extra stack</span>';
   var pv=stPreview(f.k,d,d0);if(pv)h+='<span class="stpv">'+pv[0]+' → <b>'+pv[1]+'</b></span>';else if(f.k==="dmg")h+='<span class="stpv">applied in the damage calculator</span>';else if(f.k==="hit")h+='<span class="stpv">add to your attack rolls</span>';}
  if(ed)h+='<button class="stx-del" data-a="stfdel" data-id="'+x.id+'" data-k="'+f.k+'" title="Remove this change">×</button>';
  h+='</div>';});
 ST_FL.forEach(function(f){if(!m[f.k])return;any=true;h+='<div class="strow2"><span class="stl">'+f.l+'</span><span class="chip on">on</span>'+(ed?'<button class="stx-del" data-a="stfdel" data-id="'+x.id+'" data-k="'+f.k+'" title="Remove">×</button>':'')+'</div>';});
 if(!any)h+='<div class="sub" style="margin:4px 0">'+(ed?'No automatic changes yet. Add one if this status should change the sheet.':'No automatic changes; follow the text above.')+'</div>';
 h+='</div>';
 if(ed){h+='<select class="sel stadd" data-staddf="'+x.id+'"><option value="">+ Add a change…</option>';
  ST_G.forEach(function(g){var opts=ST_F.filter(function(f){return f.g===g&&(f.k==="turn"?(m.dot==null&&m.pct==null):m[f.k]==null);}).map(function(f){return '<option value="'+f.k+'">'+f.l+'</option>';})
   .concat(ST_FL.filter(function(f){return f.g===g&&!m[f.k];}).map(function(f){return '<option value="'+f.k+'">'+f.l+'</option>';}));if(opts.length)h+='<optgroup label="'+g+'">'+opts.join("")+'</optgroup>';});
  h+='</select>';}
 /* DM permissions */
 if(x.dm&&DMU)h+='<div class="row stperm"><span class="lbl" style="margin:0">Player may</span><button class="chip'+((x.perm||{}).stk?' on':'')+'" data-a="stperm" data-id="'+x.id+'" data-k="stk">change stacks</button><button class="chip'+((x.perm||{}).rm?' on':'')+'" data-a="stperm" data-id="'+x.id+'" data-k="rm">remove it</button></div>';
 /* footer */
 h+='<div class="fld" style="margin-top:10px"><span class="lbl">Note</span><input type="text" data-st="'+x.id+'" data-f="note" value="'+esc(x.note||"")+'"'+(ed?'':' disabled')+' placeholder="source, limb, who applied it"></div>';
 if(!x.sp&&!cust&&ed){var fam=STATUS_DB.filter(function(z){return z.fam===x.fam&&z.k!==x.k;});if(fam.length)h+='<div class="row" style="margin-top:8px"><span class="lbl" style="margin:0">Worsen / ease</span>'+fam.map(function(z){return '<button class="btn sm" data-a="stswapfam" data-id="'+x.id+'" data-k="'+z.k+'">'+ROMAN[z.t]+' '+esc(z.n)+'</button>';}).join("")+'</div>';}
 h+='<div class="row" style="margin-top:12px;justify-content:space-between"><span class="sub" style="margin:0">'+(x.dm&&!DMU?'Applied by the DM. Ask the DM to change or clear it.':'Percentages come off the value before any status, and add together.')+'</span>'+(stCan(x,"rm")?'<button class="btn dgr" data-a="stdel" data-id="'+x.id+'">Remove status</button>':'')+'</div>';
 return h;}
function stListHtml(){var q=String(S.ui.stQ||"").toLowerCase().trim(),cf=S.ui.stCat||"all",h="",fam="",shown=0,act=stAll();
 if(cf==="class")return clListHtml(CLASS_DB,q,act,false);
 if(cf==="camp")return clListHtml(CATDB,q,act,true);
 if(cf==="special"){if(!DMU||!SPDB)return '<div class="empty">Unlock DM mode to see special statuses.</div>';var own="";
  SPDB.forEach(function(z){if(q&&(z.n+" "+z.fam+" "+z.owner+" "+z.fx.join(" ")).toLowerCase().indexOf(q)<0)return;shown++;
   if(z.owner!==own){own=z.owner;h+='<div class="stfam" style="color:var(--gold)">♛ '+esc(own)+'</div>';}
   var on=act.some(function(y){return y.k===z.k;});
   h+='<button class="stpick sp" style="--sc:'+STATUS_COLORS[z.cat]+'" data-a="staddsp" data-id="'+z.k+'"><span class="stdm">DM</span> <b>'+esc(z.n)+'</b>'+(z.buff?' <span class="chip ok">buff</span>':'')+(on?' <span class="chip warn">active · adds a stack</span>':'')+'<span class="stpx">'+esc(z.fx[0]||"")+'</span></button>';});
  return h||'<div class="empty">No special status matches that.</div>';}
 var src=STATUS_DB;if(q){var nm=STATUS_DB.filter(function(z){return (z.n+" "+z.fam).toLowerCase().indexOf(q)>=0;});src=nm.concat(STATUS_DB.filter(function(z){return nm.indexOf(z)<0;}));}
 src.forEach(function(z){if(cf!=="all"&&z.cat!==cf)return;if(q&&(z.n+" "+z.fam+" "+z.fx.join(" ")).toLowerCase().indexOf(q)<0)return;shown++;
  if(z.fam!==fam){fam=z.fam;h+='<div class="stfam" style="color:'+STATUS_COLORS[z.cat]+'">'+ST_ICON[z.cat]+' '+esc(fam)+'</div>';}
  var has=z.m&&Object.keys(z.m).some(function(k){return !/Note$|maxStacks/.test(k);}),on=act.some(function(y){return y.k===z.k;});
  h+='<button class="stpick" style="--sc:'+STATUS_COLORS[z.cat]+'" data-a="stadd" data-id="'+z.k+'"><span class="stpips">'+stPips(z.t)+'</span> <b>'+esc(z.n)+'</b>'+(has?' <span class="tag veil">updates sheet</span>':'')+(on?' <span class="chip warn">active · adds a stack</span>':'')+'<span class="stpx">'+esc(z.fx.filter(function(f){return !/^Trigger/i.test(f);})[0]||z.fx[0]||"")+'</span></button>';});
 if(!shown)h+='<div class="empty">No status matches that. Use + custom for anything homebrew.</div>';
 return h;}
function stPickerHtml(){var cf=S.ui.stCat||"all",h='<div class="stm-h" style="--sc:var(--ac)"><div class="stm-band"></div><div style="flex:1"><span class="eb">Mythic Covenant Guide</span><h3>Add a status</h3></div><button class="btn sm" data-a="stclose">close</button></div>';
 h+='<input type="text" id="stQ" value="'+esc(S.ui.stQ||"")+'" placeholder="Search: chilled, bleed, rattled, stunned…" autocomplete="off">';
 var rec=(S.ui.stRecent||[]).map(stDef).filter(Boolean);
 if(rec.length)h+='<div class="row strec"><span class="lbl" style="margin:0">Recent</span>'+rec.map(function(z){return '<button class="chip" style="color:'+STATUS_COLORS[z.cat]+'" data-a="stadd" data-id="'+z.k+'">'+ST_ICON[z.cat]+' '+esc(z.n)+'</button>';}).join("")+'</div>';
 h+='<div class="sttabs"><button class="sttab'+(cf==="all"?' on':'')+'" data-a="stcat" data-id="all">All</button>';
 STATUS_CATS.forEach(function(c){h+='<button class="sttab'+(cf===c[0]?' on':'')+'" style="--sc:'+STATUS_COLORS[c[0]]+'" data-a="stcat" data-id="'+c[0]+'"><span>'+ST_ICON[c[0]]+'</span>'+c[1]+'</button>';});
 if(DMU)h+='<button class="sttab sp'+(cf==="special"?' on':'')+'" style="--sc:var(--gold)" data-a="stcat" data-id="special"><span>♛</span>Special</button>';
 h+='<button class="sttab'+(cf==="class"?' on':'')+'" style="--sc:#8fd3c2" data-a="stcat" data-id="class"><span>⚔</span>Class</button>';
 if(CATDB.some(catVis))h+='<button class="sttab'+(cf==="camp"?' on':'')+'" style="--sc:#e0b659" data-a="stcat" data-id="camp"><span>✎</span>Campaign</button>';
 h+='<button class="sttab" data-a="stadd" data-id="custom"><span>+</span>Custom</button></div><div class="stlist" id="stList">'+stListHtml()+'</div>';
 h+='<div class="stdmbar">'+(DMU?'<span class="chip ok">♛ DM mode</span><span class="sub" style="margin:0">'+(dmPush?'special statuses sync to this character':'offline: special statuses save on this device')+'</span><button class="btn sm" data-a="stlock">lock</button>':
  (SPECIAL_ENC?'<span class="lbl" style="margin:0">DM</span><input type="password" id="stPass" placeholder="passphrase" autocomplete="off"><button class="btn sm" data-a="stunlock">unlock</button><span class="sub" id="stPassMsg" style="margin:0"></span>':''))+'</div>';
 return h;}
function stModalHtml(d){if(S.ui.stOpen){var x=stById(S.ui.stOpen);if(!x){S.ui.stOpen="";return "";}return stEditorHtml(x,d);}if(S.ui.stPick)return stPickerHtml();return "";}
function renderStatusModal(d){var m=$("stModal"),b=$("stBack");if(!m)return;var h=stModalHtml(d);m.innerHTML=h;m.classList.toggle("on",!!h);b.classList.toggle("on",!!h);}
function statusTick(parts){var dmCh=false;
 function tick(list,isDm){var keep=[];list.forEach(function(x){
  if(x.m&&x.m.tick){var mx=stCap(x)||99;if(num(x.stacks,1)<mx){x.stacks=num(x.stacks,1)+1;parts.push(x.n+" worsens to ×"+x.stacks);}}
  if(x.sp){var r=spTick(x,parts);if(isDm)dmCh=true;if(r==="remove")return;spSync(x,list,null);}
  if(num(x.rounds)>0){x.rounds--;if(isDm)dmCh=true;if(x.rounds<=0){parts.push(x.n+" ended");return;}}keep.push(x);});return keep;}
 S.status=tick(S.status||[],false);var nd=tick(DMS,true);DMS.length=0;nd.forEach(function(x){DMS.push(x);});if(dmCh&&dmPush)dmPush();}
function stDecode(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function stUnlock(pass,quiet){if(!SPECIAL_ENC||!window.crypto||!crypto.subtle)return Promise.reject();var P=SPECIAL_ENC,enc=new TextEncoder();
 return crypto.subtle.importKey("raw",enc.encode(pass),"PBKDF2",false,["deriveKey"]).then(function(k){return crypto.subtle.deriveKey({name:"PBKDF2",salt:stDecode(P.salt),iterations:P.iter,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["decrypt"]);})
  .then(function(key){return crypto.subtle.decrypt({name:"AES-GCM",iv:stDecode(P.iv)},key,stDecode(P.ct));})
  .then(function(buf){SPDB=JSON.parse(new TextDecoder().decode(buf));DMU=true;try{localStorage.setItem("covenant-dm-pass",pass);}catch(e){}if(!quiet)logline("DM mode unlocked");renderAll();});}
function stAutoUnlock(){var p=null;try{p=localStorage.getItem("covenant-dm-pass");}catch(e){}if(p)stUnlock(p,true).catch(function(){});}
function statusAct(a,el,d){var id=el.getAttribute("data-id"),n=num(el.getAttribute("data-n")),x=id?stById(id):null;
 switch(a){
 case "stpick":S.ui.stPick=true;S.ui.stOpen="";S.ui.stQ="";setTimeout(function(){var q=$("stQ");if(q)q.focus();},30);return true;
 case "stclose":S.ui.stPick=false;S.ui.stOpen="";return true;
 case "stcat":S.ui.stCat=id;return true;
 case "stmore":S.ui.stMore=!S.ui.stMore;return true;
 case "stadd":x=stAdd(id);S.ui.stPick=false;S.ui.stOpen=x.id;return true;
 case "staddcl":var cd=spFind(id);if(!cd||(cd.k.indexOf("sp-")===0))return false;if(!cd.cl&&!catVis(cd))return false;
  var toDm=!!(DMU&&dmPush&&!cd.cl&&!cd.pub),cl=toDm?DMS:S.status,same=cl.filter(function(y){return y.k===cd.k;})[0];
  if(same){var cc=num(same.cap);same.stacks=cc>0?Math.min(cc,same.stacks+1):same.stacks+1;same.ap=true;spSync(same,cl,logline);logline(same.n+" ×"+same.stacks);x=same;}
  else{x=spMake(cd,{},spFind);if(!toDm){x.dm=false;x.perm={stk:true,rm:true};}spSync(x,cl,logline);cl.push(x);logline("Status: "+x.n+(cd.cls?" ("+cd.cls+")":""));}
  if(toDm&&dmPush)dmPush();S.ui.stPick=false;S.ui.stOpen=x.id;return true;
 case "staddsp":if(!DMU)return false;x=stAddSpecial(id);if(!x)return false;if(DMS.indexOf(x)>=0&&dmPush)dmPush();S.ui.stPick=false;S.ui.stOpen=x.id;return true;
 case "stopen":S.ui.stOpen=id;S.ui.stPick=false;return true;
 case "stdel":if(!x||!stCan(x,"rm"))return false;logline(x.n+" removed");stRemove(x);S.ui.stOpen="";return true;
 case "ststack":if(!x||!stCan(x,"stk"))return false;var mx=stCap(x)||99;var before=num(x.stacks,1);x.stacks=clamp(before+n,1,mx);if(n>0&&x.stacks>before)x.ap=true;
  if(x.sp){var list=DMS.indexOf(x)>=0?DMS:S.status;spSync(x,list,logline);}stTouch(x);return true;
 case "stround":if(!x||!stCan(x,"edit"))return false;x.rounds=Math.max(0,num(x.rounds)+n);stTouch(x);return true;
 case "stctr":if(!x||!stCan(x,"edit"))return false;x.ctr=num(x.ctr)+n;stTouch(x);return true;
 case "stap":if(!x||!stCan(x,"stk"))return false;x.ap=!x.ap;stTouch(x);return true;
 case "stfrz":if(!x||!DMU)return false;x.frz=!x.frz;stTouch(x);return true;
 case "stperm":if(!x||!DMU)return false;x.perm=x.perm||{};var pk=el.getAttribute("data-k");x.perm[pk]=!x.perm[pk];stTouch(x);return true;
 case "stswap":if(!x||!DMU)return false;var old=x.n;if(spSwap(x)){spSync(x,DMS.indexOf(x)>=0?DMS:S.status,null);logline(old+" ⇄ "+x.n);}stTouch(x);return true;
 case "stpct":if(!x||!stCan(x,"edit"))return false;var k=el.getAttribute("data-k");x.pct=x.pct||{};x.pct[k]=!x.pct[k];stTouch(x);return true;
 case "stturn":if(!x||!stCan(x,"edit"))return false;if(x.m.pct!=null){delete x.m.pct;x.m.dot=x.m.dot||"1d6";}else{delete x.m.dot;x.m.pct=10;}stTouch(x);return true;
 case "stfdel":if(!x||!stCan(x,"edit"))return false;var fk=el.getAttribute("data-k");if(fk==="turn"){delete x.m.dot;delete x.m.pct;}else{delete x.m[fk];var ff=ST_F.filter(function(z){return z.k===fk;})[0];if(ff&&ff.per)delete x.m[ff.per];if(x.pct)delete x.pct[fk];}stTouch(x);return true;
 case "stsetcat":if(!x||x.k!=="custom")return false;var ck=el.getAttribute("data-k");if(!STATUS_COLORS[ck])return false;x.cat=ck;return true;
 case "stsettier":if(!x||x.k!=="custom")return false;x.t=clamp(n,1,4);return true;
 case "stswapfam":var df=stDef(el.getAttribute("data-k"));if(!x||!df)return false;logline(x.n+" → "+df.n);x.k=df.k;x.n=df.n;x.t=df.t;x.m=clone(df.m||{});x.pct={};stNorm(x);x.stacks=1;return true;
 case "stdot":var dt=x&&stDot(x,d.hpMax);if(!dt)return false;takeDamage(dt.v,false);logline(x.n+": "+dt.v+" start-of-turn damage");return true;
 case "stphit":var ph=x&&stPerHit(x,d.hpMax);if(!ph)return false;takeDamage(ph.v,false);logline(x.n+": "+ph.v+" ("+ph.p+"% max HP)");return true;
 case "stunlock":var pe=$("stPass"),pm=$("stPassMsg");if(!pe||!pe.value)return false;if(pm)pm.textContent="unlocking…";
  stUnlock(pe.value).then(function(){S.ui.stCat="special";renderAll();},function(){var m2=$("stPassMsg");if(m2)m2.textContent="That passphrase didn't work.";});return false;
 case "stlock":DMU=false;SPDB=null;if(S.ui.stCat==="special")S.ui.stCat="all";try{localStorage.removeItem("covenant-dm-pass");}catch(e){}logline("DM mode locked on this device");return true;
 }return null;}
function stInput(el){var x=stById(el.getAttribute("data-st")),f=el.getAttribute("data-f");if(!x||!f)return;
 if(f!=="n"&&f!=="note"&&!stCan(x,"edit"))return;if(f==="note"&&x.dm&&!DMU)return;
 var v=readVal(el);if(el.type==="number"&&el.value==="")v=null;
 if(f.indexOf("m.")===0){var mk=f.slice(2);if(v===null||v===""||v===false){if(mk==="dot"||mk==="pct")x.m[mk]=mk==="dot"?"":0;else x.m[mk]=0;}else x.m[mk]=v;}else x[f]=v;
 stTouch(x);renderStatusSoon();}
function stAddField(el){var x=stById(el.getAttribute("data-staddf")),k=el.value;if(!x||!k||!stCan(x,"edit"))return;
 var fl=ST_FL.filter(function(z){return z.k===k;})[0];if(fl)x.m[k]=1;else if(k==="turn")x.m.dot="1d6";else x.m[k]=0;stTouch(x);renderAll();}
function renderStatusRules(){var h='<section id="r-status"><h2>Status effects <span class="sub2">Mythic Covenant Guide · tiers I to IV</span></h2><p class="note">Add any of these with <b>+ status</b> in the tracker bar. Entries marked “updates sheet” change AC, speed, saves, initiative, reactions, bonus actions, max HP or damage automatically while active. Any change can be a flat value or a percentage of the value before statuses; percentages add together.</p>';
 STATUS_CATS.forEach(function(c){h+='<h3 class="cz" style="font-size:17px;margin:16px 0 4px;color:'+STATUS_COLORS[c[0]]+'">'+ST_ICON[c[0]]+' '+c[1]+'</h3>';var fam="";
  STATUS_DB.filter(function(z){return z.cat===c[0];}).forEach(function(z){if(z.fam!==fam){fam=z.fam;h+='<h4 class="cz" style="font-size:14px;margin:10px 0 2px;color:#fff">'+esc(fam)+'</h4>';}
   h+='<div class="card" style="margin:5px 0"><h3 style="font-size:15px">'+ROMAN[z.t]+' · '+esc(z.n)+(Object.keys(z.m||{}).length?' <span class="tag veil">updates sheet</span>':'')+'</h3><ul style="font-size:14.5px;margin-top:2px">'+z.fx.map(function(f){return '<li>'+esc(f)+'</li>';}).join("")+'</ul></div>';});});
 h+='<h3 class="cz" style="font-size:17px;margin:16px 0 4px">Status mixing</h3><p class="note">Two statuses of different categories can combine. The hybrid takes the higher tier; only one mixed effect at a time.</p><table><tr><th>Combo</th><th>Hybrid</th><th>Effect</th></tr>'+STATUS_MIX.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>';}).join("")+'</table></section>';
 return h;}
/* ===================== LINKED SUPPORTS (Guide · Allies & Supports) ===================== */
var LINK_T={temp:[10,20,30,40,50,60],hit:[1,2,3,4,5,6],ac:[1,2,3,4,5,6],chance:[5,10,15,20,25,30],lim:[1,1,2,2,3,4]};
var LINK_ROLES=[["support","Support","temp HP each round · chance to heal half the damage taken"],["offense","Offense","+hit · chance to deal double damage"],["defense","Defense","+AC · chance to negate an attack"],["dodge","Dodge (Melissa)","+Dodge · chance of a complete dodge"]];
function linkIsMelissa(l){return relNameMatch(linkName(l),"Melissa");}
function linkRolesFor(l){return LINK_ROLES.filter(function(r){return r[0]!=="dodge"||(l&&linkIsMelissa(l));});}
function linkTier(l){return clamp(num(l.tier),0,5);}
function linkName(l){return l.name||"Ally";}
function linkAgg(){var g={ac:0,hit:0,shield:0,dodge:0};(S.links||[]).forEach(function(l){var t=linkTier(l),sg=l.incap?-1:1;
  if(l.role==="defense")g.ac+=sg*LINK_T.ac[t];if(l.role==="dodge")g.dodge+=sg*LINK_T.ac[t];if(l.role==="offense")g.hit+=sg*LINK_T.hit[t];if(l.role==="support"&&!l.incap)g.shield+=LINK_T.temp[t];});return g;}
function linkRefresh(why){var g=linkAgg();S.linkShield=g.shield;(S.links||[]).forEach(function(l){l.used=0;});if(g.shield&&why)logline("Linked Support: "+g.shield+" link temp HP ("+why+")");}
function linkOnDamage(n){if(!(S.links||[]).length||n<=0)return;S.linkLast=n;var parts=[];
 S.links.forEach(function(l){if(l.incap||!num(l.hpMax))return;l.hp=Math.max(0,num(l.hp)-n);parts.push(linkName(l)+" −"+n+(l.hp<=0?"":" ("+l.hp+" left)"));
  if(l.hp<=0)linkIncap(l,parts);});
 if(parts.length)logline("Linked: "+parts.join(", "));}
function linkIncap(l,parts){if(l.incap)return;l.incap=true;var t=linkTier(l);
 if(l.role==="support"&&!l.pen){l.pen=true;var v=LINK_T.temp[t];S.hp.cur=Math.max(0,num(S.hp.cur)-v);parts.push(linkName(l)+" incapacitated · −"+v+" HP");}
 else parts.push(linkName(l)+" incapacitated · bonus reverses ("+(l.role==="defense"?"−"+LINK_T.ac[t]+" AC":l.role==="dodge"?"−"+LINK_T.ac[t]+" Dodge":"−"+LINK_T.hit[t]+" hit")+")");
 S.linkShield=linkAgg().shield<num(S.linkShield)?linkAgg().shield:num(S.linkShield);}
function renderLinks(d){var L=S.links||[],act=L.filter(function(l){return !l.incap;}).length,lim=num(S.linkLimit,1),g=linkAgg();
 var h='<section id="links"><h2>Linked Supports <span class="sub2">paired before combat · limit '+lim+' set by the DM</span></h2>';
 h+='<div class="row" style="margin-bottom:8px"><span class="lbl" style="margin:0">Limit</span><button class="btn sm" data-a="linklim" data-n="-1">−</button><b class="cz" style="font-size:16px;color:#fff">'+lim+'</b><button class="btn sm" data-a="linklim" data-n="1">+</button>'+
  (g.ac?'<span class="chip'+(g.ac<0?' bad':' ok')+'">AC '+sgn(g.ac)+'</span>':'')+(g.hit?'<span class="chip'+(g.hit<0?' bad':' ok')+'">to hit '+sgn(g.hit)+'</span>':'')+(g.dodge?'<span class="chip'+(g.dodge<0?' bad':' ok')+'">Dodge '+sgn(g.dodge)+'</span>':'')+(num(S.linkShield)?'<span class="chip ok">link temp HP '+num(S.linkShield)+'</span>':'')+'<span class="sub" style="margin:0">applied automatically · link temp HP refreshes each round</span></div>';
 if(!L.length)h+='<div class="empty">No Linked Support yet. Pair an ally below before combat.</div>';
 h+='<div class="grid2">';
 L.forEach(function(l){var t=linkTier(l),T=TIERS[t],role=l.role||"support",ch=LINK_T.chance[t],lm=LINK_T.lim[t],left=Math.max(0,lm-num(l.used));
  var eff=role==="support"?"+"+LINK_T.temp[t]+" temp HP each round":role==="offense"?"+"+LINK_T.hit[t]+" to hit":role==="dodge"?"+"+LINK_T.ac[t]+" to Dodge":"+"+LINK_T.ac[t]+" AC";
  var pl=role==="support"?"heal half of the last hit ("+Math.floor(num(S.linkLast)/2)+")":role==="offense"?"double damage on this hit":role==="dodge"?"completely dodge this attack":"negate this attack";
  h+='<div class="card link'+(l.incap?' incap':'')+'" style="margin:0"><div class="row" style="justify-content:space-between"><div><b class="cz" style="font-size:16px;color:#fff">'+esc(linkName(l))+'</b> <span class="tierb r-'+T+'" style="width:28px;height:24px;font-size:14px">'+T+'</span>'+' <select class="sel" data-link="'+l.id+'" data-f="tier" title="Support tier" aria-label="Support tier">'+TIERS.map(function(x,i){return '<option value="'+i+'"'+(i===t?' selected':'')+'>'+x+'</option>';}).join("")+'</select></div>'+
   (l.incap?'<span class="chip bad">incapacitated</span>':'')+'</div>';
  h+='<div class="row" style="margin:6px 0">'+linkRolesFor(l).map(function(r){return '<button class="chip'+(role===r[0]?' on':'')+'" data-a="linkrole" data-id="'+l.id+'" data-k="'+r[0]+'" title="'+esc(r[2])+'"'+(l.incap?' disabled':'')+'>'+r[1]+'</button>';}).join("")+'</div>';
  h+='<div class="sub" style="margin:0 0 6px">'+(l.incap?'<b style="color:#ffb3ba">Reversed:</b> '+(role==="support"?"−"+LINK_T.temp[t]+" HP (taken once)":role==="offense"?"−"+LINK_T.hit[t]+" to hit":role==="dodge"?"−"+LINK_T.ac[t]+" to Dodge":"−"+LINK_T.ac[t]+" AC")+' · out until a rest':'<b style="color:#bff3ea">'+eff+'</b> · '+ch+'% chance, '+lm+'×/round')+'</div>';
  if(!l.incap)h+='<div class="row"><button class="btn sm pri" data-a="linkroll" data-id="'+l.id+'"'+(left?'':' disabled')+' title="Roll the '+ch+'% chance">Roll '+ch+'%: '+pl+'</button><span class="sub" style="margin:0">'+left+'/'+lm+' left this round</span></div>';
  h+='<div class="row" style="margin-top:6px"><span class="lbl" style="margin:0">Their HP</span><input class="num w60" type="number" data-link="'+l.id+'" data-f="hp" value="'+(l.hp==null?"":l.hp)+'" placeholder="–"><span class="sl">/</span><input class="num w60" type="number" data-link="'+l.id+'" data-f="hpMax" value="'+(l.hpMax==null?"":l.hpMax)+'" placeholder="max"><span class="sub" style="margin:0">takes the damage you take · not your healing</span></div>';
  h+='<div class="row" style="margin-top:6px">'+
   (l.incap?'<span class="sub" style="margin:0">can\'t be swapped until a rest</span>':'<button class="btn sm dgr" data-a="linkdel" data-id="'+l.id+'">unlink</button>')+'</div></div>';});
 h+='</div>';
 h+='<div class="form" style="margin-top:10px"><div class="fld"><span class="lbl">Ally</span><input type="text" id="linkName" placeholder="ally name"></div><div class="fld"><span class="lbl">Support tier</span><select class="sel" id="linkTierIn">'+TIERS.map(function(x,i){return '<option value="'+i+'">'+x+'</option>';}).join("")+'</select></div><div class="fld"><span class="lbl">Role</span><select class="sel" id="linkRole">'+LINK_ROLES.map(function(r){return '<option value="'+r[0]+'">'+(r[0]==="dodge"?"Dodge (Melissa only)":r[1])+'</option>';}).join("")+'</select></div>'+
  '<button class="btn" data-a="linkadd"'+(act>=lim?' disabled title="At the Linked Support limit"':'')+'>Link ally</button></div>';
 h+='<details class="note" style="margin-top:8px"><summary>Rules</summary><table><tr><th>Tier</th><th>Support (+temp HP)</th><th>Offense (+hit)</th><th>Defense (+AC)</th><th>Chance</th><th>Limit / round</th></tr>'+[5,4,3,2,1,0].map(function(i){return '<tr><td>'+TIERS[i]+'</td><td>+'+LINK_T.temp[i]+'</td><td>+'+LINK_T.hit[i]+'</td><td>+'+LINK_T.ac[i]+'</td><td>'+LINK_T.chance[i]+'%</td><td>'+LINK_T.lim[i]+'</td></tr>';}).join("")+'</table>'+
  '<p><b>Melissa</b> as a Linked Support can take the <b>Dodge</b> role: the Defense column bonus goes to Dodge instead of AC, and the same chance gives a complete dodge (the attack misses entirely).</p><p>When you take damage, your Linked Support takes it too; your healing doesn\'t heal them. They can\'t use Battalions or move on their own. If incapacitated they\'re unusable for the rest of combat, can\'t be swapped until a rest spot, and the bonus reverses into a penalty. They can\'t die unless the situation demands it.</p></details></section>';
 return h;}
function linkAct(a,el,d){var id=el.getAttribute("data-id"),n=num(el.getAttribute("data-n")),l=id?(S.links||[]).filter(function(x){return x.id===id;})[0]:null;
 switch(a){
 case "linklim":S.linkLimit=Math.max(0,num(S.linkLimit,1)+n);return true;
 case "linkadd":var nm=val("linkName").trim(),ro=($("linkRole")||{}).value||"support";
  if((S.links||[]).filter(function(x){return !x.incap;}).length>=num(S.linkLimit,1)){flash("At the Linked Support limit");return false;}
  if(!nm){flash("Type the ally's name first");return false;}
  if(ro==="dodge"&&!relNameMatch(nm,"Melissa")){flash("The Dodge role is Melissa's special");return false;}
  var nl={id:uid("lk"),relId:"",name:nm,tier:clamp(num(val("linkTierIn")),0,5),role:ro,hp:null,hpMax:null,incap:false,pen:false,used:0,pip:false};
  S.links.push(nl);if(ro==="support"&&S.combat&&S.combat.on)S.linkShield=linkAgg().shield;logline("Linked Support: "+linkName(nl)+" ("+ro+")");return true;
 case "linkdel":if(!l||l.incap)return false;S.links=S.links.filter(function(x){return x!==l;});S.linkShield=Math.min(num(S.linkShield),linkAgg().shield);logline("Unlinked "+linkName(l));return true;
 case "linkrole":if(!l||l.incap)return false;if(el.getAttribute("data-k")==="dodge"&&!linkIsMelissa(l))return false;l.role=el.getAttribute("data-k");S.linkShield=Math.min(num(S.linkShield),linkAgg().shield);return true;
 case "linkroll":if(!l||l.incap)return false;var t=linkTier(l),lm=LINK_T.lim[t];if(num(l.used)>=lm)return false;l.used=num(l.used)+1;
  var r=1+Math.floor(Math.random()*100),ok=r<=LINK_T.chance[t],nm2=linkName(l);
  if(!ok){logline(nm2+": rolled "+r+" vs "+LINK_T.chance[t]+"% · no effect");flash("No effect ("+r+")");return true;}
  if(l.role==="support"){var hv=Math.floor(num(S.linkLast)/2);if(hv>0)heal(hv);logline(nm2+": rolled "+r+" · heals half of the last hit (+"+hv+")");flash("Healed "+hv);}
  else if(l.role==="offense"){logline(nm2+": rolled "+r+" · DOUBLE DAMAGE on this hit");flash("Double damage!");}
  else if(l.role==="dodge"){logline(nm2+": rolled "+r+" · COMPLETE DODGE: the attack misses entirely");flash("Complete dodge!");}
  else{logline(nm2+": rolled "+r+" · the attack is NEGATED");flash("Attack negated!");}
  return true;
 }return null;}
function linkInput(el){var l=(S.links||[]).filter(function(x){return x.id===el.getAttribute("data-link");})[0],f=el.getAttribute("data-f");if(!l)return;
 if(f==="tier")l.tier=clamp(num(el.value),0,5);else if(f==="hp"||f==="hpMax"){l[f]=el.value===""?null:Math.max(0,num(el.value));if(f==="hpMax"&&l.hp==null&&l.hpMax!=null)l.hp=l.hpMax;if(f==="hp"&&l.hp!=null&&l.hp<=0&&num(l.hpMax)>0){var p=[];linkIncap(l,p);logline(p.join(", "));}}
 save();}

/* ===================== THE PORTER & TRADING (patch notes) =====================
   The Pack is shared by the whole party: it lives in one cloud document (campaigns/{id}/shared/pack) that every sheet
   reads. Items handed to another character travel through that document's inbox and land in their storage. */
var PACK_OK={consumable:1,weapon:1,accessory:1,material:1,resource:1,other:1,key:1};
var PK=null,packRef=null,packOnline=false,packMe=null;
function packDM(){return /\/dm\//.test(String(location.pathname||""));}
function packBlank(){return {size:6,slots:[],sealed:false,commander:null,dropped:[],inbox:{},roster:{}};}
function packGet(){var p=packOnline?(PK||packBlank()):(S.packLocal||(S.packLocal=packBlank()));p.slots=p.slots||[];p.dropped=p.dropped||[];p.inbox=p.inbox||{};p.roster=p.roster||{};p.size=Math.max(6,num(p.size,6));while(p.slots.length<p.size)p.slots.push(null);return p;}
function packWrite(fn){var p=clone(packGet());fn(p);if(packOnline&&packRef){PK=p;packRef.set(JSON.parse(JSON.stringify(p))).catch(function(){flash("Couldn't reach the shared Pack");});}else{S.packLocal=p;}save();}
function porterBat(){return (S.bats||[]).filter(function(b){return b.porter;})[0]||null;}
function isCommander(){var b=porterBat();return !!(b&&b.on);}
function porterLive(){var b=porterBat();return !!(b&&b.on&&num(b.end)>0&&num(S.hp.cur)>0);}
function packItemLabel(it){return esc(it.name||"Item")+' <span class="sub2">'+esc(CATN[it.cat]||it.cat||"")+'</span>';}
function packCanStow(it){return !!PACK_OK[it.cat]&&!/^(head|armor|legs|feet)$/.test(it.loc||"");}
function packStow(it,how){if(packOnline)HIST.barrier=true;var p=packGet(),idx=p.slots.indexOf(null);if(idx<0){flash("The Pack is full");return false;}
 var one=num(it.qty,1)>1?splitOne(it):it;var copy=clone(one);delete copy.hand;copy.loc="pack";S.items.splice(S.items.indexOf(one),1);
 packWrite(function(q){var i=q.slots.indexOf(null);q.slots[i]=copy;});logline("Stowed "+copy.name+" in the Pack ("+how+")");return true;}
function packTake(idx,how){if(packOnline)HIST.barrier=true;var p=packGet(),it=p.slots[idx];if(!it)return false;var mine=mkItem(clone(it));mine.id=uid("i");mine.loc="storage";mine.qty=1;mine.hand=true;
 packWrite(function(q){q.slots[idx]=null;});S.items.push(mine);logline("Took "+mine.name+" from the Pack ("+how+")");return true;}
function packSend(item,to,from,opts){if(packOnline)HIST.barrier=true;opts=opts||{};var copy=clone(item);delete copy.hand;copy.loc="storage";
 packWrite(function(q){(q.inbox[to]=q.inbox[to]||[]).push({item:copy,from:from,why:opts.why||"",charge:!!opts.charge});});}
function packIngest(){if(!packOnline||!PK||!packMe)return;var box=(PK.inbox||{})[packMe];if(!box||!box.length)return;
 HIST.u=[];HIST.r=[]; /* the item now lives here and nowhere else, so older steps can no longer be undone safely */
 var got=[];box.forEach(function(e){var it=mkItem(clone(e.item));it.id=uid("i");it.loc="storage";it.qty=1;it.hand=true;S.items.push(it);got.push(it.name+(e.from?" from "+e.from:""));
  if(e.charge&&S.eco.bon){S.eco.bon.left=Math.max(0,S.eco.bon.left-1);got[got.length-1]+=" (your bonus action)";}});
 logline("Received "+got.join(", "));flash("Received "+got.length+" item"+(got.length>1?"s":""));
 packWrite(function(q){q.inbox[packMe]=[];});}
function packAutoSeal(){var p=packGet();if(!isCommander()||p.sealed)return;var b=porterBat();
 if(num(b.end)<=0||num(S.hp.cur)<=0){packWrite(function(q){q.sealed=true;});logline("The Pack is sealed ("+(num(b.end)<=0?"Porter Routed":"commander at 0 HP")+")");}}
function packSpend(kind){var e=S.eco[kind];if(e&&e.left<1&&!window.confirm("No "+(kind==="bon"?"Bonus Action":kind==="rx"?"Dynamic Reaction":"Action")+" left. Do it anyway?"))return false;if(e)e.left=Math.max(0,e.left-1);return true;}
function packOthers(){var p=packGet(),r=p.roster||{};return Object.keys(r).filter(function(k){return k!==packMe;}).map(function(k){return {id:k,name:r[k].name||k};});}
function renderPack(d){var p=packGet(),cmd=p.commander,me=isCommander(),live=porterLive(),load=!!S.ui.packLoad,sealed=!!p.sealed,used=!!(S.porterUse||{}).convoy;
 var h='<section id="pack"><h2>The Pack &amp; Trading <span class="sub2">'+(packOnline?'shared by the party':'this device only · cloud sync is off')+'</span></h2>';
 h+='<div class="row" style="margin-bottom:8px">'+(cmd?'<span class="chip'+(sealed?' bad':' ok')+'">Convoy: '+esc(cmd.name)+(me?' (you)':'')+'</span>':'<span class="chip">No Porter deployed</span>')+(sealed?'<span class="chip bad">Sealed</span>':'')+
  '<button class="chip'+(load?' on':'')+'" data-a="packload" title="Pre-combat equipment swap: load and unload without spending actions">Loading phase</button>'+
  (!me&&cmd&&!load?'<label class="sub" style="margin:0"><input type="checkbox" data-b="ui.packAdj"'+(S.ui.packAdj?' checked':'')+'> adjacent to '+esc(cmd.name)+' (Supply Hub)</label>':'')+
  (me?'<span class="sub" style="margin:0">Convoy Access: '+(used?'used this turn':'1 free take or stow this turn')+'</span>':'')+'</div>';
 var canUse=!sealed&&(load||(me&&live&&!used)||(!me&&cmd&&S.ui.packAdj));
 h+='<div class="packgrid">';
 p.slots.slice(0,p.size).forEach(function(it,i){h+='<div class="pslot'+(it?'':' empty')+'"><span class="lbl" style="margin:0">'+(i+1)+'</span>'+(it?'<div class="pit">'+packItemLabel(it)+'</div><button class="btn sm" data-a="packtake" data-n="'+i+'"'+(canUse?'':' disabled')+'>take</button>'+(me&&live&&!sealed?'<button class="btn sm" data-a="packresup" data-n="'+i+'" title="Resupply gambit: send to an ally within 30 ft">resupply</button>':''):'<div class="pit sub">empty</div>')+'</div>';});
 h+='</div>';
 if(me)h+='<div class="row" style="margin-top:6px"><span class="lbl" style="margin:0">Pack slots</span><button class="btn sm" data-a="packsize" data-n="-1">−</button><b>'+p.size+'</b><button class="btn sm" data-a="packsize" data-n="1">+</button>'+
  '<select class="sel" id="packTo" data-b="ui.pkTo" title="Resupply target"><option value="">resupply to…</option>'+packOthers().map(function(o){return '<option value="'+esc(o.id)+'"'+(S.ui.pkTo===o.id?' selected':'')+'>'+esc(o.name)+'</option>';}).join("")+'</select><button class="btn sm" data-a="packcrit"'+(p.slots.some(Boolean)?'':' disabled')+' title="When you take a critical hit, one random Pack item falls next to you">took a crit: drop an item</button>'+(sealed?'<button class="btn sm" data-a="packunseal"'+(live?'':' disabled')+'>unseal</button>':'')+'</div>';
 var stowable=S.items.filter(packCanStow);
 h+='<div class="row" style="margin-top:8px"><select class="sel" id="packStowSel" data-b="ui.pkStow"><option value="">— stow one of your items —</option>'+stowable.map(function(it){return '<option value="'+it.id+'"'+(S.ui.pkStow===it.id?' selected':'')+'>'+esc(it.name)+(num(it.qty,1)>1?' ×'+it.qty:'')+(SLOTCAT[it.loc]?' (equipped)':'')+(it.hand?' · moved this round':'')+'</option>';}).join("")+'</select><button class="btn sm" data-a="packstow"'+(canUse&&p.slots.indexOf(null)>=0?'':' disabled')+'>stow</button>'+
  '<span class="sub" style="margin:0">'+(sealed?'sealed: no access':load?'loading: free':me?'Convoy Access: free, once per turn':cmd?'Supply Hub: bonus action, adjacent to '+esc(cmd.name):'deploy a Porter to use the Pack in combat')+'</span></div>';
 if(p.dropped.length){h+='<div class="card" style="margin:8px 0;border-color:#d8434f88"><b class="cz" style="color:#ffb3ba">On the ground</b>';
  p.dropped.forEach(function(it,i){h+='<div class="row" style="margin-top:4px"><span>'+packItemLabel(it)+'</span><button class="btn sm" data-a="packpick" data-n="'+i+'" title="Pick it up as a reaction">pick up (reaction)</button><button class="btn sm dgr" data-a="packlost" data-n="'+i+'">an enemy took it</button></div>';});h+='</div>';}
 /* trading */
 var others=packOthers(),mine=S.items.filter(function(it){return !/^(head|armor|legs|feet)$/.test(it.loc||"");});
 h+='<h4 class="cz" style="margin-top:12px;font-size:14px;color:var(--gold)">Trade <span class="sub2">bonus action · adjacent, willing ally · the receiver spends nothing</span></h4>';
 if(!packOnline)h+='<p class="sub">Trading between sheets needs cloud sync.</p>';
 else{h+='<div class="form"><div class="fld"><span class="lbl">Give</span><select class="sel" id="trItem" data-b="ui.pkTrItem"><option value="">— item —</option>'+mine.map(function(it){return '<option value="'+it.id+'"'+(S.ui.pkTrItem===it.id?' selected':'')+'>'+esc(it.name)+(num(it.qty,1)>1?' ×'+it.qty:'')+(it.hand?' · moved this round':'')+'</option>';}).join("")+'</select></div>'+
  '<div class="fld"><span class="lbl">To</span><select class="sel" id="trTo" data-b="ui.pkTrTo"><option value="">— ally —</option>'+others.map(function(o){return '<option value="'+esc(o.id)+'"'+(S.ui.pkTrTo===o.id?' selected':'')+'>'+esc(o.name)+'</option>';}).join("")+'</select></div>'+
  '<div class="fld"><span class="lbl">Who spends the bonus action</span><select class="sel" id="trCost" data-b="ui.pkTrCost">'+[["me","I do (I give)"],["them","They do (they take it)"],["none","Nobody (finishing a swap)"]].map(function(o){return '<option value="'+o[0]+'"'+((S.ui.pkTrCost||"me")===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join("")+'</select></div>'+
  '<button class="btn" data-a="trgive">Trade</button></div>';
  if(!others.length)h+='<p class="sub">Allies appear here once their sheet has been opened with sync on.</p>';}
 var w1=slotItem("w1"),w2=slotItem("w2");
 h+='<div class="row" style="margin-top:8px"><button class="btn sm" data-a="wswap"'+((w1||w2)&&!(w1&&w1.twoSlot)?'':' disabled')+'>⇄ Weapon swap</button><span class="sub" style="margin:0">free object interaction · swaps your two weapon slots'+(w1&&w1.twoSlot?' (a two-slot weapon fills both)':(w1||w2?' ('+esc(w1?w1.name:'empty')+' ⇄ '+esc(w2?w2.name:'empty')+')':''))+'</span></div>';
 h+='<details class="note" style="margin-top:8px"><summary>Rules</summary><ul style="font-size:15px">'+
  '<li><b>The Porter</b> is a support battalion: a character can take it instead of a normal battalion, with no Deploy Bonus. Only one Porter per combat. The Pack is loaded during the pre-combat equipment swap.</li>'+
  '<li><b>The Pack:</b> 6+ shared slots, no stacking. Consumables, weapons, accessories, and loose items or resources.</li>'+
  '<li><b>Convoy Access</b> (commander): once per turn, take or stow 1 Pack item as a free interaction. <b>Supply Hub:</b> allies adjacent to the commander may take or stow 1 Pack item as a Bonus Action.</li>'+
  '<li><b>Pack Sealed:</b> when the Porter is Routed or the commander drops to 0 HP, the Pack is sealed. Nothing is lost, but whenever the commander takes a critical hit, 1 random item falls adjacent; an ally or enemy can pick it up as a reaction.</li>'+
  '<li><b>Resupply</b> (Porter gambit, Bonus Action): send 1 Pack item to an ally within 30 ft of the commander.</li>'+
  '<li><b>Trade</b> (everyone, Bonus Action): give, take, or swap 1 item with an adjacent, willing ally; the receiver spends nothing. <b>Weapon Swap:</b> free object interaction between your own 2 weapon slots.</li>'+
  '<li>Each item can change hands only once per round. Using an item still costs its normal action. Reactions are never used for trading.</li></ul></details></section>';
 return h;}
function packAct(a,el,d){var n=num(el.getAttribute("data-n")),p=packGet(),me=isCommander(),load=!!S.ui.packLoad;
 S.porterUse=S.porterUse||{};
 function access(){if(p.sealed){flash("The Pack is sealed");return null;}if(load)return "loading";
  if(me){if(!porterLive()){flash("Your Porter can't reach the Pack right now");return null;}if(S.porterUse.convoy){flash("Convoy Access already used this turn");return null;}S.porterUse.convoy=true;return "Convoy Access";}
  if(!p.commander){flash("No Porter is deployed");return null;}if(!S.ui.packAdj){flash("You need to be adjacent to "+p.commander.name);return null;}
  if(!packSpend("bon"))return null;return "Supply Hub, bonus action";}
 switch(a){
 case "packload":S.ui.packLoad=!S.ui.packLoad;return true;
 case "packtake":if(!p.slots[n])return false;var how=access();if(!how)return false;packTake(n,how);return true;
 case "packstow":var it=itemById(val("packStowSel"));if(!it){flash("Pick an item to stow");return false;}if(!packCanStow(it)){flash("Armor can't go in the Pack");return false;}
  if(it.hand&&!load&&!window.confirm(it.name+" already changed hands this round. Stow it anyway?"))return false;
  if(p.slots.indexOf(null)<0){flash("The Pack is full");return false;}var how2=access();if(!how2)return false;packStow(it,how2);S.ui.pkStow="";return true;
 case "packsize":if(!me)return false;packWrite(function(q){q.size=Math.max(6,num(q.size,6)+n);if(q.slots.length>q.size&&!q.slots.slice(q.size).some(Boolean))q.slots.length=q.size;});return true;
 case "packcrit":if(!me)return false;var full=[];p.slots.forEach(function(x,i){if(x)full.push(i);});if(!full.length)return false;var k=full[Math.floor(Math.random()*full.length)],nm=p.slots[k].name;
  packWrite(function(q){q.dropped.push(q.slots[k]);q.slots[k]=null;});logline("Critical hit: "+nm+" fell from the Pack next to you");return true;
 case "packunseal":if(!me||!porterLive())return false;packWrite(function(q){q.sealed=false;});logline("The Pack is unsealed");return true;
 case "packpick":var dr=p.dropped[n];if(!dr)return false;if(!packSpend("rx"))return false;var mine=mkItem(clone(dr));mine.id=uid("i");mine.loc="storage";mine.qty=1;mine.hand=true;
  packWrite(function(q){q.dropped.splice(n,1);});S.items.push(mine);logline("Picked up "+mine.name+" (reaction)");return true;
 case "packlost":var dl=p.dropped[n];if(!dl||!window.confirm("Mark "+dl.name+" as taken by an enemy? It leaves the Pack for good."))return false;packWrite(function(q){q.dropped.splice(n,1);});logline(dl.name+" was taken by an enemy");return true;
 case "packresup":if(!me||!porterLive()||p.sealed)return false;var pb=porterBat(),src=p.slots[n];if(!src)return false;
  if(num(pb.ch)<1&&!window.confirm("No gambit charges left. Resupply anyway?"))return false;var others=packOthers();
  if(!others.length){flash("No allies on the roster yet");return false;}
  var tid=val("packTo"),oi=-1;others.forEach(function(o,i){if(o.id===tid)oi=i;});if(oi<0){flash("Choose who to resupply first");return false;}
  if(!packSpend("bon"))return false;pb.ch=Math.max(0,num(pb.ch)-1);
  packWrite(function(q){var x=q.slots[n];q.slots[n]=null;(q.inbox[others[oi].id]=q.inbox[others[oi].id]||[]).push({item:x,from:(C.name||"")+"'s Porter",why:"Resupply",charge:false});});
  logline(pb.name+": Resupply sent "+src.name+" to "+others[oi].name);return true;
 case "trgive":var ti=itemById(val("trItem")),to=val("trTo"),cost=val("trCost")||"me";if(!ti||!to){flash("Pick an item and an ally");return false;}
  if(ti.hand&&!window.confirm(ti.name+" already changed hands this round. Trade it anyway?"))return false;
  if(cost==="me"&&!packSpend("bon"))return false;var one=num(ti.qty,1)>1?splitOne(ti):ti;var nmT=one.name,whoN=(packGet().roster[to]||{}).name||to;
  packSend(one,to,C.name||"",{why:"Trade",charge:cost==="them"});S.items.splice(S.items.indexOf(one),1);S.ui.pkTrItem="";logline("Traded "+nmT+" to "+whoN+(cost==="me"?" (your bonus action)":cost==="them"?" (their bonus action)":" (completes a swap)"));return true;
 case "wswap":var a1=slotItem("w1"),a2=slotItem("w2");if(a1&&a1.twoSlot)return false;if(a1)a1.loc="w2";if(a2)a2.loc="w1";logline("Weapon swap: "+(a2?a2.name:"empty")+" ⇄ "+(a1?a1.name:"empty"));return true;
 case "porteradd":if(porterBat()){flash("You already have a Porter");return false;}
  S.bats.push(mkBat({id:uid("bt"),name:"The Porter",tier:"Bronze",porter:true,dep:{hit:0,ac:0,save:"wis",sv:0},gambits:[{id:uid("g"),name:"Resupply",type:"support",cost:0,range:"30 ft of the commander",area:"",dmg:"",desc:"The Porter sends 1 Pack item to an ally within 30 ft of the Commander. Use the resupply button on a Pack slot (Turn tab)."}]}));logline("Added the Porter");return true;
 }return null;}
function packDeployHook(b){if(!b||!b.porter)return true;var p=packGet();
 if(b.on){if(p.commander&&p.commander.id!==C.id&&!window.confirm(p.commander.name+" already has the Porter deployed. Only one Porter per combat. Deploy anyway?")){b.on=false;return false;}
  packWrite(function(q){q.commander={id:C.id,name:C.name||C.id};});}
 else if(p.commander&&p.commander.id===C.id)packWrite(function(q){q.commander=null;});return true;}
/* Relationships are tracked in Foundry. The old saved values (S.rels and shared/rels) are left untouched: nothing here shows or edits them. */
function relNameMatch(a,b){a=String(a||"").toLowerCase().trim();b=String(b||"").toLowerCase().trim();if(!a||!b)return false;return a===b||a.split(/\s+/)[0]===b.split(/\s+/)[0];}

/* ===================== TO-HIT: weapon attack modifiers =====================
   Each attack's to-hit = ability mod + PB (if proficient) + named bonuses (upgrades, base, weapon XP…) + adjustment
   + active statuses (to hit) + Linked Supports + deployed battalion. A weapon rank of C+ adds +1 on its own unless a
   bonus already covers weapon XP. An attack can have modes (e.g. a shield donned/undonned), each with its own stat,
   proficiency and bonuses. Rows: equipped weapons, Unarmed, Spell attack, and custom attacks. */
var HIT_STATS=[["str","STR"],["dex","DEX"],["con","CON"],["int","INT"],["wis","WIS"],["cha","CHA"],["best","Best of STR/DEX"],["none","No stat (flat)"]];
function hitState(){if(!S.hit||typeof S.hit!=="object")S.hit={};var H=S.hit;if(!H.un)H.un={};if(!H.sp)H.sp={};if(!Array.isArray(H.list))H.list=[];
 var seed=C.hitSeed||{};if(!H.seeded&&Array.isArray(seed.attacks)){seed.attacks.forEach(function(a){if(!H.list.some(function(x){return x.name===a.name;}))H.list.push(hitFromSeed(a,{id:uid("ha"),name:a.name,dmg:a.dmg||""}));});H.seeded=true;}
 return H;}
function hitFromSeed(sd,base){var o=base||{};if(sd.stat)o.stat=sd.stat;if(sd.prof!=null)o.prof=sd.prof;o.bonuses=(sd.bonuses||[]).map(function(b){return {n:b[0],v:b[1]};});
 if(sd.modes)o.modes=sd.modes.map(function(m){return {n:m.n,stat:m.stat||"",prof:m.prof!=null?m.prof:true,bonuses:(m.bonuses||[]).map(function(b){return {n:b[0],v:b[1]};})};});o.mode=0;o.adj=0;return o;}
function hitItemState(it){if(!it.hit||typeof it.hit!=="object"){var sd=((C.hitSeed||{}).weapons||{})[it.name];
  it.hit=sd?hitFromSeed(sd,{}):{stat:it.hitStat||"",prof:it.hitProf==null?null:!!it.hitProf,bonuses:num(it.hitItem)?[{n:"Item",v:num(it.hitItem)}]:[],adj:num(it.hitAdj)};}
 if(!Array.isArray(it.hit.bonuses))it.hit.bonuses=[];return it.hit;}
function hitClassStat(){var cl=(S.classes||[]).map(function(c){return String(c.name||"").toLowerCase();}).join(" | ");
 if(C.atkStat)return C.atkStat;if(/hexblade/.test(cl))return "cha";if(/infusionsmith/.test(cl))return "int";if(/monk/.test(cl))return "best";return "";}
function hitTypeStat(t){t=String(t||"").toLowerCase();return /bow|crossbow|dagger|rapier|sling|dart|claw|fan|whip|card|thrown|finesse/.test(t)?"dex":"str";}
function hitListed(it){var m=/^\s*\+?\s*(-?\d+)/.exec(String(it.atk||""));return m?num(m[1]):null;}
function hitStatAuto(it,d){/* listed to-hit that one stat explains → dmg expression stat → class → weapon type */
 var rk=hitRankBonus(it),L=hitListed(it);
 if(L!=null){var hits=["str","dex","con","int","wis","cha"].filter(function(k){return d.mod[k]+d.pb+rk===L;});if(hits.length===1)return hits[0];}
 var m=/[+\-]\s*(str|dex|con|int|wis|cha)\b/i.exec(String(it.dmg||"")+" "+String(it.atk||""));if(m)return m[1].toLowerCase();
 return hitClassStat()||hitTypeStat(it.weaponType||it.name);}
function hitModOf(stat,d){if(stat==="none")return null;if(stat==="best")return Math.max(d.mod.str,d.mod.dex);return num(d.mod[stat]);}
function hitRankBonus(it){var row=wRow(it);return row&&wMeets(it)&&rankIdx(row)>=2?1:0;}
function hitProfDefault(it){if(it&&!wMeets(it))return false;var row=wRow(it);return row?!row.unprof:true;}
function hitStatusParts(d){var out=[];(d.stat.hits||[]).forEach(function(h){out.push({n:h.n,v:num(h.v),note:h.note});});
 if(num((d.link||{}).hit))out.push({n:"Linked Support",v:num(d.link.hit)});if(num(d.batHit))out.push({n:d.bat?d.bat.name:"Battalion",v:num(d.batHit)});return out;}
function hitCalc(o,d){var parts=[],m=hitModOf(o.stat,d);
 if(m!=null)parts.push({n:(o.stat==="best"?(d.mod.str>=d.mod.dex?"STR":"DEX"):String(o.stat).toUpperCase()),v:m,k:"stat"});
 if(o.prof)parts.push({n:"PB",v:d.pb,k:"pb"});
 var covers=(o.bonuses||[]).some(function(b){return /xp|rank/i.test(b.n||"");});if(num(o.rank)&&!covers)parts.push({n:"Rank C+",v:num(o.rank),k:"rank"});
 (o.bonuses||[]).forEach(function(b){if(num(b.v))parts.push({n:b.n||"Bonus",v:num(b.v),k:"item"});});
 if(o.kind==="it"&&o.prof&&traitOn("Weapon Sense"))parts.push({n:"Weapon Sense",v:2,k:"item"});
 if(num(o.adj))parts.push({n:"Adjust",v:num(o.adj),k:"adj"});
 hitStatusParts(d).forEach(function(x){parts.push({n:x.n,v:x.v,k:"status",note:x.note});});
 var t=0;parts.forEach(function(p){t+=p.v;});return {total:t,parts:parts};}
/* resolve an edit object E (weapon it.hit, H.un, H.sp, H.list[i]) into the row's effective values */
function hitResolve(r,E,autoStat,profDef){var mi=Array.isArray(E.modes)&&E.modes.length?Math.min(E.modes.length-1,Math.max(0,num(E.mode))):-1,M=mi>=0?E.modes[mi]:E;
 r.modes=mi>=0?E.modes.map(function(m){return m.n;}):null;r.mode=mi;r.pre=(mi>=0?"modes."+mi+".":"");
 r.auto=!M.stat;r.stat=M.stat||autoStat;r.prof=M.prof==null?profDef:!!M.prof;r.bonuses=Array.isArray(M.bonuses)?M.bonuses:(M.bonuses=[]);r.adj=num(E.adj);return r;}
function hitRows(d){d=d||compute();var H=hitState(),rows=[],cls=(S.classes||[]).map(function(c){return c.name;}).join(" ");
 equipped().forEach(function(it){if(it.cat!=="weapon")return;var E=hitItemState(it);
  var hr=hitResolve({kind:"it",id:it.id,name:it.name||"Weapon",sub:it.weaponType||"",rank:hitRankBonus(it),listed:hitListed(it),dmg:exprFrom(it.dmg)},E,hitStatAuto(it,d),hitProfDefault(it));
  if(!wMeets(it))return;rows.push(hr);});
 var us=/pugilist|empowered/i.test(cls)?"str":(/monk/i.test(cls)?"best":(C.unarmedStat||"str")),urow=profRow("Unarmed");
 rows.push(hitResolve({kind:"un",id:"un",name:"Unarmed strike",sub:"",rank:urow&&rankIdx(urow)>=2?1:0},H.un,us,true));
 H.list.forEach(function(x,i){rows.push(hitResolve({kind:"cu",id:x.id,i:i,name:x.name||"Attack",sub:"custom",rank:0,dmg:x.dmg||""},x,hitClassStat()||"str",true));});
 rows.push(hitResolve({kind:"sp",id:"sp",name:"Spell attack",sub:"",rank:0,fixedProf:true},H.sp,C.spellStat||"wis",true));
 rows.forEach(function(r){if(r.fixedProf)r.prof=true;var c=hitCalc(r,d);r.total=c.total;r.parts=c.parts;});return rows;}
function hitBase(r){return r.kind==="it"?{a:'data-it="'+r.id+'" data-f="hit.',p:""}:{a:'data-b="',p:r.kind==="un"?"hit.un.":r.kind==="sp"?"hit.sp.":"hit.list."+r.i+"."};}
function hitBind(r,f,inMode){var b=hitBase(r);return b.a+b.p+(inMode?r.pre:"")+f+'"';}
function hitStatSel(r){return '<select class="sel hsel" '+hitBind(r,"stat",true)+' title="Attack stat">'+(r.auto?'<option value="">auto · '+esc(r.stat==="best"?"best":r.stat==="none"?"flat":r.stat.toUpperCase())+'</option>':'')+HIT_STATS.map(function(s){return '<option value="'+s[0]+'"'+(!r.auto&&r.stat===s[0]?' selected':'')+'>'+s[1]+'</option>';}).join("")+'</select>';}
function hitEdit(id){var H=hitState();if(id==="un")return H.un;if(id==="sp")return H.sp;var c=H.list.filter(function(x){return x.id===id;})[0];if(c)return c;var it=itemById(id);return it?hitItemState(it):null;}
function hitTarget(E){var mi=Array.isArray(E.modes)&&E.modes.length?Math.min(E.modes.length-1,Math.max(0,num(E.mode))):-1;var M=mi>=0?E.modes[mi]:E;if(!Array.isArray(M.bonuses))M.bonuses=[];return M;}
function hitAct(a,el,d){var id=el.getAttribute("data-id"),H=hitState(),n=num(el.getAttribute("data-n")),E;
 switch(a){
 case "hitadd":H.list.push({id:uid("ha"),name:"New attack",stat:"",prof:true,bonuses:[],adj:0,dmg:""});return true;
 case "hitdel":H.list=H.list.filter(function(x){return x.id!==id;});return true;
 case "hitbonadd":E=hitEdit(id);if(!E)return false;hitTarget(E).bonuses.push({n:"",v:1});return true;
 case "hitbondel":E=hitEdit(id);if(!E)return false;hitTarget(E).bonuses.splice(n,1);return true;
 case "hitmode":E=hitEdit(id);if(!E)return false;E.mode=n;return true;
 case "hituse":var r=hitRows(d).filter(function(x){return x.id===id;})[0];if(!r||!r.dmg)return false;S.dmg.expr=r.dmg;S.dmg.stat=r.stat||"";S.dmg.statFor=r.dmg;S.dmg.label=r.name;S.dmg.fromSrc=true;S.dmg.atk=r.kind!=="sp";flash(r.name+" "+sgn(r.total)+" to hit · sent to the damage calculator");return true;
 }return null;}
document.addEventListener("input",function(e){var el=e.target;if(!el.getAttribute)return;var p=el.getAttribute("data-b")||"",f=el.getAttribute("data-f")||"";
 if(p.indexOf("hit.")===0||(el.hasAttribute("data-it")&&f.indexOf("hit")===0)){if(el.type==="checkbox"||el.tagName==="SELECT")return;if(el.type==="text"&&/\.n$|name$|dmg$/.test(p||f))return;renderSoon();}});
document.addEventListener("change",function(e){var el=e.target;if(!el.getAttribute)return;var p=el.getAttribute("data-b")||"",f=el.getAttribute("data-f")||"";
 if(p.indexOf("hit.")===0||(el.hasAttribute("data-it")&&f.indexOf("hit")===0)){
  if(el.tagName==="SELECT"&&el.value===""){if(p)setPath(S,p,"");else{var it=itemById(el.getAttribute("data-it"));if(it)setPath(it,f,"");}save();}
  renderSoon();}});

function syncEco(d){var a=S.eco.atk,r=S.eco.rx;if(d.stat&&d.stat.noBonus&&S.eco.bon)S.eco.bon.left=0;
 if(a){var na=Math.max(0,d.attacks);if(na>a.max)a.left+=na-a.max;a.max=na;if(a.left>a.max)a.left=a.max;}
 if(r){var nr=Math.max(0,d.drMax);if(nr>r.max)r.left+=nr-r.max;r.max=nr;if(r.left>r.max)r.left=r.max;}
 if(d.monkL>0&&!S.eco.fl){S.monk=S.monk||{fl:0,flMax:0};}}
function deep(t,src){for(var k in src){if(!src.hasOwnProperty(k))continue;var v=src[k];
 if(v&&typeof v==="object"&&!Array.isArray(v)&&t[k]&&typeof t[k]==="object"&&!Array.isArray(t[k]))deep(t[k],v);else t[k]=v;}return t;}
var S=defaults();
var store={get:function(k){try{return localStorage.getItem(k);}catch(e){return null;}},set:function(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
function load(){
 var raw=store.get(KEY);
 if(raw){try{var d=JSON.parse(raw);if(d&&d.schema===3){deep(S,d);markRes(d);}}catch(e){}}
 else if(C.legacyKey&&C.migrate){var old=store.get(C.legacyKey);if(old){try{C.migrate(JSON.parse(old),S,api);S.log.push("Imported the previous sheet's saved state");}catch(e){}}}
 sanitize();
}
function sanitize(){
 if(!S.temper||typeof S.temper!=="object")S.temper={t:C.temperament||"Balanced",fav:"Block",bitten:false,monk:false,rank:"Soldier",last:""};
 normProf();
 S.items=(S.items||[]).map(function(o){return mkItem(o);});
 S.items.forEach(function(it){if(!it.id)it.id=uid("i");if(it.loc!=="storage"&&!SLOTCAT[it.loc]&&!/^is\d+$/.test(it.loc))it.loc="storage";});
 if(!S.dmg||!Array.isArray(S.dmg.lines))S.dmg=defaults().dmg;if(!S.dmg.riders)S.dmg.riders={};if(!S.sit)S.sit={ac:0,speed:0,adr:0};if(S.sit.adr==null)S.sit.adr=0;if(!Array.isArray(S.subs))S.subs=[];if(!Array.isArray(S.wlog))S.wlog=[];
 var dfl=null;function D0(){return dfl||(dfl=defaults());}
 if(!S.school||!Array.isArray(S.school.classes))S.school=D0().school;["servants","clubs","learn"].forEach(function(k){if(!Array.isArray(S.school[k]))S.school[k]=[];});if(!S.school.scale)S.school.scale=clone(DEFAULT_SCALE);if(!Array.isArray(S.school.traits))S.school.traits=[];if(!Array.isArray(S.star))S.star=[];if(!Array.isArray(S.inf))S.inf=[];
 (S.classes||[]).forEach(function(c){if(!Array.isArray(c.ea)){var cc=(C.classes||[]).filter(function(x){return x.name===c.name&&Array.isArray(x.ea);})[0];c.ea=cc?cc.ea.slice():eaDefault(c.name);}});
 if(!S.mig17){S.mig17=true;(S.classes||[]).forEach(function(c){if(/monk/i.test(c.name||"")&&C.kiFormula!==false)c.die=8;});
  if(C.unarmored&&C.unarmored.die&&(S.classes||[]).some(function(c){return /monk/i.test(c.name||"");}))S.udDie=C.unarmored.die;
  if(S.atkBonus==null){var ca=cfgEco("atk"),base=1;(S.classes||[]).forEach(function(c){base+=(c.ea||[]).filter(function(x){return num(c.level)>=num(x);}).length;});S.atkBonus=(ca!=null&&ca>base)?ca-base:0;}
  if(S.drBonus==null){var cr=cfgEco("rx");S.drBonus=(cr!=null&&cr>3)?cr-3:0;}}
 if(C.statFix&&S.statFixRev!==C.statFix.rev){var SF=C.statFix;S.stats=clone(SF.stats);S.saves=clone(SF.saves);S.skills=clone(SF.skills);S.level=SF.level;
  (S.classes||[]).forEach(function(c,i){var cc=(C.classes||[])[i];if(cc){c.level=cc.level;c.die=cc.die;}});if(SF.initMisc!=null)S.initMisc=SF.initMisc;if(SF.resetHpAdj)S.hpAdj=typeof C.statFixHpAdj==="function"?num(C.statFixHpAdj(S)):hpAdjDef();
  S.statFixRev=SF.rev;S.statFixNote=true;}
 if(S.atkBonus==null)S.atkBonus=0;if(S.drBonus==null)S.drBonus=0;if(!S.resInit)S.resInit={};if(!S.monk)S.monk={fl:0,flMax:0};
 if(!S.udDie)S.udDie=(C.unarmored&&C.unarmored.die)||8;if(!S.combat)S.combat={on:false,tough:0};
 if(C.hooks&&C.hooks.sanitize)try{C.hooks.sanitize(S,api);}catch(e){}
 if(!Array.isArray(S.bats))S.bats=D0().bats;S.bats=S.bats.map(function(b){return mkBat(b);});
 if(!Array.isArray(S.comps))S.comps=D0().comps;if(!S.spells||!Array.isArray(S.spells.list))S.spells=D0().spells;if(!S.spells.slots)S.spells.slots={};
 if(!Array.isArray(S.effects))S.effects=[];if(!Array.isArray(S.links))S.links=[];S.links.forEach(function(l){if(!l||!l.relId)return;var r=(S.rels||[]).filter(function(x){return x.id===l.relId;})[0];if(r){l.name=l.name||r.name;if(!num(l.tier))l.tier=num(r.tier);}l.relId="";});if(S.linkLimit==null)S.linkLimit=1;if(!Array.isArray(S.status))S.status=[];S.status=S.status.map(stNorm).filter(Boolean);if(S.ui&&!Array.isArray(S.ui.stRecent))S.ui.stRecent=[];if(!Array.isArray(S.rels))S.rels=[];if(!Array.isArray(S.inf))S.inf=[];
 econDefs().forEach(function(e){if(!S.eco[e.id])S.eco[e.id]={max:e.max,left:e.max};});
 (C.resources||[]).forEach(function(r){if(typeof S.res[r.id]!=="number")S.res[r.id]=(r.start!=null)?r.start:0;});
 if(C.tx&&C.tx.modes&&S.tx.mode&&!C.tx.modes.some(function(m){return m.id===S.tx.mode;}))S.tx.mode="";
 if(trStartTopUp())S.treeStartNote=true;
}
/* ===================== UNDO / REDO =====================
   Every change made on the sheet is kept as a patch: the paths that changed, with their values before and after.
   Undo puts the old values back without touching anything that changed since from another device or from the DM. */
var HIST={u:[],r:[],pre:null,dirty:false,key:"",label:"",barrier:false,base:"",t:null};
var HIST_SKIP={ui:1,cmdDone:1,cmdLog:1,seq:1,schema:1,rels:1,resInit:1,migratedRemote:1,statFixNote:1,treeStartNote:1};
function histSnap(){return JSON.stringify(S,function(k,v){return this===S&&HIST_SKIP[k]?undefined:v;});}
function histObj(x){return x&&typeof x==="object"&&!Array.isArray(x);}
function histIds(a){return a.length>0&&a.every(function(x){return histObj(x)&&x.id;});}
function histDiff(a,b,path,out){
 if(a===b)return out;
 if(histObj(a)&&histObj(b)){Object.keys(Object.assign({},a,b)).forEach(function(k){if(!(k in a))out.push({p:path.concat(k),b:undefined,a:b[k]});else if(!(k in b))out.push({p:path.concat(k),b:a[k],a:undefined});else histDiff(a[k],b[k],path.concat(k),out);});return out;}
 if(Array.isArray(a)&&Array.isArray(b)){
  if(a.length===b.length&&histIds(a)&&histIds(b)&&a.every(function(x,i){return x.id===b[i].id;})){a.forEach(function(x,i){histDiff(x,b[i],path.concat({id:x.id}),out);});return out;}
  if(JSON.stringify(a)!==JSON.stringify(b))out.push({p:path,b:a,a:b});return out;}
 out.push({p:path,b:a,a:b});return out;}
function histStep(o,k){return histObj(k)?(Array.isArray(o)?o.filter(function(x){return x&&x.id===k.id;})[0]:undefined):(o==null?undefined:o[k]);}
function histApply(list,side){list.forEach(function(c){var o=S,i;for(i=0;i<c.p.length-1;i++){o=histStep(o,c.p[i]);if(o==null)return;}
  var k=c.p[c.p.length-1],v=c[side];if(histObj(k))return;if(v===undefined)delete o[k];else o[k]=clone(v);});}
function histText(el){if(!el||!el.getAttribute)return "Change";var t=el.getAttribute("aria-label")||"",f,p;
 if(!t&&/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)){f=el.closest(".fld,dd,td");p=f&&(f.querySelector(".lbl")||(f.tagName==="DD"&&f.previousElementSibling));if(!p){p=el.previousElementSibling;while(p&&!/lbl|sub|sl/.test(p.className||""))p=p.previousElementSibling;}t=p?p.textContent:(el.placeholder||"Edit");}
 if(!t)t=(el.textContent||"").trim()||el.title||"Change";return t.replace(/\s+/g," ").trim().slice(0,48);}
function histBegin(el,ev){if(HIST.dirty)histFlush();HIST.pre=histSnap();HIST.base=S.log.length?S.log[S.log.length-1]:"";HIST.barrier=false;
 if(typeof el==="string"){HIST.label=el;HIST.key="";return;}
 var x=el&&el.closest?el.closest("[data-a],[data-b],[data-it],[data-res],[data-st],[data-link],input,select,textarea"):null;HIST.label=histText(x||el);
 HIST.key=x&&ev&&/^(input|change)$/.test(ev.type)?["id","data-b","data-it","data-f","data-ab","data-res","data-resmax","data-st","data-link","data-sub","data-n"].map(function(k){return x.getAttribute(k)||"";}).join("|")+(x.hasAttribute("data-tlmax")?"tlmax":"")+(x.hasAttribute("data-hpmax")?"hpmax":""):"";}
function histFlush(){clearTimeout(HIST.t);if(!HIST.dirty||!HIST.pre){HIST.dirty=false;return;}
 var pre=HIST.pre,last=HIST.u[HIST.u.length-1],now=Date.now();HIST.dirty=false;HIST.pre=null;
 if(HIST.barrier){HIST.barrier=false;HIST.u=[];HIST.r=[];histPaint();return;}
 var merge=!!(last&&HIST.key&&last.key===HIST.key&&last.pre&&now-last.t<5000);if(merge)pre=last.pre;
 var d=histDiff(JSON.parse(pre),JSON.parse(histSnap()),[],[]);
 if(merge)HIST.u.pop();if(!d.length||d.every(function(c){return c.p[0]==="log";})){histPaint();return;}
 var ln=S.log.length?S.log[S.log.length-1]:"",lab=ln&&ln!==HIST.base?ln.replace(/^R\d+\s+/,""):HIST.label;if(merge&&!lab)lab=last.label;
 HIST.u.forEach(function(x){x.pre=null;});HIST.u.push({d:d,label:lab||"Change",key:HIST.key,t:now,pre:pre});if(HIST.u.length>120)HIST.u.shift();HIST.r=[];histPaint();}
function histGo(dir){histFlush();HIST.pre=null;var from=dir<0?HIST.u:HIST.r,to=dir<0?HIST.r:HIST.u,x=from.pop();if(!x){toast(dir<0?"Nothing to undo":"Nothing to redo");return;}
 x.pre=null;x.key="";histApply(x.d,dir<0?"b":"a");to.push(x);(x.cmds||[]).forEach(function(i){if(S.cmdLog&&S.cmdLog[i])S.cmdLog[i].off=dir<0;});save();renderAll();histPaint();toast((dir<0?"Undid: ":"Redid: ")+x.label);}
function histPaint(){[["undo",HIST.u,"Undo"],["redo",HIST.r,"Redo"]].forEach(function(z){var top=z[1][z[1].length-1];document.querySelectorAll('[data-a="'+z[0]+'"]').forEach(function(b){b.disabled=!top;b.title=top?z[2]+": "+top.label+" (Ctrl "+(z[0]==="undo"?"Z":"Y")+")":"Nothing to "+z[0];});});}
["click","input","change"].forEach(function(t){document.addEventListener(t,function(e){histBegin(e.target,e);},true);});
document.addEventListener("keydown",function(e){var t=e.target,k=e.key.toLowerCase();if(e.key==="Enter"){histBegin(t,e);return;}
 if(!(e.ctrlKey||e.metaKey)||e.altKey||(k!=="z"&&k!=="y"))return;
 if(t&&(t.tagName==="TEXTAREA"||t.isContentEditable||(t.tagName==="INPUT"&&/^(text|search|)$/.test(t.type))))return; /* text boxes keep their own undo */
 e.preventDefault();histGo(k==="y"||e.shiftKey?1:-1);},true);
var saveT=null,hintT=null,remoteSave=null;
function save(){if(HIST.pre){HIST.dirty=true;clearTimeout(HIST.t);HIST.t=setTimeout(histFlush,60);}S.schema=3;store.set(KEY,JSON.stringify(S));
 if(remoteSave)remoteSave();}
function uid(p){S.seq=(S.seq||500)+1;return (p||"x")+S.seq;}
function logline(t){S.log.push("R"+S.round+"  "+t);if(S.log.length>60)S.log=S.log.slice(-60);}
function flash(msg){if(msg)toast(msg,true);}
function toast(msg,warn){var t=$("toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";t.setAttribute("role","status");document.body.appendChild(t);}
 t.textContent=msg;t.classList.toggle("warn",!!warn);t.classList.add("on");clearTimeout(hintT);hintT=setTimeout(function(){t.classList.remove("on");},warn?3200:2200);}

/* ===================== DERIVED ===================== */
function slotItem(k){for(var i=0;i<S.items.length;i++)if(S.items[i].loc===k)return S.items[i];
 if(k==="w2"){var w=slotItem("w1");if(w&&w.twoSlot)return w;}return null;}
function equipped(){return S.items.filter(function(it){return !!SLOTCAT[it.loc];});}
function profRow(type){var t=String(type||"").toLowerCase();if(!t)return null;
 for(var i=0;i<S.prof.length;i++)if(S.prof[i].type.toLowerCase()===t)return S.prof[i];
 for(i=0;i<S.prof.length;i++){var p=S.prof[i].type.toLowerCase();if(t.indexOf(p)>-1||p.indexOf(t)>-1)return S.prof[i];}return null;}
/* TAG ICONS (Fire Emblem style badges): small original SVG glyphs for weapon tags and unit tags. */
var TAG_ICON={
 sword:["#e8c55a",'<path d="M19 3l2 2-10.5 10.5-2-2z"/><path d="M6 13l5 5M5 19l2.5-2.5M4.5 15.5l4 4"/>'],
 dagger:["#9fd0e8",'<path d="M17 4l3 3-7 7-3-3z"/><path d="M8 13l3 3M6.5 17.5L9 15"/>'],
 polearm:["#7fb4ff",'<path d="M4 20L17 7"/><path d="M15 3l6 0 0 6-3-1-2-2z"/>'],
 axe:["#e87a6a",'<path d="M4 21L15 10"/><path d="M11 3.5c3.5.2 6.5 2 8.5 5.5s1.8 6 1 8c-2.5-.2-5-1.5-7-3.5s-3.3-4.5-3.5-7z"/>'],
 bow:["#8fd17f",'<path d="M6 3c8 3 12 7 15 15"/><path d="M6 3l15 15"/><path d="M4 20l9-9M4 20h3M4 20v-3"/>'],
 unarmed:["#f0a860",'<path d="M7 11V7a1.5 1.5 0 013 0v3M10 10V6a1.5 1.5 0 013 0v4M13 10V7a1.5 1.5 0 013 0v4M16 11V9a1.5 1.5 0 013 0v5c0 4-3 7-7 7s-6-3-6-6v-2a1.5 1.5 0 013 0"/>'],
 magic:["#c79bff",'<path d="M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h10"/><path d="M11 6.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z"/>'],
 shield:["#cfd6e0",'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M12 7v10"/>'],
 "heavy armor":["#b0b8c4",'<path d="M6 11a6 6 0 0112 0v6H6z"/><path d="M6 13h12M10 13v4M14 13v4"/>'],
 cavalry:["#d9a76a",'<path d="M7 4v7a5 5 0 0010 0V4"/><path d="M5 4h4M15 4h4"/><path d="M7 8h.01M17 8h.01M8.2 13h.01M15.8 13h.01"/>'],
 flying:["#9fe0d8",'<path d="M3 6c4 0 8 2 9 7 1-5 5-7 9-7-1 5-4 9-9 11C7 15 4 11 3 6z"/><path d="M12 13v6"/>'],
 monster:["#e06a8a",'<path d="M6 4c1 5 1 11-1 16M11 3c1 6 1 12-1 18M16 4c1 5 1 11-1 16"/>'],
 dragon:["#ff8f5a",'<path d="M4 18c3-1 5-4 5-8l4-4 3 1 4-3-1 5-3 2-1 4c-2 3-6 5-11 3z"/>'],
 tag:["#aab",'<path d="M4 12l8-8h8v8l-8 8z"/><circle cx="16" cy="8" r="1.5"/>']};
function tagKey(t){t=String(t||"").toLowerCase().trim();if(!t)return "";
 if(TAG_ICON[t])return t;if(/gauntlet|unarmed|fist|claw/.test(t))return "unarmed";if(/lance|spear|polearm|halberd|glaive|scythe/.test(t))return "polearm";
 if(/sword|blade|katana|rapier/.test(t))return "sword";if(/dagger|knife/.test(t))return "dagger";if(/axe|hammer|mace|club/.test(t))return "axe";
 if(/bow|crossbow/.test(t))return "bow";if(/magic|tome|staff|spell|flute/.test(t))return "magic";if(/shield/.test(t))return "shield";
 if(/armou?r|knight/.test(t))return "heavy armor";if(/cavalry|mounted|horse/.test(t))return "cavalry";if(/fly|flier|wing|pegasus/.test(t))return "flying";
 if(/dragon|wyvern/.test(t))return "dragon";if(/monster|beast/.test(t))return "monster";return "tag";}
function tagIcon(t,big){var k=tagKey(t);if(!k)return "";var I=TAG_ICON[k];
 return '<span class="ticon'+(big?' big':'')+'" title="'+esc(t)+'" style="--tc:'+I[0]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+I[1]+'</svg></span>';}
function tagIcons(str){return wTags({weaponType:str}).map(function(t){return tagIcon(t);}).join("");}
function tagChip(t){return '<span class="tchip" style="--tc:'+TAG_ICON[tagKey(t)||"tag"][0]+'">'+tagIcon(t)+esc(t)+'</span>';}
/* FIXED WEAPON TYPES (DM 2026-12-25): every sheet has the same 8 weapon types in the same order, and weapons pick
   their tags from them. normProf() merges stray rows (Gauntlet -> Unarmed, Hammer -> Axe) keeping the higher start and WEXP. */
var BANDS=["Sword","Dagger","Polearm","Axe","Bow","Unarmed","Magic","Shield"],BAND_LABEL={Unarmed:"Unarmed / Gauntlet"};
function bandOf(t){var k=tagKey(t);return {sword:"Sword",dagger:"Dagger",polearm:"Polearm",axe:"Axe",bow:"Bow",unarmed:"Unarmed",magic:"Magic",shield:"Shield"}[k]||null;}
function bandTags(str){var out=[],odd=[];String(str||"").split(/\s*[\/,+&]\s*/).forEach(function(t){t=t.trim();if(!t)return;var b=bandOf(t);if(b){if(out.indexOf(b)<0)out.push(b);}else if(odd.indexOf(t)<0)odd.push(t);});
 out.sort(function(a,b){return BANDS.indexOf(a)-BANDS.indexOf(b);});return out.concat(odd);}
function normProf(){var old=Array.isArray(S.prof)?S.prof:[],keep=[];
 var rows=BANDS.map(function(b){var r={type:b,start:"F",wexp:0,unprof:false},first=true;
  old.forEach(function(p){if(bandOf(p&&p.type)!==b)return;if(RANKS.indexOf(p.start)>RANKS.indexOf(r.start))r.start=p.start;if(num(p.wexp)>num(r.wexp))r.wexp=num(p.wexp);
   if(String(p.type).toLowerCase()===b.toLowerCase()||first){r.unprof=!!p.unprof;}first=false;});return r;});
 old.forEach(function(p){if(p&&!bandOf(p.type)&&(num(p.wexp)>0||RANKS.indexOf(p.start)>0))keep.push(p);});
 S.prof=rows.concat(keep);
 (S.items||[]).forEach(function(it){if(it&&it.cat==="weapon"&&it.weaponType)it.weaponType=bandTags(it.weaponType).join(" / ");});}
/* WEAPON TAGS (Fire Emblem style): weaponType can hold several bands, e.g. "Polearm / Axe" for a scythe.
   The weapon uses the wielder's best rank among its tags. it.req is the rank needed to wield it (DM ruling: below it the
   weapon is unusable): it can't be equipped, gets no attack row, properties or infusions. */
function wTags(it){return String((it&&it.weaponType)||"").split(/\s*[\/,+&]\s*/).map(function(t){return t.trim();}).filter(Boolean);}
function wRow(it){var best=null;wTags(it).forEach(function(t){var r=profRow(t);if(r&&(!best||rankIdx(r)>rankIdx(best)))best=r;});return best;}
function wReqIdx(it){var i=RANKS.indexOf(String((it&&it.req)||""));return i<0?0:i;}
function wMeets(it){return !it||rankIdx(wRow(it))>=wReqIdx(it);}
function wTagHas(it,w){w=String(w||"").toLowerCase();return wTags(it).some(function(t){t=t.toLowerCase();return w.indexOf(t)>-1||t.indexOf(w)>-1;});}
/* x2 WEXP while unproficient, or while the type is still below rank D (catch-up for weapons a character never trained with) */
function wexpMult(row){return row&&(row.unprof||rankIdx(row)<1)?2:1;}
function rankIdx(row){if(!row)return 0;var r=Math.max(0,RANKS.indexOf(row.start));for(var i=RANK_TH.length-1;i>=0;i--)if(num(row.wexp)>=RANK_TH[i]){r=Math.max(r,i);break;}return r;}
function activeProps(it){if(it.cat!=="weapon")return it.props||[];var n=wMeets(it)?RANK_PROPS[rankIdx(wRow(it))]:0;return (it.props||[]).slice(0,n);}
function hasProp(it,name){return activeProps(it).some(function(p){return p.indexOf(name)===0;});}
function durMax(it){return rarityDur(it.rarity)+(hasProp(it,"Reinforced")?5:0)+(it.cat==="weapon"&&rarityDur(it.rarity)&&traitOn("Hardened Steel")?5:0);}
function itemMods(){var m=itemMods0();try{var x=trAllMods();for(var k in x)if(m[k]!=null)m[k]+=x[k];}catch(e){}return m;}
function itemMods0(){var m={tl:0,ac:0,init:0,speed:0,hp:0,itemSlots:0};
 equipped().forEach(function(it){for(var k in m)m[k]+=num((it.mods||{})[k]);if(it.cat==="weapon"&&hasProp(it,"Swift"))m.init+=2;});return m;}
function compute(){
 var d={mod:{},save:{},skill:{}};d.stat=statusAgg();
 d.statBonus={};if(typeof C.statBonus==="function"){try{d.statBonus=C.statBonus(S)||{};}catch(e){d.statBonus={};}}
 STATS.forEach(function(s){d.mod[s[0]]=mod(num(S.stats[s[0]])+num(d.statBonus[s[0]]));});
 d.modBase=clone(d.mod);d.traitStat={};try{d.traits=traitState(d);}catch(e){d.traits={grades:{},on:{},lock:[]};}TRAIT_ON=d.traits.on;
 for(var tk in TRAIT_ON){var tst=TRAIT_STAT[TRAIT_ON[tk].n];if(tst&&!TRAIT_ON[tk].own)d.traitStat[tst]=num(d.traitStat[tst])+2;}
 STATS.forEach(function(s){if(d.traitStat[s[0]])d.mod[s[0]]=mod(num(S.stats[s[0]])+num(d.statBonus[s[0]])+d.traitStat[s[0]]);});
 d.level=Math.max(1,num(S.level,1));d.pb=2+Math.floor((d.level-1)/4);
 d.totalLv=0;d.dieSum=0;S.classes.forEach(function(c){var l=Math.max(0,num(c.level));d.totalLv+=l;d.dieSum+=l*num(c.die,8);});
 d.im=itemMods();
 d.hpBase=d.dieSum+d.totalLv*d.mod.con+num(S.hpAdj)+d.im.hp;
 d.hpMax=Math.max(0,d.hpBase-num(S.hp.burn));d.hpPre=d.hpMax;d.hpMax=Math.max(1,stApply(d.hpMax,"hp",d.stat));d.hpStatCut=d.hpPre-d.hpMax;d.hpCeil=Math.max(0,d.hpMax-num(S.hp.scar));
 d.monkL=monkLevel();d.stillness=d.monkL>=6;
 STATS.forEach(function(s){var sb=d.mod[s[0]]+((S.saves[s[0]]||d.stillness)?d.pb:0),sk="sv"+s[0].charAt(0).toUpperCase()+s[0].slice(1),G0=d.stat,e1=G0.sv,e2=G0[sk]||{f:0,p:0},pp=e1.p+e2.p;d.save[s[0]]=sb+(pp?Math.trunc(sb*pp/100):0)+e1.f+e2.f;});
 d.eaParts=[];var ea=0;(S.classes||[]).forEach(function(c){var lv=(Array.isArray(c.ea)?c.ea:eaDefault(c.name)).filter(function(x){return num(c.level)>=num(x);});if(lv.length){ea+=lv.length;d.eaParts.push({n:c.name,k:lv.length,at:lv});}});
 d.attacksBase=1+ea;d.attackExtras=[];if(typeof C.extraAttacks==="function"){try{d.attackExtras=C.extraAttacks(S,d)||[];}catch(e){d.attackExtras=[];}}
 var ex=0;d.attackExtras.forEach(function(x){ex+=num(x.k);});
 d.attacks=Math.max(1,d.attacksBase+ex+num(S.atkBonus));d.drMax=d.stat.noRx?0:Math.max(0,stApply(3+num(S.drBonus),"dr",d.stat));
 SKILLS.forEach(function(k){var l=S.skills[k[0]]||0;d.skill[k[0]]=d.mod[k[1]]+(l===1?d.pb:l===2?d.pb*2:0)+num(S.skillMisc[k[0]]);});
 d.passive=10+d.skill.Perception;
 var sp=C.spellStat||"wis";d.dc=8+d.pb+d.mod[sp]+num(S.dcMisc);if(C.hooks&&C.hooks.dc)d.dc+=num(C.hooks.dc(d,S));d.spellAtk=d.pb+d.mod[sp];
 d.init=stApply(d.mod.dex+(C.initAddsPB?d.pb:0)+num(S.initMisc)+d.im.init,"init",d.stat);
 var tls=S.tl.stat&&d.mod[S.tl.stat]!=null?S.tl.stat:"wis";d.tlStat=tls;d.tlBase=(d.mod.con+d.mod[tls])*10;d.tlFormula=d.tlBase+num(S.tl.bonus);
 if(C.tlStat==null&&C.tx&&typeof C.tx.tlMax==="function"){d.tlFormula=C.tx.tlMax(d);d.tlLegacy=true;}
 if(C.hooks&&C.hooks.tlFormula){d.tlFormula=num(C.hooks.tlFormula(d,S),d.tlFormula);d.tlLegacy=true;}
 var tb0=d.tlFormula+d.im.tl,tv=tb0;d.tlParts=[];
 if(num(S.tl.adjPct)){var ta=Math.trunc(tb0*num(S.tl.adjPct)/100);tv+=ta;d.tlParts.push({n:"adjustment "+sgn(num(S.tl.adjPct))+"%",v:ta});}
 if(num(S.tl.adj)){tv+=num(S.tl.adj);d.tlParts.push({n:"adjustment",v:num(S.tl.adj)});}
 if(traitOn("Deep Reserve")){tv+=20;d.tlParts.push({n:"Deep Reserve (trait)",v:20});}
 var tse=d.stat&&d.stat.tl;if(tse&&(tse.p||tse.f)){var tsv=(tse.p?Math.trunc(tb0*tse.p/100):0)+tse.f;tv+=tsv;d.tlParts.push({n:"statuses"+(tse.p?" "+sgn(tse.p)+"%":""),v:tsv});}
 d.tlMax=(C.tl!==false)?Math.max(1,tv):0;
 if(d.tlMax&&C.hooks&&C.hooks.tlMax){var th=Math.round(num(C.hooks.tlMax(d,S),d.tlMax));if(th!==d.tlMax){d.tlParts.push({n:C.tlHookName||"abilities",v:th-d.tlMax});d.tlMax=Math.max(1,th);}}
 d.st=strain(d);d.def=defense(d);
 d.speed=num(S.speed)+d.im.speed+(d.st?d.st.speed:0);
 d.itemSlots=Math.max(0,num(S.itemSlotsBase,3)+d.im.itemSlots+(traitOn("Deep Pockets")?1:0));
 d.infCap=(C.infusionCap||3)+(traitOn("Living Arsenal")?1:0);d.starCap=1+(traitOn("Living Arsenal")?1:0);
 d.acNow=d.def.ac+num((S.sit||{}).ac);d.adrNow=Math.max(0,d.def.adr+num((S.sit||{}).adr));
 var bt=(S.bats||[]).filter(function(b){return b.on;})[0];d.bat=null;d.batHit=0;if(bt&&num(bt.end)>0&&!bt.porter){d.bat=bt;d.acNow+=num(bt.dep.ac);if(d.save[bt.dep.save]!=null)d.save[bt.dep.save]+=num(bt.dep.sv);d.batHit=num(bt.dep.hit);}d.link=linkAgg();d.acNow+=d.link.ac;d.speedNow=d.speed+num((S.sit||{}).speed);var G=d.stat;d.speedNow=stApply(d.speedNow,"spd",G);if(G.sets.spd!=null)d.speedNow=Math.min(d.speedNow,G.sets.spd);if(G.spdHalf)d.speedNow=d.speedNow/2;d.speedNow=Math.max(0,Math.floor(d.speedNow/5)*5);if(G.spd0)d.speedNow=0;
 d.acMax=AC_MAX[d.def.tier]||AC_MAX[1];d.acRaw=d.acNow;d.acCapped=d.acNow>d.acMax;d.acNow=Math.min(d.acNow,d.acMax);d.acNow=Math.max(0,stApply(d.acNow,"ac",d.stat));if(d.stat.sets.ac!=null)d.acNow=Math.min(d.acNow,d.stat.sets.ac);
 d.aprops=armorPropsActive(d);d.rx=reactionMods(d);
 return d;
}
function strain(d){if(!(C.tl!==false))return null;var max=d.tlMax||1,cur=num(S.tl.cur),p=cur/max;
 var lvl=cur<=0?3:p<0.25?2:p<0.5?1:0,on=!!(C.tx&&S.tx.on);
 var T2=(C.tx&&C.tx.tier2)||{};
 return {lvl:lvl,pct:p,on:on,sur:on?(lvl>=2?num(T2.sur,10):lvl===1?5:0):0,speed:on?(lvl>=2?num(T2.speed,-15):lvl===1?-10:0):0,
  name:!on?(C.tx?"Dormant":["Full","Below half","Below quarter","Empty"][lvl]):["Stable","Strained",T2.name||"Fractured","Collapse"][lvl]};}
function defense(d){
 var armor=slotItem("armor"),o={};var ct=clamp(Math.ceil(d.level/10),1,5);
 if(!armor||!armor.armor||!armor.armor.kind){
  if(C.unarmored){var raw=10+TIER_BONUS[ct];C.unarmored.stats.forEach(function(k){raw+=d.mod[k];});
   var cap=UD_CAP[ct],over=Math.max(0,raw-cap);
   o={mode:"Unarmored Defense",kind:"",tier:ct,raw:raw,cap:cap,ac:Math.min(raw,cap)+d.im.ac,over:over,dice:Math.floor(over/2),die:num(S.udDie,C.unarmored.die||8),adr:0,
    formula:"10 + tier "+sgn(TIER_BONUS[ct])+" + "+C.unarmored.stats.map(function(k){return k.toUpperCase()+" "+sgn(d.mod[k]);}).join(" + ")+" = "+raw,
    syn:"None. Unarmored Defense gets no ADR and no reaction synergy."};
   o.tough=o.dice*o.die;
  }else o={mode:"No armor",kind:"",tier:ct,raw:10+d.mod.dex,cap:AC_MAX[ct],ac:Math.min(10+d.mod.dex+d.im.ac,AC_MAX[ct]),over:0,dice:0,tough:0,adr:0,formula:"10 + DEX",syn:"None."};
 }else{
  var a=armor.armor,t=clamp(num(a.tier,1),1,5),k=a.kind,ps=k==="light"?"dex":k==="heavy"?"con":(a.ps||"dex"),psm=d.mod[ps];
  var add=k==="light"?Math.min(d.mod.dex,LIGHT_CAP[t]):k==="medium"?Math.min(psm,MED_CAP[t]):0;
  var raw2=num(a.base)+TIER_BONUS[t]+add;
  o={mode:armor.name,kind:k,tier:t,raw:raw2,cap:AC_MAX[t],ac:Math.min(raw2+d.im.ac,AC_MAX[t]),over:0,dice:0,tough:0,ps:ps,
   adr:ARMOR_VAL[k][t]+(k==="light"?d.pb:k==="medium"?psm:psm+d.pb),
   formula:"base "+num(a.base)+" + tier "+sgn(TIER_BONUS[t])+(k==="heavy"?"":" + "+ps.toUpperCase()+" "+sgn(add)+" (cap "+(k==="light"?LIGHT_CAP[t]:MED_CAP[t])+")"),
   adrF:"armor value "+ARMOR_VAL[k][t]+(k==="light"?" + PB":k==="medium"?" + "+ps.toUpperCase():" + CON + PB"),syn:SYNERGY[k]};
 }
 return o;
}

/* ===================== TRANSFORMATION ===================== */
function togOn(){return (C.tx&&C.tx.toggles||[]).filter(function(t){return S.tx.tog[t.id];});}
function abCut(){var c=traitOn("Efficiency")?5:0;togOn().forEach(function(t){c+=num(t.abCut);});return c;}
function tlCostFor(cost,isAb){var d=compute();return Math.max(0,num(cost)-(isAb?abCut():0))+(isAb&&d.st?d.st.sur:0);}
function upkeep(d){if(!C.tx)return {cost:0,gain:0,base:0};
 var m=S.tx.mode&&C.tx.modes?C.tx.modes.filter(function(x){return x.id===S.tx.mode;})[0]:null;
 var base=m?num(m.upkeep):num(C.tx.upkeep),cut=0,gain=0,add=0;
 if(traitOn("Long Lasting"))cut+=d&&d.pb?d.pb:2+Math.floor((Math.max(1,num(S.level,1))-1)/4);
 togOn().forEach(function(t){cut+=num(t.cut);gain+=num(t.gain);add+=num(t.add);});if(C.hooks&&C.hooks.txGain)gain+=num(C.hooks.txGain(d,S));
 return {base:base,cut:cut,gain:gain,add:add,cost:Math.max(0,base-cut)+add,mode:m};}
function spendTL(cost,isAb,what){var c=tlCostFor(cost,isAb);
 if(num(S.tl.cur)<c){flash("Not enough TL ("+c+" needed)");return false;}
 S.tl.cur=num(S.tl.cur)-c;if(what)logline(what+", "+c+" TL");afterTL();return true;}
function afterTL(){var d=compute();S.tl.cur=Math.max(0,num(S.tl.cur));if(!C.tx)return;
 if(!S.tx.on)return;var p=S.tl.cur/d.tlMax;
 if(!S.tx.fractured&&p<0.25&&!(C.tx.tier2&&C.tx.tier2.noScar)){var amt=Math.floor(d.hpMax*0.2);S.hp.scar=num(S.hp.scar)+amt;S.hp.cur=Math.max(0,num(S.hp.cur)-amt);
  S.tx.fractured=true;S.tx.fracAmt=amt;logline("Fractured: "+amt+" non-regenerable damage (20% of max HP)");}
 if(S.tl.cur<=0&&!S.tx.burning&&!S.tx.collapse){S.tx.collapse="pending";logline("TL hit 0. Collapse: choose Revert or Burn");}
 if(C.hooks&&C.hooks.afterTL)C.hooks.afterTL(api,p);}
function txStart(){if(S.tx.locked){flash("Collapsed earlier. No transforming until a long rest");return;}
 if(!spendTL(C.tx.activate||0,false,C.tx.name+" raised"))return;S.tx.on=true;if(C.hooks&&C.hooks.txStart)C.hooks.txStart(api);afterTL();}
function txEnd(why){S.tx.on=false;S.tx.mode="";S.tx.fractured=false;S.tx.burning=false;S.tx.collapse="";
 if(C.hooks&&C.hooks.txEnd)C.hooks.txEnd(api);logline(why||"Transformation ended");}
function txRevert(){txEnd("Collapse, Revert: transformation ends, stunned 1 round, locked until long rest");S.tx.locked=true;
 S.effects.push({id:uid("e"),name:"Stunned",target:"self",rounds:1,note:"Collapse revert"});}
function txBurn(){S.tx.collapse="";S.tx.burning=true;logline("Collapse, Burn: upkeep now comes out of max HP. At 0 max HP you dies, no death saves");}
function channel(id){var m=C.tx.modes.filter(function(x){return x.id===id;})[0];if(!m)return;
 if(S.tx.mode===id){S.tx.mode="";logline("Released "+m.name);return;}
 if(!S.tx.on){flash("Raise "+C.tx.name+" first");return;}
 if(!spendTL(C.tx.channel||0,true,"Channelled "+m.name))return;S.tx.mode=id;}

/* ===================== HP / MORALE ===================== */
function takeDamage(n,useAdr){var d=compute();n=Math.max(0,Math.floor(num(n)));var parts=[],orig=n;
 if(useAdr&&d.adrNow){var r=Math.min(n,d.adrNow);n-=r;if(r)parts.push(r+" ADR");}
 var lkHit=n;if(num(S.linkShield)>0&&n>0){var lk=Math.min(num(S.linkShield),n);S.linkShield=num(S.linkShield)-lk;n-=lk;parts.push(lk+" link temp");}
 if(S.hp.temp>0&&n>0){var a=Math.min(S.hp.temp,n);S.hp.temp-=a;n-=a;parts.push(a+" temp");}
 if(C.hooks&&C.hooks.absorb&&n>0){var b=C.hooks.absorb(n,api,parts);if(typeof b==="number")n=b;}
 if(n>0){S.hp.cur=Math.max(0,num(S.hp.cur)-n);parts.push(n+" health");}
 if(C.hooks&&C.hooks.afterDamage)C.hooks.afterDamage(orig,api,parts);
 logline("Took "+orig+": "+parts.join(", "));linkOnDamage(lkHit);}
function hpAdjDef(){try{return typeof C.hpAdjDefault==="function"?num(C.hpAdjDefault(S)):num(C.hpAdj);}catch(e){return num(C.hpAdj);}}
function heal(n){var d=compute();S.hp.cur=Math.min(d.hpCeil,num(S.hp.cur)+Math.max(0,num(n)));logline("Healed "+n);}
function moraleChange(delta,fromOthers){var m=S.mor,before=m.cur,v=m.cur+delta,note="";
 if(delta<0&&fromOthers){var room=Math.max(0,30-m.lost);if(-delta>room){v=m.cur-room;note=" (swing cap)";}
  var st=moraleTier(m.start),floor=st>0?MORALE[st-1].lo:0;if(v<floor){v=floor;note+=" (tier lock)";}
  m.lost+=before-Math.max(0,v);}
 m.cur=clamp(v,0,200);logline("Morale "+sgn(m.cur-before)+note+" → "+m.cur);}
function moraleEndRound(parts){var m=S.mor;
 if(m.cur===m.start&&m.cur!==100){var dir=m.cur<100?1:-1;m.cur=m.cur+dir*Math.min(10,Math.abs(100-m.cur));parts.push("morale drifts to "+m.cur);}
 m.shaken=moraleTier(m.cur)===1?Math.min(10,m.shaken+1):0;m.start=m.cur;m.lost=0;}

/* ===================== TURN & REST ===================== */
function restoreRes(kind){var d=compute();(C.resources||[]).forEach(function(r){if(r.rest==="long"&&kind!=="long")return;if(!r.rest)return;S.res[r.id]=r.rest==="empty"?0:resMax(r,d);});}
function shortRest(){tlClampRest();restoreRes("short");(S.links||[]).forEach(function(l){if(l.incap){l.incap=false;l.pen=false;if(num(l.hpMax))l.hp=l.hpMax;}});S.linkShield=0;for(var k in S.eco)S.eco[k].left=S.eco[k].max;if(C.hooks&&C.hooks.shortRest)C.hooks.shortRest(api);logline("Short rest");}
function longRest(){tlClampRest();(S.star||[]).forEach(function(x){x.used=false;});(S.links||[]).forEach(function(l){l.incap=false;l.pen=false;if(num(l.hpMax))l.hp=l.hpMax;});S.linkShield=0;if(S.tx.on)txEnd("Transformation ended for the rest");
 S.hp.scar=0;S.hp.burn=0;S.hp.temp=0;S.dead=false;S.sit={ac:0,speed:0,adr:0};var d=compute();S.hp.cur=d.hpMax;S.death={s:0,f:0};
 if((C.tl!==false))S.tl.cur=d.tlMax;S.tx.locked=false;S.tx.tog={};S.hd.cur=S.hd.max;S.mor={cur:100,start:100,lost:0,shaken:0};
 restoreRes("long");S.unarmed.cur=S.unarmed.max;for(var sl in S.spells.slots)S.spells.slots[sl].left=S.spells.slots[sl].max;S.comps.forEach(function(c){c.hp=num(c.hpMax);});S.bats.forEach(function(b){b.end=Math.min(num(b.endMax),num(b.end)+1);b.ch=num(b.chMax);});S.effects=[];for(var k in S.eco)S.eco[k].left=S.eco[k].max;S.round=1;S.infUsed=0;
 if(C.hooks&&C.hooks.longRest)C.hooks.longRest(api);logline("Long rest: health, TL, resources and lockouts restored");}
function resMax(r,d){if(r.maxFn)return r.maxFn(d||compute(),S);if(S.resMax[r.id]!=null)return num(S.resMax[r.id]);return typeof r.max==="number"?r.max:null;}
function resSet(id,v){var r=(C.resources||[]).filter(function(x){return x.id===id;})[0];if(!r)return;var mx=resMax(r);
 S.res[id]=Math.max(r.min!=null?r.min:0,mx!=null?Math.min(mx,v):v);}

/* ===================== ITEMS ===================== */
function itemById(id){for(var i=0;i<S.items.length;i++)if(S.items[i].id===id)return S.items[i];return null;}
function splitOne(it){if(num(it.qty,1)<=1)return it;it.qty=num(it.qty)-1;var n=mkItem(clone(it));n.id=uid("i");n.qty=1;S.items.push(n);return n;}
function toStorage(it){if(!it)return;var same=S.items.filter(function(x){return x!==it&&x.loc==="storage"&&x.name===it.name&&x.cat===it.cat&&(x.cat==="consumable"||x.cat==="material"||x.cat==="resource");})[0];
 if(same){same.qty=num(same.qty,1)+num(it.qty,1);S.items.splice(S.items.indexOf(it),1);}else it.loc="storage";}
function equip(id,slot){var it=itemById(id);if(!it)return;var cat=it.cat;
 if(cat==="weapon"&&!wMeets(it)){flash((it.name||"This weapon")+" needs rank "+it.req+" in "+(wTags(it).join(" or ")||"its type")+" to wield");return;}
 if(!slot){slot=SLOTS.filter(function(s){return s[2]===cat&&!slotItem(s[0]);}).map(function(s){return s[0];})[0]||SLOTS.filter(function(s){return s[2]===cat;}).map(function(s){return s[0];})[0];}
 if(!slot||SLOTCAT[slot]!==cat){flash("No "+(CATN[cat]||cat)+" slot for that item");return;}
 it=splitOne(it);
 if(it.twoSlot){slot="w1";["w1","w2"].forEach(function(k){var o=slotItem(k);if(o&&o!==it)toStorage(o);});}
 else{var o=slotItem(slot);if(o&&o!==it)toStorage(o);if(slot==="w2"){var w=slotItem("w1");if(w&&w.twoSlot)toStorage(w);}}
 it.loc=slot;logline("Equipped "+it.name);}
function toItemSlot(id){var it=itemById(id),d=compute();if(!it)return;
 for(var i=0;i<d.itemSlots;i++){if(!S.items.some(function(x){return x.loc==="is"+i;})){var one=num(it.qty,1)>1?splitOne(it):it;one.loc="is"+i;logline("Slotted "+one.name);return;}}
 flash("Item slots are full");}

/* ===================== API for character hooks ===================== */
var api={S:function(){return S;},compute:compute,log:logline,res:function(id){return num(S.res[id]);},setRes:resSet,
 addRes:function(id,n){resSet(id,num(S.res[id])+n);},spendTL:spendTL,afterTL:afterTL,takeDamage:takeDamage,heal:heal,
 effect:function(o){o.id=uid("e");S.effects.push(o);},flash:flash,uid:uid,num:num,mod:mod};
window.SheetAPI=api;

/* ===================== RENDER: SHELL ===================== */
var PANES=[];
function panes0(){var T=C.tabs||{};PANES=[{id:"turn",n:"Turn",g:"Table",c:"var(--brand)",eb:"Every round",bl:"Trackers, the transformation, action economy, damage, and everything you have ready by action type."},
 {id:"char",n:"Character",g:"Table",c:"#d9b154",eb:"The sheet",bl:"Level, classes, ability scores, saves, skills and defenses. Max HP, AC and DC recompute from these."},
 {id:"kit",n:"Kit",g:"Abilities",c:"#e0506b",eb:"Every ability",bl:"Filter by action type. Star an ability to pin it to the Turn tab loadout."}];
 (C.kitPanes||[]).forEach(function(p){PANES.push({id:p.id,n:p.n,g:"Abilities",c:p.c||"#c2abff",eb:p.eb||"",bl:p.bl||""});});
 if(T.spells)PANES.push({id:"spells",n:"Spells",g:"Abilities",c:"#7d5cc4",eb:"Spellcasting",bl:"Slots, known spells, and casting. Pin a spell to put it on the Turn tab."});
 (C.panes||[]).forEach(function(p){PANES.push({id:p.id,n:p.n,g:"Abilities",c:p.c||"#c2abff",eb:p.eb||"",bl:p.bl||"",html:p.html});});
 PANES.push({id:"equip",n:"Equipment",g:"Gear",c:"#d9b154",eb:"Worn and wielded",bl:"One head, one armor, one legs, one feet, two weapon slots, three accessories, plus item slots. Weapon ranks and Combat Infusions live here."},
  {id:"storage",n:"Storage",g:"Gear",c:"var(--dim)",eb:"Not carried",bl:"Wealth, recurring costs, and everything unequipped. Nothing here can be reached in combat."});
 if(T.battalions!==false)PANES.push({id:"bats",n:"Battalions",g:"Gear",c:"#d8434f",eb:"Battalions & Gambits",bl:"Real people, trained with real gold. Deploy one for its bonus, fire its gambit, and watch its Endurance."});
 if(T.companions)PANES.push({id:"comps",n:"Companions",g:"Gear",c:"#5fd2c0",eb:"Bonded",bl:"Mounts, familiars and bonded monsters. Their attacks appear in the damage calculator."});
 if(T.school!==false)PANES.push({id:"school",n:"School",g:"Life",c:"#d9b154",eb:"The academy",bl:"Servants, class grades and skills, clubs, and abilities still being learned."});
 PANES.push({id:"rules",n:"Rules",g:"Reference",c:"var(--dimmer)",eb:"Quick reference",bl:"The patch rules the trackers enforce."});}
function renderRail(){var h='<div class="rail-brand"><div class="nm">'+esc(C.name||"Character")+'</div><div class="eb">'+esc(C.epithet||"")+'</div><div class="lv" id="railLv"></div></div>'+
 '<button class="rail-search" data-a="pal">Search the sheet<span class="kbd">Ctrl K</span></button><div class="rail-nav">';
 var g="";PANES.forEach(function(p){if(p.g!==g){if(g)h+='</div>';g=p.g;h+='<div class="rail-sec"><div class="rail-grp">'+esc(g)+'</div>';}
  h+='<button class="rail-btn" data-a="pane" data-id="'+p.id+'">'+esc(p.n)+'<span class="ct" id="ct-'+p.id+'"></span></button>';});
 $("rail").innerHTML=h+'</div></div>';}
function buildPanes(){var h="";PANES.forEach(function(p){h+='<div class="pane" id="pane-'+p.id+'" data-name="'+esc(p.n)+'"><div class="pane-head"><h1>'+esc(p.n)+'</h1><p class="bl">'+esc(p.bl)+'</p></div><div id="body-'+p.id+'">'+(p.html||"")+'</div></div>';});
 $("panes").innerHTML=h;}
function showPane(id){if(!PANES.some(function(p){return p.id===id;}))id="turn";S.ui.pane=id;
 document.querySelectorAll(".pane").forEach(function(x){x.classList.toggle("on",x.id==="pane-"+id);});
 document.querySelectorAll(".rail-btn").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-id")===id);});}

/* ===================== RENDER: TRACKER BAR =====================
   One compact cell per vital. Tapping a cell's name opens its drawer, which holds everything that isn't needed every turn. */
var SMALL=window.matchMedia?window.matchMedia("(max-width:760px)"):{matches:false};
function vCell(id,name,color,chips,main,quick,foot,pct){var on=S.ui.vx===id;
 return '<div class="vc vc-'+id+(on?' open':'')+'" style="--vc:'+color+'"><button class="vc-h" data-a="vx" data-id="'+id+'" aria-expanded="'+on+'" title="'+(on?'Close':'Open')+' '+esc(name)+' details"><span>'+esc(name)+'</span>'+(chips||'')+'<i class="vc-car"></i></button>'+
  '<div class="vc-m">'+main+'</div>'+(pct!=null?'<div class="meter"><i style="width:'+clamp(pct,0,100)+'%"></i>'+(id==="tl"||id==="mor"?'<span class="mk" style="left:25%"></span><span class="mk" style="left:50%"></span>':'')+(id==="mor"?'<span class="mk" style="left:75%"></span>':'')+'</div>':'')+
  (!SMALL.matches&&quick?'<div class="vc-q">'+quick+'</div>':'')+(!SMALL.matches&&foot?'<div class="vc-f">'+foot+'</div>':'')+'</div>';}
function vStep(a,n,extra,label){return '<button class="btn stp" data-a="'+a+'" data-n="'+n+'"'+(extra||'')+' aria-label="'+esc(label)+'">'+(n<0?'−':'+')+'</button>';}
function renderBar(d){var cells="",dr={},sm=SMALL.matches,o=S.ui.vx||"";
 /* hit points */
 var hpq='<input class="num amt" type="number" id="dmgIn" placeholder="amount" aria-label="Damage or healing amount" inputmode="numeric"><button class="btn sm dgr" data-a="dmg" title="Take this much damage">Hit</button>'+(d.adrNow?'<button class="btn sm dgr" data-a="dmgadr" title="An attack that hit you: ADR comes off first">Hit − '+uiAdr(d)+' ADR</button>':'')+'<button class="btn sm okb" data-a="healin">Heal</button>';
 cells+=vCell("hp","Hit points","#e0566a",(num(S.hp.temp)?'<b class="mini ok">+'+num(S.hp.temp)+' temp</b>':'')+(num(S.linkShield)?'<b class="mini ok">+'+num(S.linkShield)+' link</b>':'')+(uiBlk().on?'<b class="mini on">Block '+(BLK[uiBlk().r]||0)+'%</b>':'')+(S.hp.scar?'<b class="mini bad">scar '+S.hp.scar+'</b>':'')+(S.hp.burn?'<b class="mini bad">burned '+S.hp.burn+'</b>':''),
  vStep("hp",-10,'',"Take 10 damage")+'<input class="num big" type="number" data-b="hp.cur" value="'+S.hp.cur+'" aria-label="Current HP"><span class="of">/ '+d.hpMax+'</span>'+vStep("hp",10,'',"Heal 10"),hpq,"",d.hpMax?num(S.hp.cur)/d.hpMax*100:0);
 dr.hp='<div class="dr-g">'+(sm?'<div class="dr-c wide"><h5>Damage and healing</h5><div class="row">'+hpq+'</div></div>':'')+
  '<div class="dr-c wide"><h5>Block ladder</h5>'+uiBlkRow()+'</div><div class="dr-c"><h5>Reduction</h5>'+uiDrRow(d)+'</div>'+
  '<div class="dr-c"><h5>Temporary HP</h5><div class="row"><input class="num" type="number" data-b="hp.temp" value="'+S.hp.temp+'" aria-label="Temporary HP"><button class="btn sm" data-a="hpfull">Heal to full</button></div></div>'+
  '<div class="dr-c"><h5>Max HP</h5><p>'+d.dieSum+' dice + '+(d.totalLv*d.mod.con)+' CON'+(num(S.hpAdj)?' '+sgn(num(S.hpAdj))+' adjustment':'')+(d.im.hp?' '+sgn(d.im.hp)+' gear':'')+(num(S.hp.burn)?' − '+num(S.hp.burn)+' burned':'')+' = '+d.hpPre+(d.hpStatCut?' · statuses '+(d.hpStatCut>0?'−':'+')+Math.abs(d.hpStatCut):'')+(d.hpCeil<d.hpMax?' · healing stops at '+d.hpCeil:'')+'</p></div></div>';
 /* transformation limit */
 if(C.tl!==false){var st=d.st,tp=num(S.tl.cur)/d.tlMax*100,ov=num(S.tl.cur)-d.tlMax,tcol=st.lvl>=2&&st.on?"#e0566a":st.lvl===1&&st.on?"#e8b04a":"var(--brand)";
  var tlq=[-50,-20,-5,30].map(function(n){return '<button class="btn sm" data-a="tl" data-n="'+n+'">'+(n<0?'−':'+')+Math.abs(n)+'</button>';}).join("");
  cells+=vCell("tl","TL",tcol,(st.on||st.lvl?'<b class="mini '+(!st.on?'':st.lvl===0?'ok':st.lvl===1?'warn':'bad')+'">'+st.name+'</b>':'')+(ov>0?'<b class="mini bad" title="Above max until the end of your turn, then the excess becomes true damage in steps of 10">+'+ov+' over</b>':''),
   vStep("tl",-10,'',"Spend 10 TL")+'<input class="num big" type="number" data-b="tl.cur" value="'+S.tl.cur+'" aria-label="Current TL"><span class="of">/ '+d.tlMax+'</span>'+vStep("tl",10,'',"Regain 10 TL"),tlq,"",tp);
  dr.tl='<div class="dr-g">'+(sm?'<div class="dr-c wide"><h5>Spend or regain</h5><div class="row">'+tlq+'</div></div>':'')+
   '<div class="dr-c"><h5>By percent of max</h5><div class="row"><button class="btn sm" data-a="tlpct" data-n="-1">− take</button><input class="num w44" type="number" id="tlPctIn" value="'+(num(S.ui.tlPct)||10)+'" aria-label="Percent of max TL"><span class="sl">%</span><button class="btn sm" data-a="tlpct" data-n="1">+ add</button></div></div>'+
   '<div class="dr-c"><h5>Max TL</h5><div class="row"><input class="num" type="number" data-tlmax="1" value="'+d.tlMax+'" title="Typing here sets the adjustment; the formula is on the Character tab" aria-label="Max TL"><button class="btn sm" data-a="tlfull">Refill</button></div><p>(CON + '+d.tlStat.toUpperCase()+') × 10'+(num(S.tl.bonus)?' '+sgn(num(S.tl.bonus)):'')+(d.im.tl?' '+sgn(d.im.tl)+' gear':'')+(d.tlParts||[]).map(function(x){return ' '+sgn(x.v)+' '+esc(x.n);}).join("")+'</p></div>'+
   (st.on&&st.sur?'<div class="dr-c"><h5>Strain</h5><p>Abilities cost +'+st.sur+' TL · speed '+st.speed+' ft</p></div>':'')+(ov>0?'<div class="dr-c"><h5>Overflow</h5><p>'+tlOverDmg(ov)+' true damage at the end of your turn if it stays above max.</p></div>':'')+'</div>';}
 /* morale */
 var mt=moraleTier(S.mor.cur),M=MORALE[mt],mq='<button class="btn sm" data-a="mor" data-n="-30" data-o="1" title="Drained by someone else: capped at 30 a round">−30</button><button class="btn sm" data-a="mor" data-n="-10" data-o="0" title="Your own cost: ignores the cap">self −10</button><button class="btn sm" data-a="mor" data-n="15">+15</button>';
 cells+=vCell("mor","Morale",M.c,'<b class="mini" style="color:'+M.c+'">'+M.n+'</b>',
  vStep("mor",-10,' data-o="1"',"Morale drained by 10")+'<input class="num big" type="number" data-b="mor.cur" value="'+S.mor.cur+'" aria-label="Current morale"><span class="of">/ 200</span>'+vStep("mor",10,'',"Morale up 10"),mq,"",S.mor.cur/2);
 dr.mor='<div class="dr-g">'+(sm?'<div class="dr-c wide"><h5>Change morale</h5><div class="row">'+mq+'</div></div>':'')+'<div class="dr-c wide"><h5>'+M.n+' ('+M.lo+(M.hi>M.lo?' to '+M.hi:'')+')</h5><p>'+M.fx+'</p></div><div class="dr-c"><h5>This round</h5><p>Lost '+S.mor.lost+' of the 30 others can take from you'+(S.mor.shaken?' · Shaken DC +'+S.mor.shaken:'')+'</p></div></div>';
 /* defense */
 cells+=vCell("def","Defense","#d9b154",(d.acCapped?'<b class="mini warn">capped</b>':'')+(d.bat?'<b class="mini on">'+esc(d.bat.name)+'</b>':''),
  '<span class="dv"><b'+(d.acCapped?' class="amber"':'')+'>'+d.acNow+'</b><small>AC</small></span><span class="dv"><b>'+d.adrNow+'</b><small>ADR</small></span><span class="dv"><b>'+d.speedNow+'</b><small>speed</small></span><span class="dv dvx"><b>'+sgn(d.init)+'</b><small>init</small></span>',"",
  '<span>'+(d.rx?'Dodge '+sgn(d.rx.dodge)+' · Block '+sgn(d.rx.block)+' · Deflect '+sgn(d.rx.deflect):'Save DC '+d.dc+' · PB '+sgn(d.pb)+' · AC max '+d.acMax)+(num(S.sit.ac)||num(S.sit.adr)||num(S.sit.speed)?' · <b class="amber">situational on</b>':'')+'</span>',null);
 dr.def='<div class="dr-g"><div class="dr-c wide"><h5>Situational: spells, stances, cover</h5><div class="row"><span class="lbl">AC</span><input class="num w44" type="number" data-b="sit.ac" value="'+num(S.sit.ac)+'" aria-label="Situational AC"><span class="lbl">ADR</span><input class="num w44" type="number" data-b="sit.adr" value="'+num(S.sit.adr)+'" aria-label="Situational ADR"><span class="lbl">Speed</span><input class="num w44" type="number" data-b="sit.speed" value="'+num(S.sit.speed)+'" aria-label="Situational speed"><button class="btn sm" data-a="sitclear">Clear</button></div></div>'+
  '<div class="dr-c"><h5>Armor class</h5><p>'+esc(d.def.mode)+' · tier '+d.def.tier+' · AC maximum '+d.acMax+(d.acCapped?' (capped from '+d.acRaw+')':'')+(d.def.kind===""&&C.unarmored?' · Unarmored cap '+d.def.cap:'')+'</p></div>'+
  '<div class="dr-c"><h5>Reactions and saves</h5><p>'+(d.rx?'Dodge '+sgn(d.rx.dodge)+' · Block '+sgn(d.rx.block)+' · Deflect '+sgn(d.rx.deflect)+' · ':'')+'Initiative '+sgn(d.init)+' · Save DC '+d.dc+' · PB '+sgn(d.pb)+(d.st&&d.st.speed?' · strain '+d.st.speed+' ft':'')+(d.batHit?' · battalion '+sgn(d.batHit)+' to hit':'')+'</p></div>'+(d.def.tough?'<div class="dr-c"><h5>Overflow Toughness</h5><p>'+d.def.tough+' temp HP at the start of combat</p></div>':'')+'</div>';
 /* character resources */
 var br=(C.barRes||[]).map(function(id){return (C.resources||[]).filter(function(x){return x.id===id;})[0];}).filter(Boolean);
 function rq(r){return (r.steps||[1]).filter(function(x){return x>1;}).slice().reverse().map(function(x){return '<button class="btn sm" data-a="res" data-id="'+r.id+'" data-n="'+(-x)+'">−'+x+'</button>';}).join("")+'<button class="btn sm" data-a="resfull" data-id="'+r.id+'">Refill</button>';}
 if(br.length){var r0=br[0],m0=resMax(r0,d),v0=num(S.res[r0.id]),rest=br.slice(1),rc=r0.color||"var(--ac)";
  function big(r,m){return vStep("res",-1,' data-id="'+r.id+'"',r.name+" −1")+'<input class="num big" type="number" data-res="'+r.id+'" value="'+num(S.res[r.id])+'" aria-label="'+esc(r.name)+'">'+(m!=null?'<span class="of">/ '+m+'</span>':'')+vStep("res",1,' data-id="'+r.id+'"',r.name+" +1");}
  var lines=rest.map(function(r){var mx=resMax(r,d),s0=(r.steps||[1])[0];return '<div class="rl"><span title="'+esc(r.note||"")+'">'+esc(r.name)+'</span><button class="btn xs" data-a="res" data-id="'+r.id+'" data-n="'+(-s0)+'" aria-label="'+esc(r.name)+' −'+s0+'">−</button><input class="num" type="number" data-res="'+r.id+'" value="'+S.res[r.id]+'" aria-label="'+esc(r.name)+'">'+(mx!=null?'<small>/'+mx+'</small>':'')+'<button class="btn xs" data-a="res" data-id="'+r.id+'" data-n="'+s0+'" aria-label="'+esc(r.name)+' +'+s0+'">+</button></div>';}).join("");
  cells+=vCell("res",r0.name,rc,"",big(r0,m0),rest.length?'':rq(r0),rest.length?'<div class="rls">'+lines+'</div>':'',m0?v0/m0*100:null);
  dr.res='<div class="dr-g">'+br.map(function(r){var mx=resMax(r,d);return '<div class="dr-c"><h5>'+esc(r.name)+(mx!=null?' · '+num(S.res[r.id])+' / '+mx:'')+'</h5>'+(sm&&r!==r0?'<div class="row">'+vStep("res",-1,' data-id="'+r.id+'"',r.name+" −1")+'<input class="num" type="number" data-res="'+r.id+'" value="'+num(S.res[r.id])+'" aria-label="'+esc(r.name)+'">'+vStep("res",1,' data-id="'+r.id+'"',r.name+" +1")+'</div>':'')+'<div class="row">'+rq(r)+'</div>'+(r.note?'<p>'+esc(r.note)+'</p>':'')+'</div>';}).join("")+'</div>';}
 var fold=!!S.ui.fold,h='<div class="vstrip'+(br.length?'':' four')+(C.tl===false?' notl':'')+'"'+(fold?' hidden':'')+'>'+cells+'</div>';
 if(!fold&&dr[o])h+='<div class="vdrawer" data-for="'+o+'">'+dr[o]+'</div>';
 if(fold)h+='<div class="minibar"><button class="btn sm" data-a="fold">Show tracker</button>HP <b>'+S.hp.cur+'</b>'+((C.tl!==false)?' TL <b>'+S.tl.cur+'</b>':'')+' Morale <b>'+S.mor.cur+'</b> AC <b>'+d.acNow+'</b> Speed <b>'+d.speedNow+'</b></div>';
 h+='<div class="rrow"><button class="btn navb" data-a="nav" aria-label="Open the menu of tabs"><i></i><i></i><i></i></button><span class="rnd">Round <b>'+S.round+'</b></span>'+phaseHtml()+renderStatusRow(d)+
  '<span class="rr-tools"><button class="btn tool" data-a="undo" aria-label="Undo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/></svg><span>Undo</span></button><button class="btn tool" data-a="redo" aria-label="Redo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/></svg><span>Redo</span></button>'+
  '<span class="menuw"><button class="btn tool" data-a="menu" aria-expanded="'+MENU+'" aria-label="More: rests, export, reset"><span>More</span><i class="vc-car"></i></button>'+(MENU?'<div class="menu"><button data-a="combatstart">Start combat<small>Round 1, refills actions and battalion charges'+(d.def.tough?', +'+d.def.tough+' temp HP':'')+'</small></button><button data-a="short">Short rest</button><button data-a="long">Long rest</button><hr><button data-a="pal">Search the sheet<small>Ctrl K</small></button><button data-a="fold">'+(fold?'Show the tracker':'Hide the tracker')+'</button><hr><button data-a="export">Export a backup file</button><button data-a="import">Import a backup file</button><button data-a="wipe" class="bad">Reset this sheet</button></div>':'')+'</span></span></div>';
 h+=turnRemHtml();
 var b=$("bar");b.innerHTML=h;b.classList.toggle("dead",!!S.dead);
 $("railLv").innerHTML='Level '+d.level+S.classes.map(function(c){return '<span>'+esc(c.name)+' '+c.level+'</span>';}).join("");histPaint();}
var MENU=false;
document.addEventListener("click",function(e){if(MENU&&!(e.target.closest&&e.target.closest(".menuw"))){MENU=false;var m=document.querySelector(".menu");if(m)m.remove();}
 if(document.body.classList.contains("nav-on")&&!(e.target.closest&&e.target.closest("#rail,[data-a='nav']")))document.body.classList.remove("nav-on");});
if(SMALL.addEventListener)SMALL.addEventListener("change",function(){renderAll();});

/* ===================== TURN GUIDE ===================== */
/* What to do, in order, at the top of the Turn tab. Each character's page sets CHAR.guide (an object, or a function of (S, d) that returns one):
   plan   one line: how the character fights
   now    [[test(S,d), "advice", "Kit ability"?], ...]   shown only while the test holds
   turn   [["start|free|bon|act|end", "Heading", [entries]], ...]   the steps of a turn, in order
   react  [["When this happens", "Kit ability", "tip", options?], ...]
   open / big / low   [entries]   start of the fight, the big turn, when it goes wrong
   An entry is ["Kit ability", "tip", options?]. The name must match the Kit, which supplies the rules text, the cost and the pay button.
   "=Label" is a plain step with no Kit entry. Options: as (short name to show), form (true: only while transformed, false: only before; left out of the turn and reactions when it doesn't apply, dimmed in the other tabs),
   tl / res (a cost to check that the Kit entry doesn't carry), w(S,d) (show only when true),
   plain (still show it, without rules text, when an older save's equipment doesn't list it).
   Abilities the character hasn't taken yet are left out. */
var GD_TABS=[["turn","Your turn"],["react","Reactions"],["open","Fight starts"],["big","Big turn"],["low","In trouble"]],GD_OPEN={};
function gdConf(d){try{return typeof C.guide==="function"?C.guide(S,d):C.guide;}catch(e){if(window.console)console.error("guide",e);return null;}}
function gdKit(){var m={};kxAll().forEach(function(k){var n=String(k.a.n).toLowerCase(),o=m[n];if(!o||(!gdOwn(o)&&gdOwn(k)))m[n]=k;});return m;}
/* Taken = ticked in the Kit. If nobody has ticked or unticked it yet, a class-level requirement ("Rgr 14") is checked against the class levels. */
function gdOwn(k){if(k.a.lock)return false;if(!k.a.unlock||S.kitOwn[k.key])return true;if(S.kitOwn[k.key]===false)return false;
 var m=/^([A-Za-z]+) (\d+)$/.exec(k.a.req||""),re=m&&new RegExp("^"+m[1].split("").join("[a-z]*"),"i");
 return !!m&&S.classes.some(function(c){return re.test(c.name)&&num(c.level)>=num(m[2]);});}
function gdTest(f,d){try{return !!f(S,d);}catch(e){if(window.console)console.error("guide",e);return false;}}
function gdPhase(){if(!(S.combat&&S.combat.on))return "out";var P=phase();return P.en?"off":(num(S.round)<=1&&!P.st)?"open":"turn";}
function gdTab(){var ph=gdPhase()+S.round,g=S.ui.gd||{};if(g.tab&&g.ph===ph)return g.tab;var p=gdPhase();return p==="off"?"react":p==="open"?"open":"turn";}
/* Why an entry can't be used right now, or "" when it can. */
function gdBlock(k,o,step){var a=k?k.a:{},p=a.pay||{},tl=o.tl||p.tl,r=Object.assign({},p.res||{},o.res||{}),i;
 if(C.tx&&o.form===true&&!S.tx.on)return "after transforming";
 if(C.tx&&o.form===false&&S.tx.on)return "already transformed";
 if(!tl&&a.cost){i=/^(\d+) TL\b/.exec(a.cost);if(i)tl=num(i[1]);}
 if(tl&&C.tl!==false&&num(S.tl.cur)<tlCostFor(tl,true))return "needs "+tlCostFor(tl,true)+" TL";
 for(i in r)if(S.res[i]!=null&&num(S.res[i])<r[i]){var R=(C.resources||[]).filter(function(x){return x.id===i;})[0];return "no "+(R?R.name.replace(/ \(.*| ·.*/,""):i)+" left";}
 if(p.hp&&num(S.hp.cur)<=p.hp)return "needs "+p.hp+" HP";
 if(step==="react"&&S.eco.rx&&S.eco.rx.left<1)return "no reactions left";
 return "";}
function gdRow(kit,e,d,step,when){var n=e[0],o=e[2]||{},k=n.charAt(0)==="="?null:kit[n.toLowerCase()];
 if(o.w&&!gdTest(o.w,d))return "";
 if(C.tx&&o.form!=null&&o.form!==!!S.tx.on&&!/^(open|big|low)$/.test(step))return "";
 if(n.charAt(0)!=="="&&(k?!gdOwn(k):!o.plain))return "";
 var no=gdBlock(k,o,step),lab=o.as||(k?k.a.n:n.replace(/^=/,"")),id=step+"|"+n+"|"+(when||""),cost=k&&k.a.cost;
 var top=(when?'<span class="gd-w">'+esc(when)+'</span>':'')+'<span class="gd-n">'+esc(lab)+'</span>'+(cost?'<span class="tag gold">'+esc(cost)+'</span>':'')+(no?'<span class="tag gd-no">'+esc(no)+'</span>':'')+'<span class="gd-t">'+e[1]+'</span>';
 if(!k)return '<div class="gd-i'+(no?' off':'')+'"><div class="gd-s">'+top+'</div></div>';
 return '<details class="gd-i'+(no?' off':'')+'" data-gd="'+esc(id)+'"'+(GD_OPEN[id]?' open':'')+'><summary class="gd-s" title="Show the full rules">'+top+'</summary><div class="gd-x"><div>'+(k.a.text||"")+'</div><div class="row">'+
  (k.a.pay&&!no?'<button class="btn sm pri" data-a="pay" data-id="'+esc(k.key)+'">'+payLabel(k.a.pay)+'</button>':'')+(k.a.dmg?'<button class="btn sm" data-a="kxcalc" data-id="'+esc(k.key)+'">→ damage</button>':'')+'<button class="btn sm" data-a="gdgo" data-id="'+esc(k.key)+'">Open in the Kit</button></div></div></details>';}
function renderGuide(d){var G=gdConf(d);if(!G)return "";var kit=gdKit(),off=!!S.ui.gdOff,tab=gdTab(),h='<section id="guide" class="gd"><div class="gd-h"><h2>Turn guide</h2>';
 if(!off){h+='<div class="gd-tabs" role="tablist">';GD_TABS.forEach(function(t){if((G[t[0]]||[]).length)h+='<button class="chip'+(tab===t[0]?' on':'')+'" role="tab" aria-selected="'+(tab===t[0])+'" data-a="gdtab" data-id="'+t[0]+'">'+t[1]+'</button>';});h+='</div>';}
 h+='<button class="btn sm gd-hide" data-a="gdoff" aria-expanded="'+!off+'">'+(off?'Show':'Hide')+'</button></div>';
 if(off)return h+'</section>';
 if(G.plan)h+='<p class="gd-plan">'+G.plan+'</p>';
 var now=(G.now||[]).filter(function(x){if(x[2]){var k=kit[x[2].toLowerCase()];if(!k||!gdOwn(k))return false;}return gdTest(x[0],d);}).slice(0,4);
 if(S.eco.rx&&S.eco.rx.left<1&&S.combat&&S.combat.on)now.unshift([0,"No Dynamic Reactions left: you are <b>Vulnerable</b> until they refresh."]);
 if(now.length)h+='<div class="gd-now"><b>Right now</b><ul>'+now.map(function(x){return '<li>'+x[1]+(x[2]?' <button class="gd-l" data-a="gdgo" data-id="'+esc(kit[x[2].toLowerCase()].key)+'">Rules</button>':'')+'</li>';}).join("")+'</ul></div>';
 if(tab==="turn"){var P=phase();h+='<ol class="gd-steps">';(G.turn||[]).forEach(function(s){
   var used=s[0]==="start"?P.st:s[0]==="end"?P.en:s[0]==="bon"?S.eco.bon&&S.eco.bon.left<1:s[0]==="act"?(S.eco.act&&S.eco.act.left<1)||(S.eco.atk&&S.eco.atk.left<1):false;
   var rows=s[2].map(function(e){return gdRow(kit,e,d,s[0]);}).join("");if(!rows)return;
   h+='<li class="gd-step'+(used?' used':'')+'"><h3>'+esc(s[1])+(used?' <span class="tag">done</span>':'')+'</h3>'+rows+'</li>';});h+='</ol>';}
 else h+='<div class="gd-list">'+(G[tab]||[]).map(function(e){return tab==="react"?gdRow(kit,[e[1],e[2],e[3]],d,"react",e[0]):gdRow(kit,e,d,tab);}).join("")+'</div>';
 return h+'</section>';}
document.addEventListener("toggle",function(e){var t=e.target,id=t&&t.getAttribute&&t.getAttribute("data-gd");if(id)GD_OPEN[id]=t.open;},true);

/* ===================== RENDER: TURN ===================== */
function renderTurn(d){var h="";
 if(S.dead)h+='<div class="collapse"><h3>Dead</h3><p>Her max HP reached 0 while burning. No death saves. A long rest (or the DM) clears this flag.</p></div>';
 h+=renderGuide(d);
 if(C.tx)h+=txHome()?renderTxSummary(d):renderTx(d);
 h+='<section id="economy"><h2>Action economy <span class="sub2">action, bonus and attacks refill at end of round · reactions at start of turn</span></h2><div class="grid3">';
 econDefs().forEach(function(e){var st=S.eco[e.id];h+='<div class="res"><div class="rn">'+esc(e.name)+'<small>'+st.left+'/'+st.max+'</small></div><div class="pips">';
  for(var i=0;i<st.max;i++)h+='<button class="pip'+(i<st.left?' live':'')+'" data-a="eco" data-id="'+e.id+'" data-n="'+i+'" aria-label="'+esc(e.name)+' '+(i+1)+'"></button>';
  h+='<button class="btn sm" data-a="ecomax" data-id="'+e.id+'" data-n="-1">−</button><button class="btn sm" data-a="ecomax" data-id="'+e.id+'" data-n="1">+</button></div></div>';});
 h+='</div>'+renderReactRow(d)+'</section>';
 if((C.resources||[]).length){h+='<section id="resources"><h2>Resources</h2><div class="grid3">';
  C.resources.forEach(function(r){var mx=resMax(r,d),v=S.res[r.id];
   h+='<div class="res"'+(r.color?' style="border-left:3px solid '+r.color+'"':'')+'><div class="rn">'+esc(r.name)+'<small>'+esc(r.note||"")+'</small></div><div class="row" style="margin-top:6px">';
   (r.steps||[1]).slice().reverse().forEach(function(s){h+='<button class="btn sm" data-a="res" data-id="'+r.id+'" data-n="'+(-s)+'">−'+s+'</button>';});
   h+='<input class="num w44" type="number" data-res="'+r.id+'" value="'+v+'">'+(typeof r.max==="number"&&!r.maxFn&&r.min==null?'<span class="sl">/</span><input class="num w44" type="number" data-resmax="'+r.id+'" value="'+mx+'" title="Max">':(mx!=null?'<span class="sl">/ '+mx+'</span>':''));
   (r.steps||[1]).forEach(function(s){h+='<button class="btn sm" data-a="res" data-id="'+r.id+'" data-n="'+s+'">+'+s+'</button>';});
   h+='</div>'+(mx!=null&&mx>0?'<div class="meter"><i style="width:'+clamp((v-(r.min||0))/(mx-(r.min||0))*100,0,100)+'%;background:'+(r.color||"var(--ac)")+'"></i></div>':'')+'</div>';});
  h+='</div></section>';}
 if(d.monkL>0)h+=renderMonk(d);
 h+=uiPctPanel(d);
 h+=renderDmg(d);
 h+='<section id="loadout"><h2>Ready to use <span class="sub2">equipped gear · infusions · abilities pinned with ★ in the Kit</span></h2>'+renderLoadout(d)+'</section>';
 h+='<section id="effects"><h2>Effects &amp; marks <span class="sub2">rounds tick down at end of round · 0 = indefinite</span></h2><p class="note" style="margin-top:0">Guide statuses (Chilled, Bleed…) live in the <b>STATUS</b> row up top. Use this for marks, buffs and anything else.</p><div class="row">';
 (C.effectPresets||[]).forEach(function(p,i){h+='<button class="btn sm" data-a="fxpreset" data-n="'+i+'">+ '+esc(p.name)+'</button>';});
 h+='</div><div class="form" style="margin-top:8px"><div class="fld"><span class="lbl">Effect</span><input type="text" id="fxName" placeholder="name"></div><div class="fld"><span class="lbl">On</span><input type="text" id="fxTarget" placeholder="self or target"></div><div class="fld"><span class="lbl">Rounds</span><input class="num" type="number" id="fxRounds" value="1"></div><div class="fld"><span class="lbl">Note</span><input type="text" id="fxNote"></div><button class="btn" data-a="fxadd" style="height:32px">Add</button></div>';
 if(!S.effects.length)h+='<div class="empty">Nothing active.</div>';
 S.effects.forEach(function(e){h+='<div class="ab-row row"><b class="cz" style="font-size:15px;color:#fff">'+esc(e.name)+'</b><span class="chip">'+esc(e.target||"")+'</span><span class="sub" style="margin:0;flex:1">'+esc(e.note||"")+'</span><button class="btn sm" data-a="fxr" data-id="'+e.id+'" data-n="-1">−</button><span class="cur" style="font-size:15px">'+(num(e.rounds)?e.rounds+' rnd':'∞')+'</span><button class="btn sm" data-a="fxr" data-id="'+e.id+'" data-n="1">+</button><button class="btn sm dgr" data-a="fxdel" data-id="'+e.id+'">×</button></div>';});
 h+='</section>';
 $("body-turn").innerHTML=h;}
/* NPC TEMPERAMENT (rules.html #npc-temperament): sealed NPC sheets roll the NPC's Dynamic Reaction when its Read fails.
   DM 2026-12-25: Aggressive holds only on a 6; Calculating = favored 1-3, other 4-5, Hold 6. */
var IS_NPC=!!C.npc||/\/dm\//.test(String(location.pathname||""));
var TEMPER={Guarded:[["Block",1,3],["Dodge",4,5],["Hold",6,6]],Evasive:[["Dodge",1,3],["Block",4,4],["Hold",5,6]],Balanced:[["Block",1,2],["Dodge",3,4],["Hold",5,6]],
 Aggressive:[["Block",1,2],["Dodge",3,5],["Hold",6,6]],Calculating:[["fav",1,3],["other",4,5],["Hold",6,6]]};
function tmprRes(T,r){var row=TEMPER[T.t]||TEMPER.Balanced,x=row.filter(function(e){return r>=e[1]&&r<=e[2];})[0],n=x?x[0]:"Hold";
 if(n==="fav")n=T.fav||"Block";else if(n==="other")n=(T.fav==="Dodge"?"Block":"Dodge");if(n==="Block"&&T.monk)n="Block or Parry";return n;}
function tmprRow(T){return (TEMPER[T.t]||TEMPER.Balanced).map(function(e){var n=e[0]==="fav"?(T.fav||"Block")+" (favored)":e[0]==="other"?(T.fav==="Dodge"?"Block":"Dodge"):e[0];return n+" "+(e[1]===e[2]?e[1]:e[1]+"–"+e[2]);}).join(" · ");}
function tmprRoll(mode){var T=S.temper,out;
 if(mode==="feint")out="Read showed a Feint → Hold";
 else{var r=1+Math.floor(Math.random()*6),n=tmprRes(T,r);out="d6 "+r+" → "+n;
  if(n==="Hold"&&(mode==="real"||T.bitten)){var r2=1+Math.floor(Math.random()*6);out+=" · reroll Hold ("+(mode==="real"?"saw a real attack":"Bitten")+"): d6 "+r2+" → "+tmprRes(T,r2);}}
 T.last=out;logline("Temperament ("+T.t+"): "+out);flash(out);}
function tmprFeint(){var T=S.temper,r=1+Math.floor(Math.random()*4),on=T.rank==="Elite Boss"?2:1,f=r<=on;
 var out="d4 "+r+" → "+(f?"Feint (DM picks the Feint that fits)":"real attack");T.last=out;logline("NPC feint check ("+T.rank+"): "+out);flash(out);}
function renderTemper(){var T=S.temper,h='<div class="card" style="margin-top:10px"><div class="row"><b class="cz" style="color:#fff">NPC temperament</b><select class="sel" data-b="temper.t">'+Object.keys(TEMPER).map(function(k){return '<option'+(T.t===k?' selected':'')+'>'+k+'</option>';}).join("")+'</select>'+
  (T.t==="Calculating"?'<span class="lbl" style="margin:0">favored</span><select class="sel" data-b="temper.fav">'+["Block","Dodge"].map(function(k){return '<option'+(T.fav===k?' selected':'')+'>'+k+'</option>';}).join("")+'</select>':'')+
  '<label class="sub" style="margin:0"><input type="checkbox" data-b="temper.bitten"'+(T.bitten?' checked':'')+'> Bitten</label><label class="sub" style="margin:0"><input type="checkbox" data-b="temper.monk"'+(T.monk?' checked':'')+'> Monk (Block → Parry)</label></div>'+
  '<p class="sub">d6 on a failed Read: '+esc(tmprRow(T))+'. Bitten: reroll Hold. A Read that shows a Feint holds; a Read that shows a real attack rerolls Hold.</p>'+
  '<div class="row"><button class="btn sm pri" data-a="tmpr" data-id="fail">Read failed: roll d6</button><button class="btn sm" data-a="tmpr" data-id="real">Read saw a real attack</button><button class="btn sm" data-a="tmpr" data-id="feint">Read saw a Feint</button>'+
  '<span style="margin-left:auto" class="row"><select class="sel" data-b="temper.rank">'+["Soldier","Elite Boss"].map(function(k){return '<option'+(T.rank===k?' selected':'')+'>'+k+'</option>';}).join("")+'</select><button class="btn sm" data-a="tmprf" title="NPC with Tempo left: d4 on each attack. Soldier Feints on 1, Elite Boss on 1–2">NPC feint check (d4)</button></span></div>'+
  (T.last?'<p class="mono" style="font-size:13px;color:#fff;margin-top:6px">'+esc(T.last)+'</p>':'')+'</div>';return h;}
function renderReactRow(d){var rx=S.eco.rx||{left:0,max:0},t=num(S.res.tempo),tm=d.pb;
 var h='<div class="card" style="margin-top:10px"><div class="row"><b class="cz" style="color:#fff">Dynamic Reactions</b><span class="chip'+(rx.left?' ok':' bad')+'">'+rx.left+'/'+rx.max+(rx.left?'':' · Vulnerable')+'</span>';
 ["Block","Dodge"].concat(d.monkL>=2?["Parry"]:[]).concat(["Riposte","Help (save)","Team Attack"]).forEach(function(n){h+='<button class="btn sm" data-a="drx" data-id="'+n+'"'+(rx.left?'':' disabled')+'>'+n+'</button>';});
 h+='<span style="margin-left:auto" class="row"><b class="cz" style="color:var(--veil)">Tempo</b><span class="chip">'+t+'/'+tm+'</span><button class="btn sm" data-a="deflect"'+(t?'':' disabled')+' title="Block active, incoming melee: cancel the hit and act immediately">Deflect</button><button class="btn sm" data-a="feint" data-id="off"'+(t?'':' disabled')+' title="Your turn, replaces one attack">Feint</button><button class="btn sm" data-a="feint" data-id="react"'+(t&&rx.left?'':' disabled')+' title="Enemy turn: 1 Dynamic Reaction + 1 Tempo">Reactive feint</button></span></div>'+
  '<p class="sub">3 per round for every special-or-higher creature, refreshed at the end of each round. Declare before the roll (Block, Dodge'+(d.monkL>=2?', Parry':'')+'). At 0 you are Vulnerable to Takedowns. Tempo = PB, refreshed on a short rest.'+(num(S.drBonus)?' Other sources '+sgn(num(S.drBonus))+'.':'')+'</p></div>';
 return h+(IS_NPC?renderTemper():'');}
function renderMonk(d){var L=d.monkL,kc=L>=20?0:1,fl=S.eco.fl?{left:S.eco.fl.left,max:S.eco.fl.max}:{left:num(S.monk.fl),max:num(S.monk.flMax)},n=maDice(L),ki=num(S.res.ki),kiMax=jtKi(L);
 var h='<section id="monk"><h2>Monk <span class="sub2">J.T.\'s Revised Monk · monk level '+L+'</span></h2><div class="card">';
 h+='<div class="row"><b class="cz" style="color:var(--ac)">Ki</b><button class="btn sm" data-a="res" data-id="ki" data-n="-1">−</button><span class="cur" style="font-size:18px">'+ki+'</span><span class="sl">/ '+kiMax+'</span><button class="btn sm" data-a="res" data-id="ki" data-n="1">+</button><span class="sub" style="margin:0">max(4, 2 × '+L+')'+(Math.floor(L/10)?' + '+5*Math.floor(L/10):'')+' · short rest</span></div>';
 h+='<div class="row" style="margin-top:10px"><button class="btn pri" data-a="flurry">Flurry of Blows · '+(L>=10?3:2)+' strikes · '+kc+' Ki</button><span class="lbl" style="margin:0">Strikes</span><span class="pips" style="margin:0">';
 for(var i=0;i<fl.max;i++)h+='<button class="pip'+(i<fl.left?' live':'')+'" data-a="flstrike" title="Tick a strike when you make it"></button>';
 h+=(fl.max?'':'<span class="sub" style="margin:0">none this turn</span>')+'</span>'+
  '<button class="btn sm" data-a="monkbon" data-id="Patient Defense (Disengage)" data-free="1">Patient Defense</button><button class="btn sm" data-a="monkbon" data-id="Patient Defense + Dodge">+ Dodge ('+kc+' Ki)</button><button class="btn sm" data-a="monkbon" data-id="Step of the Wind (Dash)" data-free="1">Step of the Wind</button><button class="btn sm" data-a="monkbon" data-id="Step of the Wind + Disengage">+ Disengage ('+kc+' Ki)</button></div>';
 h+='<table style="margin-top:10px"><tr><th>Unarmed weapon</th><th class="n">Damage</th><th>Type</th><th>Trait</th></tr>';
 MA_WEAPONS.forEach(function(w){var k=findKitByName(w[0]);h+='<tr><td>'+w[0]+'</td><td class="n">'+n+'d'+w[1]+(k&&k.a.cost?' <span class="sub" style="margin:0">('+esc(k.a.cost)+')</span>':'')+'</td><td>'+w[2]+'</td><td>'+w[3]+'</td></tr>';});
 h+='</table><p class="sub">'+n+' dice per strike at monk '+L+' (+1 die at 5, 10 and 17). Athletic Flow: after any hit in a chain, grapple or shove as a free action.</p>';
 h+='<div class="grid2" style="margin-top:8px">';JT_FEATURES.forEach(function(f){var on=L>=f[0];h+='<div class="ab-row"'+(on?'':' style="opacity:.5"')+'><b class="cz" style="color:#fff">'+f[1]+'</b> <span class="tag'+(on?' veil':'')+'">monk '+f[0]+(on?' · online':'')+'</span><p style="font-size:14.5px;margin-top:3px">'+f[2]+'</p></div>';});
 return h+'</div></div></section>';}
function findKitByName(n){var all=allKit();for(var i=0;i<all.length;i++)if(all[i].a.n===n)return all[i];return null;}
function renderTx(d){var T=C.tx,st=d.st,u=upkeep(d),h='<section id="transform"><div class="tx">';
 h+='<div class="tx-top"><div><div class="tx-name">'+esc(T.name)+'</div><div class="tx-sub">'+(S.tx.on?(u.mode?esc(u.mode.name)+' channelled':'active, unchannelled'):(S.tx.locked?'locked until a long rest':'dormant'))+' · TL '+S.tl.cur+'/'+d.tlMax+(S.tx.burning?' · BURNING':'')+'</div></div><div class="row">';
 if(!S.tx.on)h+='<button class="btn pri lg" data-a="txon"'+(S.tx.locked?' disabled':'')+'>Raise, '+T.activate+' TL</button>';
 else h+='<button class="btn lg" data-a="txpay">Pay upkeep now</button><button class="btn lg dgr" data-a="txoff">End transformation</button>';
 h+='</div></div>';
 if(T.toggles&&T.toggles.length){h+='<div class="row" style="margin-top:10px">';T.toggles.forEach(function(t){h+='<button class="chip'+(S.tx.tog[t.id]?' on':'')+'" data-a="txtog" data-id="'+t.id+'" title="'+esc(t.note||"")+'">'+esc(t.name)+'</button>';});h+='</div>';}
 if(T.modes){h+='<div class="modes">';T.modes.forEach(function(m){h+='<button class="mode'+(S.tx.mode===m.id?' on':'')+'" style="--fc:'+m.color+'" data-a="chan" data-id="'+m.id+'"><div class="mn">'+esc(m.name)+'</div><div class="mi">'+esc(m.role||"")+' · '+m.upkeep+' TL a round'+(S.tx.mode===m.id?' · channelled':' · channel '+tlCostFor(T.channel||0,true)+' TL')+'</div></button>';});h+='</div>';}
 var net=u.gain-u.cost;
 h+='<p class="cost" style="margin-top:10px">Upkeep '+u.base+(u.cut?' − '+u.cut:'')+(u.add?' + '+u.add:'')+' = <b>'+u.cost+'</b>'+(u.gain?' · gain +'+u.gain:'')+' · net '+sgn(net)+' a round'+(S.tx.on&&net<0?' · about '+Math.floor(num(S.tl.cur)/-net)+' rounds left':'')+(abCut()?' · abilities −'+abCut():'')+(st.on&&st.sur?' · strain +'+st.sur:'')+'</p>';
 h+='<div class="ladder">';
 [["Strained","TL < 50% · < "+Math.ceil(d.tlMax/2),["Disadvantage on CON saves to maintain concentration","Transformation abilities cost +5 TL","−10 ft speed"],""],
  (T.tier2&&T.tier2.lines)?[T.tier2.name,"TL < 25% · < "+Math.ceil(d.tlMax/4),T.tier2.lines,"frac"]:["Fractured","TL < 25% · < "+Math.ceil(d.tlMax/4),["Takes 20% of max HP as non-regenerable damage"+(S.tx.fracAmt&&S.tx.fractured?" ("+S.tx.fracAmt+" applied)":""),"Transformation abilities cost +10 TL total","Disadvantage on all CON checks","−15 ft movement"],"frac"],
  ["Collapse","TL = 0",["Revert: transformation ends, stunned 1 round, no retransforming until a long rest","Burn: stay transformed, pay upkeep out of max HP. Max HP 0 means death, no save"],"col"]].forEach(function(r,i){
  var on=st.on&&st.lvl>=i+1;h+='<div class="lad'+(on?' on '+r[3]:'')+'"><div class="nm">'+r[0]+'<small>'+r[1]+'</small></div><ul>'+r[2].map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul></div>';});
 h+='</div>';
 if(S.tx.collapse==="pending")h+='<div class="collapse"><h3>Collapse. Choose.</h3><p>TL has hit 0 with the transformation up.</p><div class="row" style="margin-top:9px"><button class="btn lg" data-a="revert">Revert</button><button class="btn lg dgr" data-a="burn">Burn</button></div></div>';
 h+='<div class="log">'+S.log.slice(-6).reverse().map(function(t){return '<div>'+esc(t)+'</div>';}).join("")+'</div>';
 return h+'</div></section>';}
function allKit(){var out=[];(C.kit||[]).concat(kxLive()).forEach(function(sec){(sec.items||[]).forEach(function(a){out.push({key:sec.id+":"+a.n,sec:sec,a:a});});});
 S.kitCustom.forEach(function(a){out.push({key:"custom:"+a.id,sec:{id:"custom",title:"Custom"},a:a,custom:true});});return out;}
function costStr(a){var p=[];if(a.cost)p.push(a.cost);return p.join(" · ");}
function renderLoadout(d){var cols={};KINDS.forEach(function(k){cols[k[0]]=[];});
 equipped().forEach(function(it){
  if(it.cat==="weapon"&&(it.atk||it.dmg))cols.attack.push({n:it.name,src:"weapon",c:[it.atk,it.dmg].filter(Boolean).join(" · "),t:it.desc||""});
  (it.abilities||[]).forEach(function(a){(cols[a.kind]||cols.passive).push({n:a.name,src:it.name,c:a.cost,t:a.text});});});
 (d.aprops||[]).forEach(function(p){cols.passive.push({n:p.n,src:"armor · "+p.src+" · "+p.band,c:p.vlab,t:esc(p.line)});});
 S.inf.filter(function(f){return f.eq;}).forEach(function(f){cols.attack.push({n:f.name,src:"infusion · "+f.weapon,c:f.dur+" dur",t:esc(f.text)});});
 (S.star||[]).forEach(function(x){cols.attack.push({n:"★ "+x.name,src:"Star infusion · any weapon",c:x.used?"used this encounter":"no durability · 1/encounter",t:esc(x.text)});});
 for(var tk in TRAIT_ON){var tt=TRAIT_ON[tk];cols.passive.push({n:tt.n,src:"class trait · "+tt.cls+" "+tt.g,c:"",t:esc(tt.t)});}
 allKit().forEach(function(k){if(S.kitPin[k.key])(cols[k.a.k]||cols.passive).push({n:k.a.n,src:k.sec.title,c:costStr(k.a),t:k.a.text});});
 var dbt=deployedBat();if(dbt&&num(dbt.end)>0)(dbt.gambits||[]).forEach(function(g){var L=gambitLine(dbt,g,d);(cols[L.kind]).push({n:g.name,src:"gambit · "+dbt.name+" · "+dbt.ch+"/"+dbt.chMax+" charges",c:num(g.cost)+" End"+(g.dmg?" · "+g.dmg:""),t:esc(L.txt+(g.desc?". "+g.desc:""))});});
 ((S.spells||{}).list||[]).forEach(function(x){if(x.pin)(cols[x.kind||"action"]||cols.action).push({n:x.name,src:"spell · "+(num(x.lvl)?"level "+x.lvl:"cantrip"),c:x.dmg||"",t:esc(x.desc||"")});});
 var h='<div class="loadout">';KINDS.forEach(function(k){var L=cols[k[0]];if(!L.length)return;
  h+='<div class="lo-col"><h4 class="cz k-'+k[0]+'" style="border:none">'+k[1]+' <span class="sub2">'+L.length+'</span></h4>';
  L.forEach(function(x){h+='<details><summary><span>'+esc(x.n)+'</span>'+(x.c?'<span class="tag k-'+k[0]+'">'+esc(x.c)+'</span>':'')+'<span class="src">'+esc(x.src)+'</span></summary><p>'+x.t+'</p></details>';});h+='</div>';});
 return h+'</div>';}

/* ===================== RENDER: CHARACTER ===================== */
function renderChar(d){var h='<section id="identity"><h2>Identity</h2><div class="dl">';
 (C.identityFields||["Name","Race","Age","Alignment","Background","Deity"]).forEach(function(f){h+='<div><dt>'+esc(f)+'</dt><dd><input type="text" data-b="ident.'+f+'" value="'+esc(S.ident[f]||"")+'"></dd></div>';});
 h+='</div></section>';
 h+='<section id="levels"><h2>Level &amp; classes <span class="sub2">proficiency from character level · HP from the class table</span></h2>';
 h+='<div class="row"><span class="lbl" style="margin:0">Character level</span><button class="btn" data-a="lvl" data-n="-1">−</button><input class="num" type="number" data-b="level" value="'+S.level+'"><button class="btn" data-a="lvl" data-n="1">+</button><span class="chip on">PB '+sgn(d.pb)+'</span><span class="chip">class levels '+d.totalLv+'</span></div>';
 h+='<table><tr><th>Class</th><th class="n">Level</th><th class="n">Hit die</th><th class="n">HP</th><th>Extra Attack at</th><th></th></tr>';
 S.classes.forEach(function(c,i){h+='<tr><td><input type="text" data-b="classes.'+i+'.name" value="'+esc(c.name)+'"></td><td class="n"><input class="num w44" type="number" data-b="classes.'+i+'.level" value="'+c.level+'"></td><td class="n"><select class="sel" data-b="classes.'+i+'.die">'+[6,8,10,12].map(function(x){return '<option value="'+x+'"'+(num(c.die)===x?' selected':'')+'>d'+x+'</option>';}).join("")+'</select></td><td class="n">'+(num(c.level)*num(c.die))+'</td><td><input type="text" class="eaIn" data-a2="eaedit" data-n="'+i+'" value="'+esc((c.ea||[]).join(", "))+'" placeholder="e.g. 5, 11, 20" style="width:110px" title="Class levels that add an attack"></td><td><button class="btn sm dgr" data-a="cldel" data-n="'+i+'">×</button></td></tr>';});
 h+='</table><p class="mono" style="font-size:12.5px;margin:4px 0 8px">Attacks per Attack action: 1'+d.eaParts.map(function(p){return ' + '+p.k+' '+esc(p.n)+' ('+p.at.join(", ")+')';}).join("")+d.attackExtras.map(function(x){return ' + '+x.k+' '+esc(x.n);}).join("")+(num(S.atkBonus)?' '+sgn(num(S.atkBonus))+' other sources':'')+' = <b style="color:#fff">'+d.attacks+'</b> · Dynamic Reactions '+d.drMax+(d.stillness?' · Stillness of Mind: all saves proficient':'')+' <span class="lbl" style="display:inline;margin:0 0 0 8px">other attacks</span><input class="num w44" type="number" data-b="atkBonus" value="'+num(S.atkBonus)+'"><span class="lbl" style="display:inline;margin:0 0 0 8px">other DR</span><input class="num w44" type="number" data-b="drBonus" value="'+num(S.drBonus)+'"></p>'+
  '<div class="row"><button class="btn sm" data-a="cladd">+ class</button><span class="lbl" style="margin:0 0 0 auto">HP adjustment</span><input class="num w44" type="number" data-b="hpAdj" value="'+S.hpAdj+'">'+(num(S.hpAdj)!==hpAdjDef()?'<button class="btn sm" data-a="hpadjreset" title="Back to the calculated max HP">reset</button>':'')+'</div>';
 h+='<p class="note mono" style="font-size:12.5px">Max HP = '+d.dieSum+' (hit die max × class levels) + '+d.totalLv+' × CON '+sgn(d.mod.con)+(num(S.hpAdj)?' '+sgn(num(S.hpAdj))+' adjustment':'')+(d.im.hp?' '+sgn(d.im.hp)+' gear':'')+' = <b>'+d.hpBase+'</b>'+(S.hp.burn?' · −'+S.hp.burn+' burned':'')+'</p>';
 if(C.levelNote)h+='<div class="flag">'+C.levelNote+'</div>';
 h+='<div class="row" style="margin-top:8px"><span class="lbl" style="margin:0">Hit dice</span><button class="btn sm" data-a="hd" data-n="-1">spend</button><span class="cur" style="font-size:17px">'+S.hd.cur+'</span><span class="sl">/</span><input class="num w44" type="number" data-b="hd.max" value="'+S.hd.max+'"><span class="lbl" style="margin:0 0 0 14px">Death saves</span>';
 ["s","f"].forEach(function(k){for(var i=0;i<3;i++)h+='<button class="pip'+(S.death[k]>i?' live':'')+'" style="'+(k==="f"?'--ac:#d8434f;':'--ac:#5fd2c0;')+'" data-a="death" data-id="'+k+'" data-n="'+i+'"></button>';h+='<span style="width:8px"></span>';});
 h+='</div></section>';
 h+='<section id="vitals"><h2>Vitals</h2><div class="vitals">'+
  vit("Armor class",d.acNow+(d.acCapped?"*":""),"max "+d.acMax+" · "+d.def.mode+(num(S.sit.ac)?" · situational "+sgn(num(S.sit.ac)):""),1)+vit("ADR",d.adrNow,d.def.kind?d.def.kind+" armor":"none")+vit("Initiative",sgn(d.init),"DEX"+(C.initAddsPB?" + PB":"")+(num(S.initMisc)?" "+sgn(num(S.initMisc)):"")+(d.im.init?" "+sgn(d.im.init)+" gear":""))+
  vit("Speed",d.speedNow+" ft",d.st&&d.st.speed?"strain "+d.st.speed:"base "+S.speed)+vit("Proficiency",sgn(d.pb),"level "+d.level)+vit("Save DC",d.dc,"8 + PB + "+(C.spellStat||"wis").toUpperCase()+(num(S.dcMisc)?" "+sgn(num(S.dcMisc)):""),1)+vit("Spell attack",sgn(d.spellAtk),"PB + "+(C.spellStat||"wis").toUpperCase())+vit("Passive Perc.",d.passive,"")+
  ((C.tl!==false)?vit("Max TL",d.tlMax,"see TL below",1):"")+vit("Item slots",d.itemSlots,"")+'</div>'+
  '<div class="row"><span class="lbl" style="margin:0">Base speed</span><input class="num w44" type="number" data-b="speed" value="'+S.speed+'"><span class="lbl" style="margin:0 0 0 10px">Init misc</span><input class="num w44" type="number" data-b="initMisc" value="'+S.initMisc+'"><span class="lbl" style="margin:0 0 0 10px">DC misc</span><input class="num w44" type="number" data-b="dcMisc" value="'+S.dcMisc+'"><span class="lbl" style="margin:0 0 0 10px">Base item slots</span><input class="num w44" type="number" data-b="itemSlotsBase" value="'+S.itemSlotsBase+'"></div></section>';
 if((C.tl!==false)){h+='<section id="tlformula"><h2>Transformation Limit <span class="sub2">(CON + one stat) × 10 + bonus</span></h2><div class="card">'+
  '<div class="row"><span class="lbl" style="margin:0">Paired stat</span><select class="sel" data-b="tl.stat">'+STATS.filter(function(x){return x[0]!=="con";}).map(function(x){return '<option value="'+x[0]+'"'+(d.tlStat===x[0]?' selected':'')+'>'+x[0].toUpperCase()+'</option>';}).join("")+'</select>'+
  '<span class="lbl" style="margin:0 0 0 12px">Bonus</span><input class="num w44" type="number" data-b="tl.bonus" value="'+num(S.tl.bonus)+'" title="Racial, class or story bonus">'+
  '<span class="lbl" style="margin:0 0 0 12px">± %</span><input class="num w44" type="number" data-b="tl.adjPct" value="'+num(S.tl.adjPct)+'" title="Percent change to max TL from abilities (e.g. Governor +5% per core); stacks with everything else">'+'<span class="lbl" style="margin:0 0 0 12px">± Adjustment</span><input class="num w44" type="number" data-b="tl.adj" value="'+num(S.tl.adj)+'" title="Temporary or DM changes. Typing a max on the top bar sets this.">'+(num(S.tl.adj)?'<button class="btn sm" data-a="tladjclear" title="Clear adjustment">↺</button>':'')+'</div>'+
  '<p class="mono" style="font-size:13px;margin-top:8px">(CON '+sgn(d.mod.con)+' + '+d.tlStat.toUpperCase()+' '+sgn(d.mod[d.tlStat])+') × 10 = '+d.tlBase+(num(S.tl.bonus)?' '+sgn(num(S.tl.bonus))+' bonus':'')+(d.im.tl?' '+sgn(d.im.tl)+' gear':'')+(d.tlLegacy?' · formula '+d.tlFormula:'')+(d.tlParts||[]).map(function(x){return ' '+sgn(x.v)+' '+esc(x.n);}).join("")+' = <b style="color:#fff">'+d.tlMax+'</b></p>'+
  (d.im.tl?'<p class="sub">Gear: '+equipped().filter(function(it){return num((it.mods||{}).tl);}).map(function(it){return esc(it.name)+' '+sgn(num(it.mods.tl));}).join(" · ")+'</p>':'')+
  '<p class="note">Uses ability modifiers. Gear bonuses come from items with a TL bonus in their equipment editor. The adjustment is for anything temporary; clear it when it ends.</p></div></section>';}
 var df=d.def;h+='<section id="defense"><h2>Defense <span class="sub2">armor overhaul</span></h2><div class="card"><h3>'+esc(df.mode)+' <span class="tag gold">tier '+df.tier+'</span></h3>'+
  '<p class="mono" style="font-size:13px">AC '+df.formula+(df.raw>df.cap?' → '+(df.kind?'AC Maximum ':'Unarmored cap ')+df.cap:'')+(d.im.ac?' '+sgn(d.im.ac)+' gear':'')+' = <b>'+df.ac+'</b>'+(num(S.sit.ac)?' · '+sgn(num(S.sit.ac))+' situational':'')+(d.bat&&num(d.bat.dep.ac)?' · '+sgn(num(d.bat.dep.ac))+' '+esc(d.bat.name):'')+' → <b style="color:#fff">'+d.acNow+'</b> / AC Maximum '+d.acMax+(d.acCapped?' <span class="amber">(capped from '+d.acRaw+')</span>':'')+'</p>'+
  (!df.kind&&C.unarmored?'<p class="sub">Unarmored Defense: tier '+df.tier+' from character level '+d.level+' · formula cap '+df.cap+' · spells and in-combat effects can push past '+df.cap+', but never past AC Maximum '+d.acMax+'. Hit die for Overflow Toughness <select class="sel" data-a2="udDie">'+[6,8,10,12].map(function(x){return '<option value="'+x+'"'+(num(S.udDie)===x?' selected':'')+'>d'+x+'</option>';}).join("")+'</select></p>':'')+
  (df.over?'<p><b class="cz">Overflow Toughness.</b> '+df.over+' AC over the cap → '+df.dice+' × d'+df.die+' = <b>'+df.tough+'</b> temp HP at the start of each combat (dice at max; spells excluded; doesn\'t update mid-fight). Applied by <b>start combat</b> on the tracker bar. <button class="btn sm" data-a="tough">Apply now</button></p>':(!df.kind&&C.unarmored?'<p class="sub">No overflow: the formula is at or under the cap.</p>':''))+
  '<p class="mono" style="font-size:13px">ADR '+(df.adrF?df.adrF+' = '+df.adr:'0 (no armor worn)')+(num(S.sit.adr)?' '+sgn(num(S.sit.adr))+' situational':'')+' = <b>'+d.adrNow+'</b>. Only on attacks that hit, not saves. Equip armor in the Armor slot and this fills in on its own.</p>'+'<p><b class="cz">Reaction synergy.</b> '+df.syn+(d.rx?' <span class="mono" style="font-size:12.5px;color:#fff">Dodge '+sgn(d.rx.dodge)+' · Block '+sgn(d.rx.block)+' · Deflect '+sgn(d.rx.deflect)+'</span>':'')+'</p>'+
  (df.kind?'<h4 class="cz" style="margin-top:10px;font-size:14px;color:var(--gold)">Armor properties <span class="sub2">'+((slotItem("armor")||{}).props||[]).length+' / '+ARMOR_PICKS[df.kind]+' · edit in Equipment</span></h4>'+(armorPropsHtml(d)||'<div class="empty">None picked yet. Open the Armor slot on the Equipment tab.</div>'):'')+
  '<p style="margin-top:8px"><b class="cz">Unit tags.</b> '+unitTags(d).map(function(t){return t==="none"?'<span class="chip">none</span>':tagChip(t);}).join(" ")+' <input type="text" id="tagIn" placeholder="add tag" style="width:130px;display:inline-block"> <button class="btn sm" data-a="tagadd">add</button></p>'+
  (S.tags.length?'<p class="sub">'+S.tags.map(function(t,i){return esc(t)+' <button class="btn sm" data-a="tagdel" data-n="'+i+'">×</button>';}).join(" ")+'</p>':'')+'</div>'+(C.defenseNote?'<div class="flag">'+C.defenseNote+'</div>':'')+'</section>';
 h+='<section id="abilities"><h2>Ability scores &amp; saves <span class="sub2">tap a save to toggle proficiency</span></h2><div class="stats">';
 STATS.forEach(function(s){h+='<div class="stat"><div class="lb">'+s[1]+'</div><div class="mo">'+sgn(d.mod[s[0]])+'</div><input class="num" type="number" data-b="stats.'+s[0]+'" value="'+S.stats[s[0]]+'">'+(num((d.statBonus||{})[s[0]])?'<div class="sub" style="margin:2px 0 0;font-size:11px;color:var(--gold)" title="Core soul bonus to the ability score">+'+num(d.statBonus[s[0]])+' core = '+(num(S.stats[s[0]])+num(d.statBonus[s[0]]))+'</div>':'')+(num((d.traitStat||{})[s[0]])?'<div class="sub" style="margin:2px 0 0;font-size:11px;color:var(--gold)" title="Class trait bonus to the ability score">+'+num(d.traitStat[s[0]])+' trait</div>':'')+'<div class="sv'+(S.saves[s[0]]?' p':'')+'" data-a="savetog" data-id="'+s[0]+'" role="button" tabindex="0">save '+sgn(d.save[s[0]])+'</div></div>';});
 h+='</div><h3 class="cz" style="font-size:16px;margin-top:14px">Skills</h3><p class="note">Circle: once for proficiency, twice for expertise. The small box is a misc bonus.</p><div class="skl">';
 SKILLS.forEach(function(k){var l=S.skills[k[0]]||0;h+='<div class="sk"><button class="pp '+(l===1?"p":l===2?"e":"")+'" data-a="skill" data-id="'+esc(k[0])+'">'+(l===2?"E":"")+'</button><span class="nm">'+k[0]+'</span><span class="ab">'+k[1]+'</span><input class="num" style="width:36px;font-size:11px" type="number" data-b="skillMisc.'+k[0]+'" value="'+num(S.skillMisc[k[0]])+'"><span class="vl">'+sgn(d.skill[k[0]])+'</span></div>';});
 h+='</div></section><section id="charnotes"><h2>Player notes</h2><textarea data-b="notes.char">'+esc(S.notes.char)+'</textarea></section>';
 $("body-char").innerHTML=h;}
function vit(l,v,s,hi){return '<div class="vit'+(hi?' hi':'')+'"><div class="lb">'+esc(l)+'</div><div class="v">'+esc(v)+'</div><div class="s">'+esc(s||"")+'</div></div>';}
function unitTags(d){var t=S.tags.slice();if(d.def.kind==="heavy"&&t.indexOf("Heavy Armor")<0)t.unshift("Heavy Armor");return t.length?t:["none"];}

/* ===================== RENDER: KIT ===================== */
/* ===================== KIT SECTIONS (shared by Kit and split-out ability tabs) ===================== */
function txHome(){for(var i=0;i<(C.kitPanes||[]).length;i++)if(C.kitPanes[i].tx)return C.kitPanes[i].id;return "";}
function renderTxSummary(d){var st=d.st,u=upkeep(d),home=txHome(),m=u.mode;
 var h='<section id="txsum"><div class="tx" style="padding:12px 14px"><div class="row" style="justify-content:space-between"><div><span class="cz" style="font-size:19px;color:var(--ac)">'+esc(C.tx.name)+'</span> <span class="chip '+(!st.on?'':st.lvl===0?'ok':st.lvl===1?'warn':'bad')+'">'+st.name+'</span>'+(m?' <span class="chip on">'+esc(m.name)+'</span>':'')+(S.tx.burning?' <span class="chip bad">burning</span>':'')+(S.tx.locked?' <span class="chip bad">locked until long rest</span>':'')+
  '<div class="sub">TL '+S.tl.cur+'/'+d.tlMax+(S.tx.on?' · upkeep '+u.cost+(u.gain?' · +'+u.gain:'')+' · net '+sgn(u.gain-u.cost)+' a round':'')+(st.on&&st.sur?' · abilities +'+st.sur+' TL · speed '+st.speed+' ft':'')+'</div></div><div class="row">'+
  (!S.tx.on?'<button class="btn pri" data-a="txon"'+(S.tx.locked?' disabled':'')+'>Raise, '+C.tx.activate+' TL</button>':'<button class="btn" data-a="txpay">Pay upkeep</button><button class="btn dgr" data-a="txoff">End</button>')+
  '<button class="btn" data-a="pane" data-id="'+home+'">Open console →</button></div></div>';
 if(S.tx.on&&C.tx.modes)h+='<div class="row" style="margin-top:8px">'+C.tx.modes.map(function(md){return '<button class="chip'+(S.tx.mode===md.id?' on':'')+'" style="color:'+md.color+'" data-a="chan" data-id="'+md.id+'">'+esc(md.name)+'</button>';}).join("")+'</div>';
 if(S.tx.collapse==="pending")h+='<div class="collapse"><h3>Collapse. Choose.</h3><div class="row" style="margin-top:6px"><button class="btn lg" data-a="revert">Revert</button><button class="btn lg dgr" data-a="burn">Burn</button></div></div>';
 return h+'</div></section>';}

/* ===================== SCHOOL ===================== */
function schoolDefaults(){var sc=clone(C.school||{});
 var cls=SCHOOL_CLASSES.map(function(c,i){var seed=(sc.classes||{})[c[0]]||{};return {id:"c"+i,name:c[0],stats:c[1],fac:c[2],ooc:seed.ooc||0,curve:seed.curve||0,grade:seed.grade||"",prof:seed.prof||"",skills:(seed.skills||[]).map(function(k,j){return {id:"k"+i+"_"+j,name:k[0],desc:k[1]};})};});
 return {max:160,scale:clone(DEFAULT_SCALE),classes:cls,traits:[],
  servants:(sc.servants||[]).map(function(x,i){return {id:"sv"+i,name:x[0],role:x[1],desc:x[2]};}),
  clubs:(sc.clubs||[]).map(function(x,i){return {id:"cl"+i,name:x[0],desc:x[1],perks:x[2],on:true};}),
  learn:(sc.learn||[]).map(function(x,i){return {id:"ln"+i,name:x[0],pct:x[1],desc:x[2]};})};}
function classCalc(c,d){var M=d.modBase||d.mod,best=c.stats[0];c.stats.forEach(function(k){if(M[k]>M[best])best=k;});
 var score=50+M[best]*10+num(c.ooc)/10,max=num(S.school.max,160)||160,pct=score/max*100+num(c.curve);
 var letter="F";GRADES.forEach(function(g){if(S.school.scale[g]!=null&&pct>=num(S.school.scale[g]))letter=g;});
 return {stat:best,mod:M[best],score:score,pct:pct,letter:letter};}
function gradeClass(g){return "r-"+(g||"F").charAt(0);}
function access(grade,prof){var gi=GRADES.indexOf(grade),out=["Shop"];if(gi<0)return out;
 
 if(gi>=GRADES.indexOf("C"))out.push("Craft / Forge / Plant");if(gi>=GRADES.indexOf("B"))out.push("Upgrade / Imbue");
 if(gi>=GRADES.indexOf("A"))out.push("10% discount with a B bond","rare stock with an A bond");
 return out;}
/* ---- class traits on the School tab ---- */
function traitBtn(t,eq,own){if(eq)return '<button class="chip on" data-a="traiteq" data-id="'+esc(t.key)+'">equipped</button>';var full=traitCount(own)>=TRAIT_CAP;return '<button class="chip" data-a="traiteq" data-id="'+esc(t.key)+'"'+(full?' disabled title="'+TRAIT_CAP+' traits are already equipped"':'')+'>equip</button>';}
function traitClassList(c,g){var L=CLASS_TRAITS[traitBase(c.name)];if(!L)return "";var eq=traitsEq(),own=traitOwner(c.name),h='<div style="margin:8px 0 4px">';
 L.forEach(function(x,i){var t=traitInfo(c.name+"|"+TRAIT_LET[i]),ok=gradeMeets(g,TRAIT_LET[i]),on=eq.indexOf(t.key)>=0;
  h+='<div class="row" style="align-items:flex-start;margin:3px 0;opacity:'+(ok?1:.55)+'"><span class="rank r-'+TRAIT_LET[i]+'" style="font-size:12px;min-width:26px">'+TRAIT_LET[i]+'</span><div style="flex:1;min-width:200px"><b>'+esc(x[0])+'</b> <span class="sub" style="margin:0">'+esc(x[1])+'</span></div>'+(ok?traitBtn(t,on,own):(on?'<span class="chip">locked · equipped</span><button class="btn sm" data-a="traiteq" data-id="'+esc(t.key)+'">unequip</button>':'<span class="chip">needs '+TRAIT_LET[i]+'</span>'))+'</div>';});
 return h+'</div>';}
function traitSummary(d){var T=d.traits||traitState(d),eq=traitsEq(),owners=[""];((S.school||{}).classes||[]).forEach(function(c){var o=traitOwner(c.name);if(owners.indexOf(o)<0)owners.push(o);});if(owners.length>1)owners=owners.filter(function(o){return o;});
 var h='<section id="traits"><h2>Class traits <span class="sub2">passive · up to '+TRAIT_CAP+' equipped'+(owners.length>1?' each':'')+' · swap on the weekend cycle</span></h2>';
 owners.forEach(function(own){var mine=eq.map(traitInfo).filter(function(t){return t&&t.own===own;}),avail=[];
  ((S.school||{}).classes||[]).forEach(function(c){if(traitOwner(c.name)!==own)return;var L=CLASS_TRAITS[traitBase(c.name)];if(!L)return;var g=T.grades[c.name];TRAIT_LET.forEach(function(x,i){var t=traitInfo(c.name+"|"+x);if(gradeMeets(g,x)&&eq.indexOf(t.key)<0)avail.push(t);});});
  h+='<div class="card">'+(own?'<h3 class="cz" style="color:#fff;font-size:16px">'+esc(own)+'</h3>':'')+'<div class="row"><span class="lbl" style="margin:0">Equipped</span><span class="cur" style="font-size:17px">'+mine.length+'</span><span class="sl">/ '+TRAIT_CAP+'</span></div>';
  if(!mine.length)h+='<div class="empty">No traits equipped.'+(avail.length?' Equip up to '+TRAIT_CAP+' from the ones your grades have unlocked below.':' Reach grade C in a class to unlock its first trait.')+'</div>';
  mine.forEach(function(t){var on=!!T.on[t.own+"|"+t.n];h+='<div class="inf'+(on?' eq':'')+'"><div class="row"><b class="cz" style="color:#fff;font-size:15px">'+esc(t.n)+'</b><span class="tag">'+esc(traitBase(t.cls))+' · '+t.g+'</span>'+(on?'':'<span class="chip">locked: grade below '+t.g+'</span>')+'<span style="margin-left:auto"><button class="btn sm" data-a="traiteq" data-id="'+esc(t.key)+'">unequip</button></span></div><p style="font-size:14.5px;margin-top:3px">'+esc(t.t)+'</p></div>';});
  if(avail.length)h+='<div class="lbl" style="margin:10px 0 4px">Unlocked, not equipped</div>'+avail.map(function(t){return '<div class="row" style="align-items:flex-start;margin:3px 0"><span class="rank r-'+t.g+'" style="font-size:12px;min-width:26px">'+t.g+'</span><div style="flex:1;min-width:200px"><b>'+esc(t.n)+'</b> <span class="tag">'+esc(traitBase(t.cls))+'</span> <span class="sub" style="margin:0">'+esc(t.t)+'</span></div>'+traitBtn(t,false,own)+'</div>';}).join("");
  h+='</div>';});
 h+='<p class="note">Each class grants a passive trait at grades C, B, A and S. Reaching a grade teaches its trait; while the grade is below that letter the trait is locked and does nothing. Traits only affect the character who has them. The sheet applies the stat, item slot, infusion slot, max TL, durability, Weapon Sense, Efficiency and Long Lasting numbers; apply the rest at the table.</p></section>';return h;}
function renderSchool(d){var host=$("body-school");if(!host)return;var Sc=S.school,h="";
 h+='<section id="servants"><h2>Servants <span class="sub2">'+Sc.servants.length+'</span></h2>';
 if(!Sc.servants.length)h+='<div class="empty">No servants.</div>';
 Sc.servants.forEach(function(x,i){h+='<div class="card"><div class="form"><div class="fld"><span class="lbl">Name</span><input type="text" data-b="school.servants.'+i+'.name" value="'+esc(x.name)+'"></div><div class="fld"><span class="lbl">Role</span><input type="text" data-b="school.servants.'+i+'.role" value="'+esc(x.role)+'"></div><button class="btn sm dgr" data-a="sdel" data-id="servants" data-n="'+i+'">remove</button><div class="fld wide"><span class="lbl">What they do</span><textarea style="min-height:60px" data-b="school.servants.'+i+'.desc">'+esc(x.desc)+'</textarea></div></div></div>';});
 h+='<button class="btn sm" data-a="sadd" data-id="servants">+ servant</button></section>';
 h+=traitSummary(d);
 h+='<section id="knowledge"><h2>School knowledge <span class="sub2">(50 + stat × 10 + out-of-class XP ÷ 10) ÷ '+num(Sc.max,160)+' × 100</span></h2>'+
  '<p class="note">Stat is the class stat\'s modifier (the better one when two are listed). Out-of-class XP comes from clubs, talking to professors and visiting facilities, and it can go negative. Curve is the professor\'s adjustment, in points. The <b>recorded</b> grade is the official one; the calculated grade is what the formula says today.</p><div class="row" style="margin:6px 0 10px"><span class="lbl" style="margin:0">Max score</span><input class="num w44" type="number" data-b="school.max" value="'+num(Sc.max,160)+'"><span class="lbl" style="margin:0 0 0 10px">Letter cutoffs %</span>';
 ["D","D+","C","C+","B","B+","A","A+"].forEach(function(g){h+='<span class="sub" style="margin:0">'+g+'</span><input class="num w44" type="number" data-b="school.scale.'+g+'" value="'+num(Sc.scale[g])+'">';});
 h+='<span class="tbd">cutoffs are placeholders</span></div>';
 Sc.classes.forEach(function(c,i){var k=classCalc(c,d),g=c.grade||k.letter,acc=access(g,c.prof),open=S.ui.cls===c.id;
  var tl=CLASS_TRAITS[traitBase(c.name)],tu=tl?TRAIT_LET.filter(function(x){return gradeMeets(g,x);}).length:0;
  h+='<div class="card"><h3 style="cursor:pointer" data-a="clsopen" data-id="'+c.id+'"><span class="rank '+gradeClass(g)+'" style="font-size:15px;width:auto;min-width:36px;padding:0 6px">'+esc(g)+'</span> '+esc(c.name)+' <span class="tag">'+c.stats.map(function(s){return s.toUpperCase();}).join(" or ")+'</span>'+(tl?'<span class="tag'+(tu?' veil':'')+'">'+tu+'/4 traits</span>':'')+'<span class="tag gold">calc '+k.pct.toFixed(1)+'% · '+k.letter+'</span>'+(c.skills.length?'<span class="tag veil">'+c.skills.length+' skill'+(c.skills.length>1?'s':'')+'</span>':'')+'<span style="margin-left:auto;font-family:IBM Plex Mono;font-size:11px;color:var(--dim)">'+(open?'▾':'▸')+'</span></h3>';
  if(c.skills.length&&!open)h+='<p class="sub" style="margin-top:2px">'+c.skills.map(function(s){return esc(s.name);}).join(" · ")+'</p>';
  if(open){h+=traitClassList(c,g)+'<p class="mono" style="font-size:12.5px;color:var(--dim);margin:6px 0">'+k.stat.toUpperCase()+' '+sgn(k.mod)+' → 50 + '+k.mod*10+' + '+num(c.ooc)+'/10 = '+(+k.score.toFixed(1))+' / '+num(Sc.max,160)+' = '+(k.score/num(Sc.max,160)*100).toFixed(1)+'%'+(num(c.curve)?' '+sgn(num(c.curve))+' curve':'')+' → <b style="color:#fff">'+k.pct.toFixed(1)+'% '+k.letter+'</b></p>'+
   '<div class="row"><span class="lbl" style="margin:0">Out-of-class XP</span><button class="btn sm" data-a="ooc" data-n="'+i+'" data-v="-10">−10</button><button class="btn sm" data-a="ooc" data-n="'+i+'" data-v="-1">−1</button><input class="num" type="number" data-b="school.classes.'+i+'.ooc" value="'+num(c.ooc)+'"><button class="btn sm" data-a="ooc" data-n="'+i+'" data-v="1">+1</button><button class="btn sm" data-a="ooc" data-n="'+i+'" data-v="10">+10</button>'+
   '<span class="lbl" style="margin:0 0 0 10px">Curve</span><input class="num w44" type="number" data-b="school.classes.'+i+'.curve" value="'+num(c.curve)+'"><span class="lbl" style="margin:0 0 0 10px">Recorded</span><select class="sel" data-b="school.classes.'+i+'.grade"><option value="">use calculated</option>'+GRADES.map(function(x){return '<option'+(c.grade===x?' selected':'')+'>'+x+'</option>';}).join("")+'</select>'+
   '<span class="lbl" style="margin:0 0 0 10px">Professor</span><input type="text" data-b="school.classes.'+i+'.prof" value="'+esc(c.prof)+'" style="width:140px" placeholder="name"></div>'+
   (c.fac?'<p class="sub">'+esc(c.fac)+' access: '+acc.join(" · ")+'</p>':'');
   c.skills.forEach(function(s,j){h+='<div class="ab-row"><div class="form"><div class="fld"><span class="lbl">Skill</span><input type="text" data-b="school.classes.'+i+'.skills.'+j+'.name" value="'+esc(s.name)+'"></div><button class="btn sm dgr" data-a="skdel" data-n="'+i+'" data-v="'+j+'">remove</button><div class="fld wide"><textarea style="min-height:50px" data-b="school.classes.'+i+'.skills.'+j+'.desc">'+esc(s.desc)+'</textarea></div></div></div>';});
   h+='<button class="btn sm" data-a="skadd" data-n="'+i+'" style="margin-top:7px">+ skill</button>';}
  else if(c.skills.length)h+='';
  h+='</div>';});
 h+='<p class="note">S is unique: only one student in the school can hold it. The calculator never awards S on its own; set it as the recorded grade.</p></section>';
 h+='<section id="clubs"><h2>Clubs</h2>';if(!Sc.clubs.length)h+='<div class="empty">No clubs yet.</div>';
 Sc.clubs.forEach(function(x,i){h+='<div class="card"><div class="form"><div class="fld"><span class="lbl">Club</span><input type="text" data-b="school.clubs.'+i+'.name" value="'+esc(x.name)+'"></div><label class="sub"><input type="checkbox" data-b="school.clubs.'+i+'.on"'+(x.on?' checked':'')+'> participating</label><button class="btn sm dgr" data-a="sdel" data-id="clubs" data-n="'+i+'">remove</button><div class="fld wide"><span class="lbl">Description</span><textarea style="min-height:44px" data-b="school.clubs.'+i+'.desc">'+esc(x.desc)+'</textarea></div><div class="fld wide"><span class="lbl">Perks while participating</span><textarea style="min-height:44px" data-b="school.clubs.'+i+'.perks">'+esc(x.perks)+'</textarea></div></div></div>';});
 h+='<button class="btn sm" data-a="sadd" data-id="clubs">+ club</button></section>';
 h+='<section id="learnable"><h2>Learnable abilities <span class="sub2">mastery progress</span></h2>';if(!Sc.learn.length)h+='<div class="empty">Nothing being learned.</div>';
 Sc.learn.forEach(function(x,i){var p=clamp(num(x.pct),0,100);h+='<div class="card"><div class="row"><input type="text" data-b="school.learn.'+i+'.name" value="'+esc(x.name)+'" style="flex:1;min-width:160px;font-family:Cinzel;font-size:15px"><button class="btn sm" data-a="lpct" data-n="'+i+'" data-v="-10">−10</button><button class="btn sm" data-a="lpct" data-n="'+i+'" data-v="-5">−5</button><input class="num w44" type="number" data-b="school.learn.'+i+'.pct" value="'+num(x.pct)+'"><span class="sl">%</span><button class="btn sm" data-a="lpct" data-n="'+i+'" data-v="5">+5</button><button class="btn sm" data-a="lpct" data-n="'+i+'" data-v="10">+10</button>'+(p>=100?'<span class="chip ok">mastered</span>':'')+'<button class="btn sm dgr" data-a="sdel" data-id="learn" data-n="'+i+'">×</button></div><div class="meter"><i style="width:'+p+'%;background:'+(p>=100?'var(--veil)':'var(--gold)')+'"></i></div><textarea style="min-height:44px;margin-top:8px" data-b="school.learn.'+i+'.desc">'+esc(x.desc)+'</textarea></div>';});
 h+='<button class="btn sm" data-a="sadd" data-id="learn">+ learnable ability</button>'+(C.learnNote?'<p class="note">'+C.learnNote+'</p>':'')+'</section>';
 host.innerHTML=h;}

/* ===================== COMPANIONS ===================== */
function renderComps(d){var host=$("body-comps");if(!host)return;var h="";
 if(!S.comps.length)h+='<div class="empty" style="margin-top:20px">No companions.</div>';
 S.comps.forEach(function(c,i){var p=num(c.hpMax)?num(c.hp)/num(c.hpMax)*100:0;
  h+='<section id="comp-'+c.id+'"><h2>'+esc(c.name)+' <span class="sub2">'+esc(c.kind||"")+'</span></h2><div class="card">'+
   '<div class="row"><span class="lbl" style="margin:0">HP</span><button class="btn sm" data-a="chp" data-n="'+i+'" data-v="-10">−10</button><input class="num" type="number" data-b="comps.'+i+'.hp" value="'+num(c.hp)+'"><span class="sl">/</span><input class="num" type="number" data-b="comps.'+i+'.hpMax" value="'+num(c.hpMax)+'"><button class="btn sm" data-a="chp" data-n="'+i+'" data-v="10">+10</button><button class="btn sm" data-a="chpfull" data-n="'+i+'">↻</button>'+
   '<span class="lbl" style="margin:0 0 0 10px">AC</span><input class="num w44" type="number" data-b="comps.'+i+'.ac" value="'+num(c.ac)+'"><span class="lbl" style="margin:0 0 0 10px">Speed</span><input type="text" data-b="comps.'+i+'.speed" value="'+esc(c.speed||"")+'" style="width:90px"><span class="lbl" style="margin:0 0 0 10px">Initiative</span><input type="text" data-b="comps.'+i+'.init" value="'+esc(c.init||"")+'" style="width:170px"></div>'+
   '<div class="meter"><i style="width:'+clamp(p,0,100)+'%;background:linear-gradient(90deg,#8a1f28,#d8434f)"></i></div><div class="stats">';
  STATS.forEach(function(s){h+='<div class="stat"><div class="lb">'+s[0].toUpperCase()+'</div><div class="mo">'+sgn(mod((c.stats||{})[s[0]]||10))+'</div><input class="num" type="number" data-b="comps.'+i+'.stats.'+s[0]+'" value="'+num((c.stats||{})[s[0]],10)+'"></div>';});
  h+='</div><h4 class="cz" style="font-size:14px;color:var(--gold)">Attacks <span class="sub2">show up in the damage calculator</span></h4><table><tr><th>Attack</th><th class="n">Hit</th><th>Damage</th><th></th></tr>';
  (c.attacks||[]).forEach(function(a,j){h+='<tr><td><input type="text" data-b="comps.'+i+'.attacks.'+j+'.name" value="'+esc(a.name)+'"></td><td class="n"><input type="text" data-b="comps.'+i+'.attacks.'+j+'.hit" value="'+esc(a.hit)+'" style="width:60px"></td><td><input type="text" data-b="comps.'+i+'.attacks.'+j+'.dmg" value="'+esc(a.dmg)+'"></td><td><button class="btn sm dgr" data-a="cattdel" data-n="'+i+'" data-v="'+j+'">×</button></td></tr>';});
  h+='</table><button class="btn sm" data-a="cattadd" data-n="'+i+'">+ attack</button>'+
   '<div class="grid2" style="margin-top:10px"><div class="fld"><span class="lbl">Abilities &amp; kit</span><textarea data-b="comps.'+i+'.abilities">'+esc(c.abilities||"")+'</textarea></div><div class="fld"><span class="lbl">Notes · still to learn</span><textarea data-b="comps.'+i+'.notes">'+esc(c.notes||"")+'</textarea></div></div>'+
   '<div class="row" style="margin-top:8px"><span class="lbl" style="margin:0">Name</span><input type="text" data-b="comps.'+i+'.name" value="'+esc(c.name)+'" style="width:160px"><span class="lbl" style="margin:0">Kind</span><input type="text" data-b="comps.'+i+'.kind" value="'+esc(c.kind||"")+'" style="width:220px"><button class="btn sm dgr" data-a="cdel" data-n="'+i+'" style="margin-left:auto">remove companion</button></div></div></section>';});
 h+='<div class="row" style="margin-top:12px"><input type="text" id="compN" placeholder="companion name" style="max-width:240px"><button class="btn" data-a="cadd">Add companion</button></div>';
 host.innerHTML=h;}

/* ===================== SPELLS ===================== */
function renderSpells(d){var host=$("body-spells");if(!host)return;var Sp=S.spells,h='<section id="spellvit"><h2>Spellcasting</h2><div class="vitals">'+vit("Save DC",d.dc,"8 + PB + "+(C.spellStat||"wis").toUpperCase()+(num(S.dcMisc)?" "+sgn(num(S.dcMisc)):""),1)+vit("Spell attack",sgn(d.spellAtk),"PB + "+(C.spellStat||"wis").toUpperCase())+vit("Ability",(C.spellStat||"wis").toUpperCase(),sgn(d.mod[C.spellStat||"wis"]))+'</div>'+(C.spellNote?'<div class="flag">'+C.spellNote+'</div>':'')+'</section>';
 h+='<section id="spellslots"><h2>Slots <span class="sub2">tap a pip to spend or restore · long rest refills</span></h2><div class="grid3">';
 for(var lv=1;lv<=9;lv++){var s=Sp.slots[lv]||{max:0,left:0};if(!s.max&&lv>1&&!(Sp.slots[lv-1]||{}).max)continue;
  h+='<div class="res"><div class="rn">Level '+lv+'<small>'+s.left+'/'+s.max+'</small></div><div class="pips">';
  for(var i=0;i<s.max;i++)h+='<button class="pip'+(i<s.left?' live':'')+'" data-a="sslot" data-id="'+lv+'" data-n="'+i+'" aria-label="level '+lv+' slot"></button>';
  h+='<button class="btn sm" data-a="slotmax" data-id="'+lv+'" data-n="-1">−</button><button class="btn sm" data-a="slotmax" data-id="'+lv+'" data-n="1">+</button></div></div>';}
 h+='</div></section><section id="spelllist"><h2>Spells <span class="sub2">'+Sp.list.length+' known</span></h2>';
 var lvls={};Sp.list.forEach(function(x,i){(lvls[num(x.lvl)]=lvls[num(x.lvl)]||[]).push(i);});
 Object.keys(lvls).sort(function(a,b){return a-b;}).forEach(function(L){h+='<h3 class="cz" style="font-size:15px;margin:12px 0 4px;color:var(--gold)">'+(+L===0?'Cantrips':'Level '+L)+'</h3>';
  lvls[L].forEach(function(i){var x=Sp.list[i];h+='<div class="card"><h3>'+esc(x.name)+(x.src?' <span class="tag">'+esc(x.src)+'</span>':'')+'<span class="tag k-'+(x.kind||"action")+'">'+esc(KNAME[x.kind||"action"])+'</span>'+(x.conc?'<span class="tag gold">concentration</span>':'')+(x.dmg?'<span class="tag blood">'+esc(x.dmg)+'</span>':'')+
   '<span style="margin-left:auto" class="row">'+(num(x.lvl)?'<button class="btn sm pri" data-a="cast" data-n="'+i+'">cast</button>':'')+'<button class="star'+(x.pin?' on':'')+'" data-a="spin" data-n="'+i+'" title="Pin to Turn">★</button><button class="btn sm" data-a="sedit" data-n="'+i+'">'+(S.ui.spell===i?'done':'edit')+'</button><button class="btn sm dgr" data-a="spdel" data-n="'+i+'">×</button></span></h3>'+
   (S.ui.spell===i?'<div class="form"><div class="fld"><span class="lbl">Name</span><input type="text" data-b="spells.list.'+i+'.name" value="'+esc(x.name)+'"></div><div class="fld"><span class="lbl">Level</span><input class="num" type="number" data-b="spells.list.'+i+'.lvl" value="'+num(x.lvl)+'"></div><div class="fld"><span class="lbl">Casting</span><select class="sel" data-b="spells.list.'+i+'.kind">'+KINDS.map(function(k){return '<option value="'+k[0]+'"'+((x.kind||"action")===k[0]?' selected':'')+'>'+k[1]+'</option>';}).join("")+'</select></div><div class="fld"><span class="lbl">Range</span><input type="text" data-b="spells.list.'+i+'.range" value="'+esc(x.range||"")+'"></div><div class="fld"><span class="lbl">Damage</span><input type="text" data-b="spells.list.'+i+'.dmg" value="'+esc(x.dmg||"")+'"></div><div class="fld"><span class="lbl">Source</span><input type="text" data-b="spells.list.'+i+'.src" value="'+esc(x.src||"")+'"></div><label class="sub"><input type="checkbox" data-b="spells.list.'+i+'.conc"'+(x.conc?' checked':'')+'> concentration</label><div class="fld wide"><textarea style="min-height:54px" data-b="spells.list.'+i+'.desc">'+esc(x.desc||"")+'</textarea></div></div>':
   '<p>'+(x.range?'<span class="sub" style="margin-right:6px">'+esc(x.range)+'</span>':'')+esc(x.desc||"")+'</p>')+'</div>';});});
 h+='<div class="row" style="margin-top:10px"><input type="text" id="spN" placeholder="spell name" style="max-width:220px"><span class="lbl" style="margin:0">Level</span><input class="num w44" type="number" id="spL" value="1"><button class="btn" data-a="spadd">Add spell</button></div></section>';
 host.innerHTML=h;}
function castSpell(i){var x=S.spells.list[i];if(!x)return false;var lv=num(x.lvl);
 for(var L=lv;L<=9;L++){var s=S.spells.slots[L];if(s&&s.left>0){s.left--;logline("Cast "+x.name+(L>lv?" (upcast, level "+L+" slot)":" (level "+L+" slot)"));if(x.conc)S.effects.push({id:uid("e"),name:"Concentrating: "+x.name,target:"self",rounds:0,note:"CON save to keep"});return true;}}
 flash("No slot of level "+lv+" or higher left");return false;}

/* ===================== SHARED ACTIONS ===================== */
function extAct(a,el,d){var n=num(el.getAttribute("data-n")),v=num(el.getAttribute("data-v")),id=el.getAttribute("data-id"),Sc=S.school,c;
 switch(a){
 case "sadd":var blank={servants:{name:"New servant",role:"",desc:""},clubs:{name:"New club",desc:"",perks:"",on:true},learn:{name:"New ability",pct:0,desc:""}}[id];blank.id=uid(id.slice(0,2));Sc[id].push(blank);return true;
 case "sdel":if(!window.confirm("Remove "+(Sc[id][n]||{}).name+"?"))return false;Sc[id].splice(n,1);return true;
 case "clsopen":S.ui.cls=S.ui.cls===id?"":id;return true;
 case "ooc":c=Sc.classes[n];c.ooc=num(c.ooc)+v;logline(c.name+" out-of-class XP "+sgn(v)+" → "+c.ooc);return true;
 case "skadd":Sc.classes[n].skills.push({id:uid("k"),name:"New skill",desc:""});return true;
 case "skdel":Sc.classes[n].skills.splice(v,1);return true;
 case "lpct":c=Sc.learn[n];c.pct=clamp(num(c.pct)+v,0,100);if(c.pct>=100)logline("Mastered "+c.name);return true;
 case "chp":c=S.comps[n];c.hp=clamp(num(c.hp)+v,0,num(c.hpMax));return true;
 case "chpfull":c=S.comps[n];c.hp=num(c.hpMax);return true;
 case "cattadd":(S.comps[n].attacks=S.comps[n].attacks||[]).push({name:"Attack",hit:"+0",dmg:"1d6"});return true;
 case "cattdel":S.comps[n].attacks.splice(v,1);return true;
 case "cadd":var nm=val("compN").trim();if(!nm)return false;S.comps.push({id:uid("cp"),name:nm,kind:"",hp:10,hpMax:10,ac:10,speed:"30 ft",init:"",stats:{str:10,dex:10,con:10,int:10,wis:10,cha:10},attacks:[],abilities:"",notes:""});return true;
 case "cdel":if(!window.confirm("Remove "+S.comps[n].name+"?"))return false;S.comps.splice(n,1);return true;
 case "sslot":c=S.spells.slots[id];c.left=n<c.left?n:n+1;return true;
 case "slotmax":c=S.spells.slots[id]=S.spells.slots[id]||{max:0,left:0};c.max=clamp(c.max+n,0,9);c.left=Math.min(c.left+(n>0?1:0),c.max);return true;
 case "cast":return castSpell(n);
 case "spin":S.spells.list[n].pin=!S.spells.list[n].pin;return true;
 case "sedit":S.ui.spell=S.ui.spell===n?-1:n;return true;
 case "spdel":if(!window.confirm("Remove "+S.spells.list[n].name+"?"))return false;S.spells.list.splice(n,1);S.ui.spell=-1;return true;
 case "spadd":var sn=val("spN").trim();if(!sn)return false;S.spells.list.push({id:uid("sp"),name:sn,lvl:num(val("spL")),kind:"action",range:"",conc:false,dmg:"",src:"",desc:""});S.ui.spell=S.spells.list.length-1;return true;
 }return null;}

function payLabel(p){var bits=[];if(p.tl)bits.push(tlCostFor(p.tl,true)+" TL");if(p.hp)bits.push(p.hp+" HP");for(var k in (p.res||{}))bits.push(p.res[k]+" "+k);if(p.dr)bits.push(p.dr+" Dynamic Reaction");if(p.bon)bits.push("Bonus Action");return "pay "+bits.join(" + ");}
function findKit(key){var all=allKit();for(var i=0;i<all.length;i++)if(all[i].key===key)return all[i];return null;}
function pay(key){var k=findKit(key);if(!k||!k.a.pay)return;var p=k.a.pay;
 for(var r in (p.res||{}))if(num(S.res[r])<p.res[r]){flash("Not enough "+r);return;}
 if(p.dr&&(!S.eco.rx||S.eco.rx.left<p.dr)){flash("No Dynamic Reactions left");return;}
 if(p.bon&&(!S.eco.bon||S.eco.bon.left<p.bon)){flash("No Bonus Action left");return;}
 if(p.hp&&num(S.hp.cur)<p.hp){flash("Not enough HP");return;}
 if(p.tl&&!spendTL(p.tl,true,k.a.n))return;
 for(r in (p.res||{}))S.res[r]=num(S.res[r])-p.res[r];
 if(p.hp)S.hp.cur=num(S.hp.cur)-p.hp;
 if(p.bon)S.eco.bon.left-=p.bon;
 if(p.dr){S.eco.rx.left-=p.dr;if(S.eco.rx.left===0)logline("0 Dynamic Reactions left · Vulnerable");}
 if(!p.tl)logline(k.a.n+" paid");
 if(C.hooks&&C.hooks.pay)C.hooks.pay(k.a,api);}

/* ===================== RENDER: EQUIPMENT ===================== */
function renderEquip(d){var h='<section id="slots"><h2>Equipped <span class="sub2">tap a slot to open it</span></h2><div class="slots">';
 SLOTS.forEach(function(s){var it=slotItem(s[0]),held=it&&s[0]==="w2"&&it.loc==="w1";
  h+='<button class="slot'+(it?'':' empty')+(held?' held':'')+(S.ui.slot===s[0]?' open':'')+'" data-a="slot" data-id="'+s[0]+'"><div class="sn">'+s[1]+'</div><div class="it">'+(it?esc(it.name):'— empty —')+'</div>'+
   (it?'<div class="mt">'+(held?'held by the two-slot weapon':[it.rarity,it.weaponType?tagIcons(it.weaponType)+esc(it.weaponType)+(it.req?' ('+it.req+')':'')+(it.cat==='weapon'&&!wMeets(it)?' · can\'t wield':''):'',it.armor&&it.armor.kind?it.armor.kind+" T"+it.armor.tier:"",(it.abilities||[]).length?(it.abilities.length+" abilities"):""].filter(Boolean).join(" · "))+'</div>':'')+'</button>';});
 h+='</div>';
 if(S.ui.slot){var it=slotItem(S.ui.slot);h+='<div class="detail">';
  if(it)h+=itemEditor(it,d,true);
  else{var cands=S.items.filter(function(x){return x.loc==="storage"&&x.cat===SLOTCAT[S.ui.slot];});
   h+='<p>Nothing in this slot. '+(cands.length?'Equip from storage:':'Storage has no '+CATN[SLOTCAT[S.ui.slot]].toLowerCase()+' items. Add one in the Storage tab.')+'</p><div class="row" style="margin-top:6px">'+cands.map(function(c){return '<button class="btn sm" data-a="equip" data-id="'+c.id+'" data-slot="'+S.ui.slot+'">'+esc(c.name)+'</button>';}).join("")+'</div>';}
  h+='</div>';}
 h+='</section>';
 h+='<section id="itemslots"><h2>Item slots <span class="sub2">'+d.itemSlots+' · using one is a bonus action · restock between fights</span></h2><div class="islots">';
 for(var i=0;i<d.itemSlots;i++){var x=S.items.filter(function(y){return y.loc==="is"+i;})[0];
  h+='<div class="islot'+(x?' full':'')+'"><div class="sn lbl">Slot '+(i+1)+'</div>'+(x?'<div class="cz" style="color:#fff">'+esc(x.name)+' <span class="chip">×'+x.qty+'</span></div><div class="sub">'+esc(x.desc||"")+'</div><div class="row" style="margin-top:5px"><button class="btn sm pri" data-a="useitem" data-id="'+x.id+'">use</button><button class="btn sm" data-a="unslot" data-id="'+x.id+'">to storage</button></div>':'<div class="empty">empty</div>')+'</div>';}
 var over=S.items.filter(function(y){var m=/^is(\d+)$/.exec(y.loc);return m&&num(m[1])>=d.itemSlots;});
 h+='</div>'+(over.length?'<div class="flag"><b>Over capacity.</b> '+over.map(function(y){return esc(y.name);}).join(", ")+' sit in slots that no longer exist. <button class="btn sm" data-a="unslotover">Return to storage</button></div>':'');
 var cons=S.items.filter(function(y){return y.loc==="storage"&&y.cat==="consumable";});
 if(cons.length)h+='<div class="row" style="margin-top:8px"><span class="lbl" style="margin:0">Slot from storage</span>'+cons.map(function(c){return '<button class="btn sm" data-a="toslot" data-id="'+c.id+'">'+esc(c.name)+' ×'+c.qty+'</button>';}).join("")+'</div>';
 h+='</section>';
 h+='<section id="prof"><h2>Weapon proficiency <span class="sub2">D 4 · C 10 · B 20 · A 35 · S 55 WEXP</span></h2><table><tr><th>Type</th><th class="n">Rank</th><th class="n">WEXP</th><th>Earn</th><th>Unlocked</th></tr>';
 S.prof.forEach(function(p,i){var r=rankIdx(p),next=RANK_TH[r+1];
  h+='<tr><td><span class="ptype">'+tagIcon(p.type,1)+'<b>'+esc(BAND_LABEL[p.type]||p.type)+'</b></span><div class="sub">start <select class="sel" data-b="prof.'+i+'.start">'+["F","D","C"].map(function(x){return '<option'+(p.start===x?' selected':'')+'>'+x+'</option>';}).join("")+'</select> <label><input type="checkbox" data-b="prof.'+i+'.unprof"'+(p.unprof?' checked':'')+'> unproficient ×2</label></div></td>'+
   '<td class="n"><span class="rank r-'+RANKS[r]+'">'+RANKS[r]+'</span></td><td class="n"><input class="num w44" type="number" data-b="prof.'+i+'.wexp" value="'+p.wexp+'"><div class="sub">'+(next!=null?(next-num(p.wexp))+' to '+RANKS[r+1]:'max')+'</div></td>'+
   '<td><button class="btn sm" data-a="wexp" data-n="'+i+'" data-v="1" title="Landed a hit this encounter">hit</button> <button class="btn sm" data-a="wexp" data-n="'+i+'" data-v="1" title="Effective hit, crit or kill (once per encounter)">eff/crit/kill</button> <button class="btn sm" data-a="wexpgym" data-n="'+i+'" title="Gym duel or tournament">gym…</button></td>'+
   '<td style="font-size:14px">'+RANK_REWARD[r]+(r>=2?'<div class="sub">+1 to hit</div>':'')+'</td></tr>';});
 h+='</table><p class="note">Unproficient: no PB on attack rolls. WEXP from these buttons doubles while unproficient or below rank D. Start: D in up to two weapons from your backstory, C in your class signature weapon, F in everything else. A weapon only grants as many properties as the wielder\'s rank in its type allows (D 1, B 2, S 3).</p></section>';
 var eqc=S.inf.filter(function(f){return f.eq;}).length;
 h+='<section id="infusions"><h2>Combat Infusions <span class="sub2">'+eqc+' / '+d.infCap+' equipped · used this turn '+S.infUsed+'</span></h2>'+
  '<p class="note">Every infusion you unlock stays learned. Equip up to '+d.infCap+' before combat; only equipped ones can be declared, and only with their own weapon type. Merge with one attack of the Attack action. Declare before rolling. One per turn (two at rank S). Durability comes off the weapon, or off unarmed strikes.</p>'+
  '<div class="row" style="margin:8px 0"><span class="lbl" style="margin:0">Unarmed durability</span><button class="btn sm" data-a="unarmed" data-n="-1">−</button><span class="cur" style="font-size:17px">'+S.unarmed.cur+'</span><span class="sl">/</span><input class="num w44" type="number" data-b="unarmed.max" value="'+S.unarmed.max+'"><button class="btn sm" data-a="unarmed" data-n="1">+</button>'+(C.unarmedNote?'<span class="tbd">'+esc(C.unarmedNote)+'</span>':'')+'</div>';
 if(!S.inf.length)h+='<div class="empty">No infusions learned yet. Each rank from D to A unlocks one, which the DM assigns from that weapon\'s pool.</div>';
 S.inf.forEach(function(f){var src=infSource(f),c=src?infCost(f,src):f.dur;
  h+='<div class="inf'+(f.eq?' eq':'')+'"><div class="row"><b class="cz" style="color:#fff;font-size:15.5px">'+esc(f.name)+'</b><span class="tag">'+tagIcons(f.weapon)+esc(f.weapon)+(f.rank?' · rank '+esc(f.rank):'')+'</span><span class="tag gold">'+f.dur+' dur'+(src&&c!==f.dur?' → '+c:'')+'</span><span style="margin-left:auto" class="row"><button class="chip'+(f.eq?' on':'')+'" data-a="infeq" data-id="'+f.id+'">'+(f.eq?'equipped':'equip')+'</button><button class="btn sm pri" data-a="infuse" data-id="'+f.id+'"'+(f.eq?'':' disabled')+'>declare</button>'+(TRDM?'<button class="btn sm dgr" data-a="infdel" data-id="'+f.id+'">×</button>':'')+'</span></div><p style="font-size:15px;margin-top:4px">'+esc(f.text)+'</p><div class="sub">'+(src?'draws from '+esc(src.name)+(src.it&&durMax(src.it)===0?' (set its rarity for durability)':''):'no equipped weapon of this type')+'</div></div>';});
 h+=infLearnBox(d)+(TRDM?'<div class="form" style="margin-top:10px"><div class="fld"><span class="lbl">Custom or Signature infusion</span><input type="text" id="infN" placeholder="name"></div><div class="fld"><span class="lbl">Weapon</span><input type="text" id="infW"></div><div class="fld"><span class="lbl">Dur</span><input class="num" type="number" id="infD" value="1"></div><div class="fld wide"><span class="lbl">Effect</span><input type="text" id="infT"></div><button class="btn" data-a="infcustom" style="height:32px">Add custom</button></div>':'')+'</section>';
 h+=starBox(d);
 $("body-equip").innerHTML=h;}
/* Learn box: pick a weapon pool and rank, roll 2d4 (doubles reroll one die), keep one. */
/* Only the DM assigns Combat Infusions and Star Infusions: learning, adding and removing need DM mode (the DM passphrase, same as Upgrades). */
function infDmBar(what){return '<div class="row" style="margin:8px 0"><button class="btn sm'+(TRDM?' pri':'')+'" data-a="trdm" title="The DM unlocks this with the DM passphrase">'+(TRDM?'DM mode on · lock again':'🔒 DM: assign '+what)+'</button><span class="sub" style="margin:0">'+(TRDM?'Changes are open until you lock again.':'Only the DM assigns '+what+'.')+'</span></div>';}
function infLearnBox(d){if(!TRDM)return infDmBar("infusions");var U=S.ui,w=Math.max(0,Math.min(INF_POOLS.length-1,num(U.infW))),r=U.infR==null||U.infR===""?infRankFor(w):Math.max(0,Math.min(3,num(U.infR))),P=INF_POOLS[w],R=U.infRoll&&U.infRoll.w===w&&U.infRoll.r===r?U.infRoll.a:[];
 var h='<div class="card" style="margin-top:10px"><div class="row"><b class="cz" style="color:#fff">Learn an infusion</b><select class="sel" data-b="ui.infW">'+INF_POOLS.map(function(p,i){return '<option value="'+i+'"'+(i===w?' selected':'')+'>'+esc(p[0])+'</option>';}).join("")+'</select><select class="sel" data-b="ui.infR">'+["D","C","B","A"].map(function(x,i){return '<option value="'+i+'"'+(i===r?' selected':'')+'>Rank '+x+'</option>';}).join("")+'</select><button class="btn sm pri" data-a="infroll">Roll 2d4</button><span class="sub" style="margin:0">'+esc(P[1])+'</span></div>';
 h+='<table style="margin-top:8px"><tr><th class="n">d4</th><th>Infusion</th><th class="n">Dur</th><th></th></tr>';
 P[2][r].forEach(function(e,i){var have=S.inf.some(function(f){return f.name===e[0]&&f.weapon===P[0];}),hit=R.indexOf(i)>=0;
  h+='<tr'+(hit?' style="background:rgba(217,177,84,.13)"':'')+'><td class="n">'+(i+1)+(hit?' <span class="chip on">rolled</span>':'')+'</td><td><b>'+esc(e[0])+(e[3]?'*':'')+'</b> <span class="sub" style="margin:0">'+esc(cap1(e[2]))+'</span></td><td class="n">'+e[1]+'</td><td>'+(have?'<span class="chip ok">learned</span>':'<button class="btn sm" data-a="inflearn" data-id="'+w+'|'+r+'|'+i+'">learn</button>')+'</td></tr>';});
 h+='</table>'+infDmBar("infusions")+'<p class="note">Roll on the pool for the rank just reached and keep one of the two. If both are useless for this character, the DM may swap one for any infusion in that rank\'s pool. Rank S is the Signature Infusion the DM writes: add it as a custom infusion. A star (*) marks an infusion from the original list.</p></div>';return h;}
/* Star Infusion: any weapon (unarmed or Worn too), no durability, no equipped slot, once per encounter. */
function starBox(d){var cap=d.starCap||1,rankA=(S.prof||[]).some(function(p){return rankIdx(p)>=4;}),h='<section id="star"><h2>Star Infusion <span class="sub2">any weapon · no durability · no equipped slot · once per encounter</span></h2>';
 if(!S.star.length)h+='<div class="empty">No Star Infusion yet. '+(rankA?'A weapon has reached rank A, so it\'s unlocked: the DM rolls the d8 or adds the one they wrote.':'It unlocks the first time any weapon reaches rank A, or earlier through story.')+'</div>';
 S.star.forEach(function(x){h+='<div class="inf eq"><div class="row"><b class="cz" style="color:#fff;font-size:15.5px">★ '+esc(x.name)+'</b><span class="tag gold">'+(x.used?'used this encounter':'ready')+'</span><span style="margin-left:auto" class="row"><button class="btn sm pri" data-a="staruse" data-id="'+x.id+'"'+(x.used?' disabled':'')+'>use</button>'+(x.used&&TRDM?'<button class="btn sm" data-a="starready" data-id="'+x.id+'">reset</button>':'')+(TRDM?'<button class="btn sm dgr" data-a="stardel" data-id="'+x.id+'">×</button>':'')+'</span></div><p style="font-size:15px;margin-top:4px">'+esc(x.text)+'</p><div class="sub">Can join an attack on the same turn as a normal infusion. Resets when combat starts.</div></div>';});
 h+=infDmBar("the Star Infusion");
 if(S.star.length<cap&&TRDM)h+='<div class="form" style="margin-top:10px"><button class="btn pri" data-a="starroll" style="height:32px">Roll d8</button><div class="fld"><span class="lbl">Or pick</span><select class="sel" id="starSel"><option value="">choose…</option>'+STAR_POOL.map(function(p,i){return '<option value="'+i+'">'+(i+1)+' · '+esc(p[0])+'</option>';}).join("")+'</select></div><button class="btn" data-a="starpick" style="height:32px">Add</button><div class="fld"><span class="lbl">Or the DM\'s custom Star</span><input type="text" id="starN" placeholder="name"></div><div class="fld wide"><span class="lbl">Effect</span><input type="text" id="starT"></div><button class="btn" data-a="starcustom" style="height:32px">Add custom</button></div>';
 if(cap>1)h+='<p class="note">Living Arsenal: you hold a second Star Infusion.</p>';
 return h+'</section>';}
function infSource(f){var w=String(f.weapon||"").toLowerCase();var eq=equipped().filter(function(it){return it.cat==="weapon";});
 for(var i=0;i<eq.length;i++){if(wTagHas(eq[i],w))return {name:eq[i].name,it:eq[i]};}
 if(w.indexOf("unarmed")>-1)return {name:"unarmed strikes",it:null};return null;}
function infCost(f,src){var c=num(f.dur);var row=src.it?wRow(src.it):profRow("Unarmed");if(rankIdx(row)>=4)c--;if(src.it&&hasProp(src.it,"Resonant"))c--;return Math.max(1,c);}
function declareInf(id){var f=S.inf.filter(function(x){return x.id===id;})[0];if(!f)return;var src=infSource(f);if(!src){flash("No equipped weapon of that type");return;}
 if(src.it&&!wMeets(src.it)){flash("Your rank is below what "+src.it.name+" needs: no infusions with it");return;}
 var row=src.it?wRow(src.it):profRow("Unarmed"),lim=rankIdx(row)>=5?2:1;if(S.infUsed>=lim){flash("Infusion limit reached this turn");return;}
 var c=infCost(f,src);
 if(src.it){if(num(src.it.dur)<c){flash(src.it.name+" is Worn or too low. Refine at the Forgery");return;}src.it.dur=num(src.it.dur)-c;}
 else{if(S.unarmed.cur<c){flash("Unarmed durability too low");return;}S.unarmed.cur-=c;}
 S.infUsed++;logline("Declared "+f.name+" ("+c+" durability from "+src.name+")");}
function itemEditor(it,d,inSlot){var h='<div class="row" style="justify-content:space-between"><h3 class="cz" style="color:#fff;font-size:19px">'+esc(it.name||"Unnamed")+'</h3><div class="row">';
 if(inSlot)h+='<button class="btn sm" data-a="unequip" data-id="'+it.id+'">Unequip to storage</button>';
 h+='<button class="btn sm" data-a="closeitem">close</button></div></div>';
 h+='<div class="form" style="margin-top:8px"><div class="fld"><span class="lbl">Name</span><input type="text" data-it="'+it.id+'" data-f="name" value="'+esc(it.name)+'"></div>'+
  '<div class="fld"><span class="lbl">Category</span><select class="sel" data-it="'+it.id+'" data-f="cat">'+CATS.map(function(c){return '<option value="'+c[0]+'"'+(it.cat===c[0]?' selected':'')+'>'+c[1]+'</option>';}).join("")+'</select></div>'+
  '<div class="fld"><span class="lbl">Rarity</span><select class="sel" data-it="'+it.id+'" data-f="rarity">'+RARITY.map(function(r){return '<option value="'+r[0]+'"'+(it.rarity===r[0]?' selected':'')+'>'+r[1]+'</option>';}).join("")+'</select></div>'+
  '<div class="fld"><span class="lbl">Quantity</span><input class="num" type="number" data-it="'+it.id+'" data-f="qty" value="'+it.qty+'"></div>';
 if(it.cat==="weapon"){var r=rankIdx(wRow(it)),mx=durMax(it);
  var wtl=bandTags(it.weaponType);h+='<div class="fld wtags"><span class="lbl">Weapon tags <span class="sub2">tap to toggle</span></span><div class="tagset">'+BANDS.map(function(b){var on=wtl.indexOf(b)>-1;return '<button class="tagtog'+(on?' on':'')+'" style="--tc:'+TAG_ICON[tagKey(b)][0]+'" data-a="wtag" data-id="'+it.id+'" data-n="'+b+'" title="'+(on?'Remove ':'Add ')+esc(BAND_LABEL[b]||b)+'">'+tagIcon(b)+esc(BAND_LABEL[b]||b)+'</button>';}).join("")+wtl.filter(function(t){return BANDS.indexOf(t)<0;}).map(function(t){return '<span class="chip warn" title="Not a weapon type: tap a type to replace it">'+esc(t)+'</span>';}).join("")+'</div></div>'+
   '<div class="fld"><span class="lbl">Rank to wield</span><select class="sel" data-it="'+it.id+'" data-f="req"><option value="">none</option>'+RANKS.map(function(x){return '<option'+(it.req===x?' selected':'')+'>'+x+'</option>';}).join("")+'</select>'+(it.req?(wMeets(it)?'<span class="chip ok">you: '+RANKS[r]+'</span>':'<span class="chip bad">you: '+RANKS[r]+' · can\'t wield</span>'):'')+'</div>'+
   '<div class="fld"><span class="lbl">To hit (as written)</span><input type="text" data-it="'+it.id+'" data-f="atk" value="'+esc(it.atk)+'"></div><div class="fld"><span class="lbl">Damage</span><input type="text" data-it="'+it.id+'" data-f="dmg" value="'+esc(it.dmg)+'"></div>'+
   '<div class="fld"><label class="sub"><input type="checkbox" data-it="'+it.id+'" data-f="twoSlot"'+(it.twoSlot?' checked':'')+'> takes both weapon slots</label></div></div>';
  h+='<div class="card" style="margin-top:10px"><div class="row"><span class="lbl" style="margin:0">Durability</span><button class="btn sm" data-a="dur" data-id="'+it.id+'" data-n="-1">−</button><span class="cur" style="font-size:17px">'+it.dur+'</span><span class="sl">/ '+mx+'</span><button class="btn sm" data-a="dur" data-id="'+it.id+'" data-n="1">+</button><button class="btn sm" data-a="refine" data-id="'+it.id+'">refine ('+Math.max(0,mx-num(it.dur))*50+' gp)</button>'+(num(it.dur)<=0&&mx?'<span class="chip bad">Worn</span>':'')+(!mx?'<span class="tbd">set rarity</span>':'')+'</div><div class="dur">';
  for(var i=0;i<mx;i++)h+='<i class="'+(i<num(it.dur)?'':'x')+'"></i>';
  var eff=[];wTags(it).forEach(function(t){var k=Object.keys(EFFECTIVE).filter(function(x){return x.toLowerCase()===t.toLowerCase();})[0];if(k&&eff.indexOf(EFFECTIVE[k])<0)eff.push(EFFECTIVE[k]);});activeProps(it).forEach(function(p){var m=/^Slayer\s*\((.+)\)/.exec(p);if(m)eff.push(m[1]);});
  h+='</div><p class="sub">'+(function(){var hr=hitRows(d).filter(function(x){return x.id===it.id;})[0];return hr?'To hit now: <b>'+sgn(hr.total)+'</b> ('+hr.parts.map(function(p){return p.n+' '+sgn(p.v);}).join(', ')+') · edit it under To hit on the Turn tab<br>':'';})()+'Wielder rank in '+esc(it.weaponType||"?")+': <b>'+RANKS[r]+'</b> · property slots '+RANK_PROPS[r]+' of 3'+(eff.length?' · effective vs '+eff.map(function(e){return tagIcon(e)+esc(e);}).join(", ")+' (×1.5, breaks a barrier)':'')+'</p></div>';
 }else if(it.cat==="armor"){var a=it.armor||{};var bases=a.kind?ARMOR_BASE[a.kind]:{};
  h+='<div class="fld"><span class="lbl">Armor weight</span><select class="sel" data-it="'+it.id+'" data-f="armor.kind"><option value="">—</option>'+["light","medium","heavy"].map(function(k){return '<option'+(a.kind===k?' selected':'')+'>'+k+'</option>';}).join("")+'</select></div>'+
   '<div class="fld"><span class="lbl">Tier</span><select class="sel" data-it="'+it.id+'" data-f="armor.tier">'+[1,2,3,4,5].map(function(t){return '<option value="'+t+'"'+(num(a.tier)===t?' selected':'')+'>'+t+'</option>';}).join("")+'</select></div>'+
   '<div class="fld"><span class="lbl">Piece</span><select class="sel" data-a2="armorbase" data-it="'+it.id+'"><option value="">custom</option>'+Object.keys(bases).map(function(b){return '<option value="'+b+'">'+b+' ('+bases[b][clamp(num(a.tier,1),1,5)-1]+')</option>';}).join("")+'</select></div>'+
   '<div class="fld"><span class="lbl">Base AC</span><input class="num" type="number" data-it="'+it.id+'" data-f="armor.base" value="'+num(a.base)+'"></div>'+
   (a.kind==="medium"?'<div class="fld"><span class="lbl">Prime stat</span><select class="sel" data-it="'+it.id+'" data-f="armor.ps"><option value="dex"'+(a.ps!=="con"?' selected':'')+'>DEX</option><option value="con"'+(a.ps==="con"?' selected':'')+'>CON</option></select></div>':'')+'</div>'+
   '';
 }else h+='</div>';
 if(it.cat==="armor"){h+=armorPropEditor(it,d);}else{
 h+='<h4 class="cz" style="margin-top:12px;font-size:14px;color:var(--gold)">Properties <span class="sub2">permanent once imbued</span></h4><div class="row">';
 (it.props||[]).forEach(function(p,i){var act=it.cat!=="weapon"||(wMeets(it)&&i<RANK_PROPS[rankIdx(wRow(it))]);var pi=propInfo(p);
  h+='<span class="chip '+(act?'on':'')+'" title="'+esc(pi?pi[2]:"")+'">'+esc(p)+(act?'':' (rank too low)')+' <button class="btn sm dgr" style="height:18px" data-a="propdel" data-id="'+it.id+'" data-n="'+i+'">×</button></span>';});
 h+='<select class="sel" id="propSel-'+it.id+'"><option value="">add property…</option>'+PROPS.map(function(p){return '<option>'+p[0]+'</option>';}).join("")+'</select><input type="text" id="propTxt-'+it.id+'" placeholder="or type one (e.g. Slayer (Monster))" style="width:210px"><button class="btn sm" data-a="propadd" data-id="'+it.id+'">add</button></div>';}
 h+='<h4 class="cz" style="margin-top:12px;font-size:14px;color:var(--gold)">Abilities on this item</h4>';
 (it.abilities||[]).forEach(function(a){h+='<div class="ab-row"><div class="form"><div class="fld"><span class="lbl">Name</span><input type="text" data-it="'+it.id+'" data-ab="'+a.id+'" data-f="name" value="'+esc(a.name)+'"></div><div class="fld"><span class="lbl">Type</span><select class="sel" data-it="'+it.id+'" data-ab="'+a.id+'" data-f="kind">'+KINDS.map(function(k){return '<option value="'+k[0]+'"'+(a.kind===k[0]?' selected':'')+'>'+k[1]+'</option>';}).join("")+'</select></div><div class="fld"><span class="lbl">Cost</span><input type="text" data-it="'+it.id+'" data-ab="'+a.id+'" data-f="cost" value="'+esc(a.cost||"")+'"></div><div class="fld"><span class="lbl">Damage</span><input type="text" data-it="'+it.id+'" data-ab="'+a.id+'" data-f="dmg" value="'+esc(a.dmg||"")+'" placeholder="e.g. 2d8+WIS"></div><button class="btn sm dgr" data-a="abdel" data-id="'+it.id+'" data-n="'+a.id+'">remove</button><div class="fld wide"><textarea style="min-height:54px" data-it="'+it.id+'" data-ab="'+a.id+'" data-f="text">'+esc(a.text||"")+'</textarea></div></div></div>';});
 h+='<button class="btn sm" data-a="abadd" data-id="'+it.id+'" style="margin-top:7px">+ ability</button>';
 h+='<h4 class="cz" style="margin-top:12px;font-size:14px;color:var(--gold)">Stat bonuses while equipped</h4><div class="row">';
 [["tl","TL"],["ac","AC"],["init","Init"],["speed","Speed"],["hp","Max HP"],["itemSlots","Item slots"]].forEach(function(m){h+='<span class="lbl" style="margin:0">'+m[1]+'</span><input class="num w44" type="number" data-it="'+it.id+'" data-f="mods.'+m[0]+'" value="'+num((it.mods||{})[m[0]])+'">';});
 h+='</div><div class="fld" style="margin-top:10px"><span class="lbl">Description</span><textarea style="min-height:60px" data-it="'+it.id+'" data-f="desc">'+esc(it.desc)+'</textarea></div>';
 return h;}


/* ===================== WEALTH ===================== */
var COIN={cp:1,sp:10,gp:100,pp:1000},CDESC=["pp","gp","sp","cp"];
function parseCoins(t){var o={cp:0,sp:0,gp:0,pp:0},m,re=/(\d+(?:\.\d+)?)\s*(pp|gp|sp|cp)\b/gi,any=false;t=String(t||"");
 while((m=re.exec(t))){o[m[2].toLowerCase()]+=+m[1];any=true;}
 if(!any&&/^\s*\d+(\.\d+)?\s*$/.test(t)){o.gp=+t;any=true;}return any?o:null;}
function coinsCp(o){return Math.round(CDESC.reduce(function(a,k){return a+num(o[k])*COIN[k];},0));}
function fmtCoins(cp){cp=Math.round(cp);var neg=cp<0,p=[];cp=Math.abs(cp);CDESC.forEach(function(k){var n=Math.floor(cp/COIN[k]);cp-=n*COIN[k];if(n)p.push(n+" "+k);});return (neg?"−":"")+(p.join(" ")||"0 gp");}
/* Spend: pay in the entry's own coins first, then any coins that fit, then break the smallest larger coin and take change. */
function spendCoins(o){var W=S.wealth,need=coinsCp(o);if(need<=0)return true;var had=coinsCp(W)>=need;
 CDESC.filter(function(k){return num(o[k])>0;}).forEach(function(k){var u=Math.min(Math.max(0,num(W[k])),Math.floor(need/COIN[k]));W[k]=num(W[k])-u;need-=u*COIN[k];});
 CDESC.forEach(function(k){var u=Math.min(Math.max(0,num(W[k])),Math.floor(need/COIN[k]));W[k]=num(W[k])-u;need-=u*COIN[k];});
 if(need>0){for(var i=CDESC.length-1;i>=0;i--){var k=CDESC[i];if(num(W[k])>0&&COIN[k]>need){W[k]=num(W[k])-1;var ch=COIN[k]-need;need=0;
   CDESC.forEach(function(c){if(COIN[c]<COIN[k]){var n=Math.floor(ch/COIN[c]);W[c]=num(W[c])+n;ch-=n*COIN[c];}});break;}}}
 if(need>0){var pk=CDESC.filter(function(k){return num(o[k])>0;})[0]||"gp";W[pk]=num(W[pk])-Math.ceil(need/COIN[pk]);var over=Math.ceil(need/COIN[pk])*COIN[pk]-need;if(over)W.cp=num(W.cp)+over;}
 normDebt();return had;}
function normDebt(){var t=coinsCp(S.wealth);if(t>=0)return;t=-t;CDESC.forEach(function(k){var n=Math.floor(t/COIN[k]);S.wealth[k]=n?-n:0;t-=n*COIN[k];});}
function gainCoins(o){var W=S.wealth;if(coinsCp(W)<0){var t=coinsCp(W)+coinsCp(o);CDESC.forEach(function(k){W[k]=0;});if(t<0){W.cp=t;normDebt();}else{CDESC.forEach(function(k){var n=Math.floor(t/COIN[k]);W[k]=n;t-=n*COIN[k];});}return;}CDESC.forEach(function(k){if(num(o[k]))W[k]=num(W[k])+num(o[k]);});}
function wlog(t){S.wlog.push(t);if(S.wlog.length>30)S.wlog=S.wlog.slice(-30);logline(t);}
function applySub(sub){var o=parseCoins(sub.amt);if(!o){flash("Couldn't read the amount for "+sub.name);return false;}
 if(sub.type==="income"){gainCoins(o);wlog("+"+fmtCoins(coinsCp(o))+" "+sub.name);return true;}
 var ok=spendCoins(o);wlog("−"+fmtCoins(coinsCp(o))+" "+sub.name+(ok?"":" (went into debt)"));return true;}
function subNet(){var n=0;S.subs.forEach(function(x){if(!x.on)return;var o=parseCoins(x.amt);if(o)n+=(x.type==="income"?1:-1)*coinsCp(o);});return n;}
function renderWealth(){var h='<section id="wealth"><h2>Wealth <span class="sub2">'+fmtCoins(coinsCp(S.wealth))+' in total</span></h2><div class="vitals">';
 ["pp","gp","sp","cp"].forEach(function(k){h+='<div class="vit"><div class="lb">'+{cp:"Copper",sp:"Silver",gp:"Gold",pp:"Platinum"}[k]+'</div><input class="num" style="width:100%;font-size:20px" type="number" data-b="wealth.'+k+'" value="'+num(S.wealth[k])+'"></div>';});
 h+='</div><div class="row" style="margin-top:8px"><span class="lbl" style="margin:0">One-off</span><input type="text" id="wOne" placeholder="e.g. 150 gp or 2 pp 5 gp" style="width:180px"><input type="text" id="wWhy" placeholder="what for" style="width:180px"><button class="btn sm" data-a="wspend">Spend</button><button class="btn sm" data-a="wgain">Receive</button></div></section>';
 var net=subNet();
 h+='<section id="recurring"><h2>Recurring <span class="sub2">subscriptions, allowances, income</span></h2><div class="card">';
 if(!S.subs.length)h+='<div class="empty">Nothing recurring yet.</div>';
 S.subs.forEach(function(x){var o=parseCoins(x.amt);
  h+='<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><input type="checkbox" data-sub="'+x.id+'" data-f="on"'+(x.on?' checked':'')+' title="Include when processing"><input type="text" data-sub="'+x.id+'" data-f="name" value="'+esc(x.name)+'" style="flex:2;min-width:140px"><input type="text" data-sub="'+x.id+'" data-f="amt" value="'+esc(x.amt)+'" style="width:130px'+(o?'':';border-color:var(--blood)')+'"><select class="sel" data-sub="'+x.id+'" data-f="type"><option value="expense"'+(x.type!=="income"?' selected':'')+'>expense</option><option value="income"'+(x.type==="income"?' selected':'')+'>income</option></select><span class="chip '+(x.type==="income"?'ok':'bad')+'">'+(o?(x.type==="income"?"+":"−")+fmtCoins(coinsCp(o)):"?")+'</span><button class="btn sm" data-a="subone" data-id="'+x.id+'">'+(x.type==="income"?'collect':'pay')+' now</button><button class="btn sm dgr" data-a="subdel" data-id="'+x.id+'">×</button></div>';});
 h+='<div class="row" style="margin-top:10px"><input type="text" id="subN" placeholder="name, e.g. Alliyah\'s allowance" style="flex:2;min-width:160px"><input type="text" id="subA" placeholder="30 pp" style="width:120px"><select class="sel" id="subT"><option value="expense">expense</option><option value="income">income</option></select><button class="btn sm" data-a="subadd">add</button></div>';
 h+='<div class="row" style="justify-content:space-between;border-top:2px solid var(--ac-line);margin-top:12px;padding-top:10px"><div><span class="lbl">Net per '+esc((S.cycle||"week").toLowerCase())+'</span><span class="cz" style="font-size:28px;font-weight:700;color:'+(net<0?'#ff8f9a':'#9fe8dc')+'">'+(net>0?'+':'')+fmtCoins(net)+'</span><div class="sub">after processing: '+fmtCoins(coinsCp(S.wealth)+net)+(coinsCp(S.wealth)+net<0?' <span class="chip bad">short</span>':'')+'</div></div>'+
  '<div class="row"><span class="lbl" style="margin:0">Cycle</span><input type="text" data-b="cycle" value="'+esc(S.cycle||"Week")+'" style="width:90px"><button class="btn pri lg" data-a="subrun">Process '+esc((S.cycle||"week").toLowerCase())+'</button></div></div>';
 if(S.wlog.length)h+='<div class="log">'+S.wlog.slice(-10).reverse().map(function(t){return '<div>'+esc(t)+'</div>';}).join("")+'</div>';
 return h+'<p class="note">Amounts take any mix of coins ("49 pp 6 gp"); a bare number is gold. Paying uses the listed coins first, then whatever fits, then breaks a larger coin and keeps the change. Unticked lines are skipped when processing.</p></div></section>';}

function armorPropEditor(it,d){var a=it.armor||{},k=a.kind,t=clamp(num(a.tier,1),1,5),h='';
 if(!k)return '<p class="note">Set the armor weight above to pick its properties.</p>';
 var cap=ARMOR_PICKS[k],L=ARMOR_PROPS[k],have=(it.props||[]).map(function(p){return p.toLowerCase();});
 h+='<h4 class="cz" style="margin-top:12px;font-size:14px;color:var(--gold)">Armor properties <span class="sub2">'+(it.props||[]).length+' / '+cap+' · '+k+' list · tier '+t+' scales on '+(t<=2?'PB':t<=4?'Prime Stat':'Prime Stat + tier 5 effect')+'</span></h4>';
 (it.props||[]).forEach(function(p,i){var df=armorPropDef(k,p),over=i>=cap;
  h+='<div class="ab-row"'+(over?' style="opacity:.55"':'')+'><div class="row"><b class="cz" style="color:#fff">'+esc(p)+'</b>'+(df?'<span class="sub" style="margin:0">'+esc(df[1])+'</span>':'<span class="chip bad">not on the '+k+' list</span>')+(over?'<span class="chip bad">over the limit, inactive</span>':'')+'<button class="btn sm dgr" style="margin-left:auto" data-a="apropdel" data-id="'+it.id+'" data-n="'+i+'">remove</button></div>'+
   (df?'<table style="margin:6px 0 0;font-size:14px"><tr'+(t<=2?' class="hl"':'')+'><td class="n">T1–2</td><td>'+esc(df[2])+'</td></tr><tr'+(t>=3&&t<=4?' class="hl"':'')+'><td class="n">T3–4</td><td>'+esc(df[3])+'</td></tr><tr'+(t===5?' class="hl"':'')+'><td class="n">T5</td><td>'+esc(df[4])+'</td></tr></table>':'')+'</div>';});
 if((it.props||[]).length<cap)h+='<div class="row" style="margin-top:8px"><select class="sel" id="apSel-'+it.id+'"><option value="">add a '+k+' property…</option>'+L.filter(function(x){return have.indexOf(x[0].toLowerCase())<0;}).map(function(x){return '<option value="'+esc(x[0])+'">'+esc(x[0])+' · '+esc(x[1])+'</option>';}).join("")+'</select><button class="btn sm" data-a="apropadd" data-id="'+it.id+'">add</button></div>';
 var LG=ARMOR_LEGENDARY[k]||[];
 h+='<h4 class="cz" style="margin-top:12px;font-size:14px;color:var(--gold)">Legendary property <span class="sub2">DM-granted · tier 4+ · doesn\'t count toward the '+cap+'</span></h4><div class="row"><select class="sel" id="alSel-'+it.id+'"><option value="">none</option>'+LG.map(function(x){return '<option value="'+esc(x[0])+'"'+(it.legendary===x[0]?' selected':'')+'>'+esc(x[0])+'</option>';}).join("")+'<option value="__custom"'+(it.legendary&&!legendaryDef(k,it.legendary)?' selected':'')+'>custom…</option></select><button class="btn sm" data-a="alegset" data-id="'+it.id+'">set</button>'+(it.legendary&&t<4?'<span class="chip warn">needs tier 4+</span>':'')+'</div>';
 if(it.legendary){var lg=legendaryDef(k,it.legendary);h+='<p style="font-size:14.5px;margin-top:6px"><b class="cz">'+esc(it.legendary)+'.</b> '+esc(lg?lg[1]:it.legendaryText||"")+'</p>';}
 return h;}
function armorPropsHtml(d,compact){var P=d.aprops;if(!P.length)return "";var h='';
 P.forEach(function(p){h+='<div class="ab-row"><div class="row"><b class="cz" style="color:#fff">'+esc(p.n)+'</b>'+(p.legendary?'<span class="tag gold">legendary</span>':'')+(p.custom?'<span class="chip bad">off-list</span>':'')+(p.locked?'<span class="chip warn">needs tier 4+</span>':'')+'<span class="tag">'+esc(p.band)+'</span><span class="tag veil">'+esc(p.vlab)+'</span></div><p style="font-size:14.5px;margin-top:3px">'+esc(p.line)+'</p></div>';});
 return h;}

/* ===================== RENDER: STORAGE ===================== */
function renderStorage(d){var h=renderWealth()+(C.wealthNote?'<p class="note">'+C.wealthNote+'</p>':'');
 h+='<section id="additem"><h2>Add to storage</h2><div class="form"><div class="fld"><span class="lbl">Name</span><input type="text" id="niN"></div><div class="fld"><span class="lbl">Category</span><select class="sel" id="niC">'+CATS.map(function(c){return '<option value="'+c[0]+'">'+c[1]+'</option>';}).join("")+'</select></div><div class="fld"><span class="lbl">Qty</span><input class="num" type="number" id="niQ" value="1"></div><div class="fld"><span class="lbl">Rarity</span><select class="sel" id="niR">'+RARITY.map(function(r){return '<option value="'+r[0]+'">'+r[1]+'</option>';}).join("")+'</select></div><div class="fld wide"><span class="lbl">Note</span><input type="text" id="niD"></div><button class="btn" data-a="itemadd" style="height:32px">Add</button></div></section>';
 var list=S.items.filter(function(x){return x.loc==="storage";});
 h+='<section id="storelist"><h2>Stored <span class="sub2">'+list.length+' entries</span></h2><div class="row"><button class="chip'+(S.ui.storeCat==="all"?' on':'')+'" data-a="storecat" data-id="all">All</button>';
 CATS.forEach(function(c){var n=list.filter(function(x){return x.cat===c[0];}).length;if(n)h+='<button class="chip'+(S.ui.storeCat===c[0]?' on':'')+'" data-a="storecat" data-id="'+c[0]+'">'+c[1]+' '+n+'</button>';});
 h+='</div><input type="text" data-b="ui.storeQ" placeholder="filter" value="'+esc(S.ui.storeQ||"")+'" style="max-width:300px;margin:8px 0">';
 var q=(S.ui.storeQ||"").toLowerCase(),shown=0;
 list.forEach(function(x){if(S.ui.storeCat!=="all"&&x.cat!==S.ui.storeCat)return;if(q&&(x.name+" "+x.desc).toLowerCase().indexOf(q)<0)return;shown++;
  var eqable=!!SLOTS.filter(function(s){return s[2]===x.cat;}).length;
  h+='<div class="st-row"><div class="nm">'+esc(x.name)+'<small>'+esc([x.rarity,x.desc].filter(Boolean).join(" · "))+'</small></div><span class="chip">'+esc(CATN[x.cat]||x.cat)+'</span><div class="row"><button class="btn sm" data-a="qty" data-id="'+x.id+'" data-n="-1">−</button><span class="cur" style="font-size:16px;min-width:26px">'+x.qty+'</span><button class="btn sm" data-a="qty" data-id="'+x.id+'" data-n="1">+</button></div><div class="row">'+
   (eqable?'<button class="btn sm pri" data-a="equip" data-id="'+x.id+'">equip</button>':'')+(x.cat==="consumable"?'<button class="btn sm" data-a="toslot" data-id="'+x.id+'">to item slot</button>':'')+'<button class="btn sm" data-a="edititem" data-id="'+x.id+'">'+(S.ui.item===x.id?'close':'edit')+'</button><button class="btn sm dgr" data-a="itemdel" data-id="'+x.id+'">×</button></div></div>';
  if(S.ui.item===x.id)h+='<div class="detail">'+itemEditor(x,d,false)+'</div>';});
 if(!shown)h+='<div class="empty">Nothing stored'+(q||S.ui.storeCat!=="all"?' matches that filter':'')+'.</div>';
 $("body-storage").innerHTML=h+'</section>';}

/* ===================== RENDER: RELATIONSHIPS ===================== */

/* ===================== RULES ===================== */
function renderRules0(){var h='<section id="r-strain"><h2>Transformation strain</h2><table><tr><th>State</th><th>Trigger</th><th>Effect</th></tr><tr><td>Strained</td><td class="n">TL &lt; 50%</td><td>Disadvantage on CON saves to keep concentration. Transformation abilities +5 TL. −10 ft speed.</td></tr><tr><td>Fractured</td><td class="n">TL &lt; 25%</td><td>20% of max HP as non-regenerable damage. Abilities +10 TL total. Disadvantage on all CON checks. −15 ft movement.</td></tr><tr><td>Collapse</td><td class="n">TL = 0</td><td><b>Revert</b>: transformation ends, stunned 1 round, no retransforming until a long rest. <b>Burn</b>: stay transformed, upkeep comes out of max HP; max HP 0 is death, no death saves.</td></tr></table>'+
 '<div class="flag"><b>How the sheet reads these (confirm):</b> strain only applies while transformed. The +5/+10 surcharge hits every ability that costs TL, but not per-round upkeep. Fractured damage lands once per transformation, the first time TL drops under 25%, and the scar clears on a long rest. Fractured speed is −15 total, not −25. Burned max HP returns on a long rest. Rotating Spark\'s TL gain still lands while burning, but does not end the burn.</div></section>';
 h+='<section id="r-eff"><h2>Effectiveness</h2><p>Lances and polearms vs Cavalry, bows vs Flying, spell attacks vs Heavy Armor. Effective hit = ×1.5 total damage (round down) before ADR or Block, and instantly breaks one barrier. Party members carry tags too.</p></section>';
 h+='<section id="r-wexp"><h2>Weapon ranks</h2><table><tr><th>Source</th><th class="n">WEXP</th></tr><tr><td>At least one hit with the type in an encounter</td><td class="n">+1</td></tr><tr><td>Effective hit, crit or killing blow (once per encounter)</td><td class="n">+1</td></tr><tr><td>Unproficient weapon, or the type is below rank D</td><td class="n">×2</td></tr><tr><td>Gym duel</td><td class="n">+2 to 6</td></tr><tr><td>Tournament placement</td><td class="n">+2 to 5</td></tr></table>'+
 '<table><tr><th>Rank</th><th class="n">WEXP</th><th>Unlocks</th></tr>'+RANKS.map(function(r,i){return '<tr><td><span class="rank r-'+r+'">'+r+'</span></td><td class="n">'+RANK_TH[i]+'</td><td>'+RANK_REWARD[i]+'</td></tr>';}).join("")+'</table>'+
 '<p class="note">Durability by rarity: Common 5 · Uncommon 10 · Rare 15 · Very Rare 20 · Legendary 25. Only infusions spend it. At 0 the weapon is Worn: basic attacks and properties still work, infusions do not until Refined (50 gp per missing point).</p></section>';
 h+='<section id="r-props"><h2>Weapon properties</h2><table><tr><th>Property</th><th>Tier</th><th>Effect</th></tr>'+PROPS.map(function(p){return '<tr><td>'+p[0]+'</td><td>'+p[1]+'</td><td>'+p[2]+'</td></tr>';}).join("")+'</table><p class="note">Imbue: Minor 150 gp, Major 300 gp, plus materials. Permanent, no duplicates.</p></section>';
 h+='<section id="r-armor"><h2>Armor overhaul</h2><table><tr><th>Tier</th><th class="n">Bonus</th><th class="n">UD cap</th><th class="n">AC max</th><th class="n">Light / Med DEX cap</th><th class="n">ADR value L / M / H</th></tr>';
 for(var t=1;t<=5;t++)h+='<tr><td>'+["","Forged","Tempered","Masterwork","Mythic","Transcendent"][t]+'</td><td class="n">+'+TIER_BONUS[t]+'</td><td class="n">'+UD_CAP[t]+'</td><td class="n">'+AC_MAX[t]+'</td><td class="n">+'+LIGHT_CAP[t]+' / +'+MED_CAP[t]+'</td><td class="n">'+ARMOR_VAL.light[t]+' / '+ARMOR_VAL.medium[t]+' / '+ARMOR_VAL.heavy[t]+'</td></tr>';
 h+='</table><p class="note">Unarmored Defense tier comes from character level (1–10 T1, 11–20 T2, 21–30 T3…). Overflow Toughness: every 2 AC over the cap is one hit die of temp HP at the start of combat.</p></section>';
 h+='<section id="r-items"><h2>Equipment</h2><p>1 head, 1 armor, 1 legs, 1 feet, 2 weapons, 3 accessories. Item slots hold consumables: baseline 3. Using one is a bonus action. Unslotted items can\'t be reached in combat. Mid-combat weapon swap: free object interaction, one weapon per turn.</p></section>';
 h+=renderStatusRules();
 $("body-rules").innerHTML=h;}

/* ===================== DAMAGE CALCULATOR =====================
   Max-damage system: every die resolves at its maximum. No rolling.
   Order per strike: weapon dice (+extra dice, doubled on a crit) + flat + riders
   → effective ×1.5 (round down) → vulnerable ×2 → half (round down) → − target ADR (attack rolls only). */
var STATTOK={STR:"str",DEX:"dex",CON:"con",INT:"int",WIS:"wis",CHA:"cha"};
function dmgNorm(s){s=String(s||"").toUpperCase();
 s=s.replace(/STRENGTH/g,"STR").replace(/DEXTERITY/g,"DEX").replace(/CONSTITUTION/g,"CON").replace(/INTELLIGENCE/g,"INT").replace(/WISDOM/g,"WIS").replace(/CHARISMA/g,"CHA");
 s=s.replace(/PROFICIENCY(\s*BONUS)?/g,"PB").replace(/\bPROF\b/g,"PB");
 s=s.replace(/\b(STR|DEX|CON|INT|WIS|CHA)\s*(MODIFIER|MOD)\b/g,"$1").replace(/\bMODIFIER\b/g,"MOD").replace(/\bSTAT\b/g,"MOD");
 s=s.replace(/[×✕]/g,"*").replace(/(\d|\b(?:STR|DEX|CON|INT|WIS|CHA|PB|MOD))\s*X\s*(\d)/g,"$1*$2").replace(/−|–/g,"-");
 /* "×3 arrows", "×2 strikes", "×3 · Blades": a count of attacks, not a damage multiplier */
 s=s.replace(/\*\s*\d+\s*(?=(?:STRIKE|HIT|ARROW|ATTACK|TIME|SHOT|BOLT|PROJECTILE|TARGET|ROUND|TURN|ORB|BLADE|SWING|CLAW|SLASH)S?\b|[·,;(])/g," ");
 s=s.replace(/\s*([+\-*])\s*/g,"$1").replace(/\s+/g," ").trim();
 return s;}
var DMG_TOK=/([+\-]?)(\d*D\d+|\d+|STR(?![A-Z])|DEX(?![A-Z])|CON(?![A-Z])|INT(?![A-Z])|WIS(?![A-Z])|CHA(?![A-Z])|PB(?![A-Z])|MOD(?![A-Z]))(?:\*(\d+))?/y;
var DMG_WORD=/ ?[A-Z][A-Z.'()·\/]*(?: [A-Z][A-Z.'()·\/]*)* ?(?=[+\-])/y;
function dmgScan(s){var toks=[],pos=0,m;s=dmgNorm(s);DMG_TOK.lastIndex=0;
 while(pos<s.length){DMG_TOK.lastIndex=pos;m=DMG_TOK.exec(s);
  if(!m||!m[0]){if(toks.length){DMG_WORD.lastIndex=pos;var w=DMG_WORD.exec(s);if(w&&w[0]&&pos+w[0].length<s.length){pos+=w[0].length;continue;}}break;}
  toks.push({sg:m[1]==="-"?-1:1,t:m[2],x:m[3]?+m[3]:1});pos=DMG_TOK.lastIndex;}
 var rest=s.slice(pos);return {toks:toks,rest:rest,ok:toks.length>0&&(!rest||/^ ?[A-Z·(]/.test(rest))};}
function dmgStatVal(t,d){if(t==="PB")return d.pb;if(t==="MOD"){var k=S.dmg&&S.dmg.statFor===S.dmg.expr?S.dmg.stat:"";if(k==="best"||!k||d.mod[k]==null)return Math.max(d.mod.str,d.mod.dex);return d.mod[k];}return num(d.mod[STATTOK[t]]);}
function parseExpr(s,d){var out={dice:[],flat:0,ok:false};s=mhpStrip(s);if(!String(s||"").trim()){if(mhpOf(arguments[0]))out.ok=true;return out;}var r=dmgScan(s);if(!r.ok)return out;
 r.toks.forEach(function(k){var t=k.t;
  if(/^\d*D\d+$/.test(t)){var p=t.split("D");out.dice.push({n:(p[0]===""?1:+p[0])*k.sg*k.x,m:+p[1]});}
  else if(/^\d+$/.test(t))out.flat+=k.sg*(+t)*k.x;else out.flat+=k.sg*k.x*dmgStatVal(t,d);});
 out.ok=true;return out;}
/* "% of the target's max HP" is never folded into the number: players don't know enemy max HP, so it rides along as its own part for the DM */
var MHP_RE=/[+]?\s*(\d+(?:\.\d+)?)\s*%\s*(?:of\s+)?(?:(?:the\s+)?(?:target|creature|enemy)(?:'s|s)?\s+)?max(?:imum)?\.?\s*(?:hp|health|hit\s*points)/ig;
function mhpOf(str){var t=0,m;MHP_RE.lastIndex=0;while((m=MHP_RE.exec(String(str||""))))t+=+m[1];return t;}
function mhpStrip(str){return String(str||"").replace(MHP_RE,"");}
function lnPct(l){return Math.round(num(l.mhp)*Math.max(1,num(l.n,1))*100)/100;}
function mhpTxt(p){return "+ "+(Math.round(p*100)/100)+"% of target's max HP";}
function exprFrom(str){str=String(str||"");var mp=mhpOf(str);str=mhpStrip(str);var i=str.search(/\d+\s*d\s*\d+/i);if(i<0)return mp?mp+"% max HP":"";
 var r=dmgScan(str.slice(i).replace(/(\d+)\s*d\s*(\d+)/ig,"$1d$2"));if(!r.toks.length)return "";
 return r.toks.map(function(k,j){return (k.sg<0?"-":j?"+":"")+(/^\d*D\d+$/.test(k.t)?k.t.replace("D","d"):k.t)+(k.x>1?"*"+k.x:"");}).join("")+(mp?"+"+mp+"% max HP":"");}
function dmgType(str){var m=/\b(slashing|piercing|bludgeoning|psychic|necrotic|radiant|cold|fire|lightning|thunder|acid|poison|force|true|soul erosion|vile)\b/i.exec(String(str||""));return m?m[1].toLowerCase():"";}
function dmgSources(){var out=[];
 equipped().forEach(function(it){if(it.cat==="weapon"&&exprFrom(it.dmg))out.push({g:"Weapons",n:it.name,e:exprFrom(it.dmg),t:dmgType(it.dmg)});
  (it.abilities||[]).forEach(function(a){var e=exprFrom(a.dmg)||exprFrom(a.cost);if(e)out.push({g:it.name,n:a.name,e:e,t:dmgType(a.dmg||a.text)});});});
 allKit().forEach(function(k){var e=exprFrom(k.a.dmg)||exprFrom(k.a.cost);if(e)out.push({g:"Kit · "+k.sec.title,n:k.a.n,e:e,t:dmgType(k.a.dmg||k.a.text)});});
 (S.comps||[]).forEach(function(c){(c.attacks||[]).forEach(function(a){var e=exprFrom(a.dmg);if(e)out.push({g:"Companion · "+c.name,n:c.name+": "+a.name,e:e,t:dmgType(a.dmg)});});});
 ((S.spells||{}).list||[]).forEach(function(x){var e=exprFrom(x.dmg);if(e)out.push({g:"Spells",n:x.name,e:e,t:dmgType(x.dmg)});});
 (S.bats||[]).forEach(function(b){(b.gambits||[]).forEach(function(g){var e=exprFrom(g.dmg);if(e)out.push({g:"Battalion · "+b.name,n:b.name+": "+g.name,e:e,t:dmgType(g.dmg)});});});
 return out;}
function riderDefs(){return (C.riders||[]).concat(S.dmg.custRiders||[]);}
function strike0(d,o){var p=parseExpr(o.expr,d);
 if(!p.ok&&!(num(o.flat)||(o.riders||[]).length))return {ok:false,msg:"Couldn't read \""+o.expr+"\". Use dice and numbers, e.g. 3d11+18 or 2d8+WIS."};
 var how=[],dice=0,die0=p.dice.length?p.dice[0].m:0;
 p.dice.forEach(function(x){dice+=x.n*x.m;});
 var xd=num(o.xd);if(xd&&die0){dice+=xd*die0;}
 var dTxt=p.dice.map(function(x){return x.n+"d"+x.m;}).join("+")+(xd&&die0?"+"+xd+"d"+die0:"");
 if(o.crit){dice*=2;how.push(dTxt+" crit = "+dice);}else if(dTxt)how.push(dTxt+" = "+dice);
 var v=dice+p.flat+num(o.flat);if(p.flat)how.push(sgn(p.flat));if(num(o.flat))how.push(sgn(num(o.flat))+" bonus");
 (o.riders||[]).forEach(function(r){var rp=parseExpr(r.e,d),rv=rp.flat;rp.dice.forEach(function(x){rv+=x.n*x.m;});v+=rv;how.push("+"+rv+" "+r.n);});
 var line=how.join(" ")+" → "+v;
 if(o.eff){v=Math.floor(v*1.5);line+=" · effective ×1.5 → "+v;}
 if(o.vuln){v*=2;line+=" · vulnerable ×2 → "+v;}
 if(o.half){v=Math.floor(v/2);line+=" · half → "+v;}
 var sg=statusAgg();if(sg.dmg.p||sg.dmg.f){v=Math.max(0,stApply(v,"dmg",sg));line+=" · status "+(sg.dmg.p?sgn(sg.dmg.p)+"%":"")+(sg.dmg.f?" "+sgn(sg.dmg.f):"")+" → "+v;}
 if(o.atk&&num(o.adr)>0){var adr=Math.max(0,num(o.adr)-(o.sunder?d.pb:0));v=Math.max(0,v-adr);line+=" · −"+adr+" ADR"+(o.sunder?" (Sundering −PB)":"")+" → "+v;}
 return {ok:true,each:v,how:line};}
function dmgOpts0(){var D=S.dmg;return {expr:D.expr,crit:D.crit,eff:D.eff,vuln:D.vuln,half:D.half,xd:D.xd,flat:D.flat,atk:D.atk,adr:D.adr,sunder:D.sunder,
 riders:riderDefs().filter(function(r,i){return D.riders[r.n];})};}
function renderDmg0(d){var D=S.dmg,src=dmgSources(),h='<section id="damage"><h2>Damage calculator <span class="sub2">max dice · no rolling</span></h2><div class="card">';
 h+='<div class="form"><div class="fld" style="grid-column:span 2"><span class="lbl">Attack</span><select class="sel" data-a2="dmgsrc"><option value="">choose, or type below…</option>';
 var g="";src.forEach(function(s,i){if(s.g!==g){if(g)h+='</optgroup>';g=s.g;h+='<optgroup label="'+esc(g)+'">';}h+='<option value="'+i+'"'+(D.label===s.n&&D.expr===s.e?' selected':'')+'>'+esc(s.n)+' · '+esc(s.e)+'</option>';});
 if(g)h+='</optgroup>';
 h+='</select></div><div class="fld"><span class="lbl">Damage</span><input type="text" data-b="dmg.expr" value="'+esc(D.expr)+'" placeholder="3d11+18"></div><div class="fld"><span class="lbl">Label</span><input type="text" data-b="dmg.label" value="'+esc(D.label)+'"></div>'+
  '<div class="fld"><span class="lbl">Target</span><input type="text" data-b="dmg.target" value="'+esc(D.target)+'" placeholder="optional"></div><div class="fld"><span class="lbl">Hits</span><input class="num" type="number" data-b="dmg.n" value="'+D.n+'" min="1"></div></div>';
 h+='<div class="row" style="margin-top:10px">';
 [["crit","Crit"],["eff","Effective ×1.5"],["vuln","Vulnerable ×2"],["half","Half"]].forEach(function(t){h+='<button class="chip'+(D[t[0]]?' on':'')+'" data-a="dmgtog" data-id="'+t[0]+'">'+t[1]+'</button>';});
 h+='<span class="lbl" style="margin:0 0 0 8px">extra dice</span><input class="num w44" type="number" data-b="dmg.xd" value="'+D.xd+'"><span class="lbl" style="margin:0">flat</span><input class="num w44" type="number" data-b="dmg.flat" value="'+D.flat+'"></div>';
 var rd=riderDefs();h+='<div class="row" style="margin-top:8px"><span class="lbl" style="margin:0">Riders</span>';
 rd.forEach(function(r){h+='<button class="chip'+(D.riders[r.n]?' on':'')+'" data-a="dmgrider" data-id="'+esc(r.n)+'" title="'+esc(r.e)+'">'+esc(r.n)+' <span style="opacity:.7">'+esc(r.e)+'</span></button>';});
 h+='<input type="text" id="riderE" placeholder="add rider, e.g. 1d8+WIS" style="width:170px"><button class="btn sm" data-a="rideradd">add</button></div>';
 h+='<div class="row" style="margin-top:8px"><label class="sub" style="margin:0"><input type="checkbox" data-b="dmg.atk"'+(D.atk?' checked':'')+'> attack roll (ADR applies)</label><span class="lbl" style="margin:0 0 0 6px">target ADR</span><input class="num w44" type="number" data-b="dmg.adr" value="'+D.adr+'"><label class="sub" style="margin:0"><input type="checkbox" data-b="dmg.sunder"'+(D.sunder?' checked':'')+'> Sundering</label><label class="sub" style="margin:0 0 0 6px"><input type="checkbox" data-b="dmg.pip"'+(D.pip?' checked':'')+'> tick an Attack pip per hit</label></div>';
 h+='<div class="row" style="margin-top:10px;align-items:center"><div id="dmgPrev" class="mono" style="flex:1;font-size:12.5px;color:var(--dim)">'+dmgPreview(d)+'</div><button class="btn pri lg" data-a="dmgadd">Add</button></div>';
 if(D.lines.length){var tot=0,byT={};
  h+='<table style="margin-top:12px"><tr><th>Strike</th><th>How</th><th class="n">Damage</th><th></th></tr>';
  var totP=0,byP={};D.lines.forEach(function(l){tot+=l.total;var tk=l.target||"—";byT[tk]=(byT[tk]||0)+l.total;if(lnPct(l)){totP+=lnPct(l);byP[tk]=(byP[tk]||0)+lnPct(l);}
   h+='<tr><td>'+esc(l.label||"Strike")+(l.n>1?' ×'+l.n:'')+(l.target?'<div class="sub">→ '+esc(l.target)+'</div>':'')+(l.tags?'<div class="sub">'+esc(l.tags)+'</div>':'')+'</td><td class="mono" style="font-size:12px;color:var(--dim)">'+esc(l.how)+'</td><td class="n" style="font-size:16px;color:#fff">'+l.total+(lnPct(l)?'<div style="font-size:13px;color:#ffd27a">+ '+lnPct(l)+'% max HP</div>':'')+(l.n>1?'<div class="sub">'+l.each+(num(l.mhp)?' + '+num(l.mhp)+'%':'')+' each</div>':'')+'</td><td><button class="btn sm dgr" data-a="dmgdel" data-id="'+l.id+'">×</button></td></tr>';});
  h+='</table><div class="row" style="justify-content:space-between;border-top:2px solid var(--ac-line);padding-top:10px"><div><span class="lbl">Total</span><span class="cz" style="font-size:34px;color:var(--ac);font-weight:700">'+tot+'</span>'+(totP?'<span style="font-size:20px;color:#ffd27a;margin-left:8px">+ '+Math.round(totP*100)/100+'% of max HP</span><div class="sub">The DM adds the % part: the sheet never needs a target\'s max HP.</div>':'');
  var tks=Object.keys(byT);if(tks.length>1||tks[0]!=="—")h+='<div class="sub">'+tks.map(function(t){return esc(t)+" "+byT[t]+(byP[t]?" + "+Math.round(byP[t]*100)/100+"%":"");}).join(" · ")+'</div>';
  h+='</div><div class="row"><button class="btn" data-a="dmgcopy">Copy summary</button><button class="btn" data-a="dmgundo">Undo last</button><button class="btn dgr" data-a="dmgclear">Clear</button></div></div>';}
 else h+='<div class="empty" style="margin-top:8px">No strikes added yet. Pick an attack, set modifiers, press Add. Each strike stacks below with its math; the total sits at the bottom.</div>';
 return h+'<p class="note">Order: dice (crit doubles weapon and extra dice, not riders) + flat + riders → effective ×1.5 → vulnerable ×2 → half → minus ADR. Crit, half and extra dice reset after each Add; everything else stays until you change it.</p></div></section>';}
function dmgPreview(d){var D=S.dmg;if(!D.expr&&!num(D.flat))return "Pick an attack or type its damage.";var r=strike(d,dmgOpts());if(!r.ok)return '<span style="color:#ffb3ba">'+esc(r.msg)+'</span>';
 var n=Math.max(1,num(D.n,1));var hw=esc(r.how).replace(/(\d+)$/,"<b style='color:#fff'>$1</b>");return hw+(n>1?" · ×"+n+" = <b style='color:#fff'>"+r.each*n+"</b>":"")+(num(r.mhp)?" <b style='color:#ffd27a'>"+esc(mhpTxt(r.mhp))+(n>1?" per hit":"")+"</b> <span class='sub' style='margin:0'>(the DM adds this)</span>":"");}
function dmgAdd0(){var d=compute(),D=S.dmg,o=dmgOpts(),r=strike(d,o);if(!r.ok){flash(r.msg);return false;}var n=Math.max(1,num(D.n,1));
 var tags=[D.crit?"crit":"",D.eff?"effective":"",D.vuln?"vulnerable":"",D.half?"half":""].concat(o.riders.map(function(x){return x.n;})).filter(Boolean).join(", ");
 D.lines.push({id:uid("d"),label:D.label||D.expr,target:D.target,n:n,each:r.each,total:r.each*n,how:r.how,tags:tags,round:S.round,mhp:num(S.dmg.mhp)+mhpOf(S.dmg.expr)});
 if(D.pip&&S.eco.atk)S.eco.atk.left=Math.max(0,S.eco.atk.left-n);
 if(D.half)D.atk=true;D.crit=false;D.half=false;D.xd=0;D.n=1;return true;}
function dmgSummary(){var D=S.dmg,tot=0,t=(C.name||"")+" · round "+S.round+"\n";
 D.lines.forEach(function(l){tot+=l.total;t+="• "+(l.label||"Strike")+(l.n>1?" ×"+l.n:"")+(l.target?" → "+l.target:"")+": "+l.total+(lnPct(l)?" + "+lnPct(l)+"% max HP":"")+(l.tags?" ("+l.tags+")":"")+"\n";});var tp=0;D.lines.forEach(function(l){tp+=lnPct(l);});return t+"Total: "+tot+(tp?" + "+Math.round(tp*100)/100+"% of max HP":"");}

/* ===================== BATTALIONS ===================== */
var BAT_TIERS=[["Bronze",1,200],["Silver",2,400],["Gold",3,600]];
var GAMBIT_TYPES=[["physical","Physical"],["magical","Magical"],["support","Support"]];
function batTier(b){for(var i=0;i<BAT_TIERS.length;i++)if(BAT_TIERS[i][0]===b.tier)return BAT_TIERS[i];return BAT_TIERS[0];}
function deployedBat(){return (S.bats||[]).filter(function(b){return b.on;})[0]||null;}
function mkBat(o){var b={id:"",name:"New battalion",tier:"Bronze",end:5,endMax:5,ch:1,chMax:1,hit:0,dep:{hit:0,ac:0,save:"wis",sv:0},on:false,gambits:[],notes:""};
 for(var k in o)if(o.hasOwnProperty(k))b[k]=clone(o[k]);if(!b.dep)b.dep={hit:0,ac:0,save:"wis",sv:0};
 (b.gambits||[]).forEach(function(g,i){if(!g.id)g.id=b.id+"g"+i;});return b;}
function gambitLine(b,g,d){var al=Math.max(0,num(S.batAllies)),boost=num(S.batBoost);
 if(g.type==="support"){var dc=8+d.mod.cha+batTier(b)[1];return {kind:"bonus",txt:"Bonus action · DC "+dc+" save (8 + CHA "+sgn(d.mod.cha)+" + tier "+batTier(b)[1]+")"+(al?" · +"+al+" target"+(al>1?"s":"")+"/tile"+(al>1?"s":"")+" from adjacency":"")};}
 var hit=num(b.hit)+al*boost;return {kind:"action",txt:"Action · gambit attack d20 "+sgn(hit)+" vs AC"+(al?" (incl. "+al+" adjacent all"+(al>1?"ies":"y")+(boost?"":", accuracy boost unset")+") · +"+al+" target"+(al>1?"s":"")+"/tile"+(al>1?"s":""):"")};}
function autoStruck(){if(!S.batAuto)return;var dp=deployedBat();if(!dp||num(dp.end)<=0)return;dp.end=num(dp.end)-1;logline(dp.name+" −1 Endurance (commander struck)"+(dp.end<=0?" · Routed":""));}
function renderBats(d){var host=$("body-bats");if(!host)return;var h="",dep=deployedBat();
 h+='<section id="batctl"><h2>Command <span class="sub2">'+(dep?esc(dep.name)+' deployed'+(num(dep.end)<=0?' · ROUTED':''):'no battalion deployed')+'</span></h2><div class="card"><div class="row">'+
  '<span class="lbl" style="margin:0">Allies within 5 ft of you</span><button class="btn sm" data-a="batal" data-n="-1">−</button><span class="cur" style="font-size:18px;min-width:26px">'+num(S.batAllies)+'</span><button class="btn sm" data-a="batal" data-n="1">+</button>'+
  '<span class="lbl" style="margin:0 0 0 14px">Accuracy per ally</span><input class="num w44" type="number" data-b="batBoost" value="'+num(S.batBoost)+'"><span class="tbd">value not set in the patch</span>'+
  '<label class="sub" style="margin:0 0 0 14px"><input type="checkbox" data-b="batAuto"'+(S.batAuto?' checked':'')+'> HP tracker "hit" buttons also take 1 Endurance</label></div>'+
  (dep?'<p class="sub">Deploy bonus active: '+(num(dep.end)>0?[num(dep.dep.hit)?sgn(num(dep.dep.hit))+' to hit':'',num(dep.dep.ac)?sgn(num(dep.dep.ac))+' AC':'',num(dep.dep.sv)?sgn(num(dep.dep.sv))+' '+String(dep.dep.save).toUpperCase()+' saves':''].filter(Boolean).join(' · ')||'none set':'none, routed')+'</p>':'')+
  '<div class="row" style="margin-top:6px"><button class="btn sm" data-a="batstruck"'+(dep?'':' disabled')+'>Commander struck (−1 Endurance)</button><button class="btn sm" data-a="batnewcombat">New combat: replenish all charges</button><button class="btn sm" data-a="batrest">Rest a day: +1 Endurance each</button></div></div></section>';
 if(!S.bats.length)h+='<div class="empty" style="margin-top:14px">No battalions yet.</div>';
 S.bats.forEach(function(b,i){var t=batTier(b),routed=num(b.end)<=0,ep=num(b.endMax)?num(b.end)/num(b.endMax)*100:0;
  h+='<section id="bat-'+b.id+'"><h2>'+esc(b.name)+' <span class="sub2">'+t[0]+' · tier '+t[1]+'</span></h2><div class="card"'+(b.on?' style="border-color:var(--ac);box-shadow:inset 0 0 0 1px var(--ac)"':'')+'>'+
   '<div class="row"><button class="chip'+(b.on?' on':'')+'" data-a="batdeploy" data-n="'+i+'">'+(b.on?'deployed':'deploy')+'</button>'+(routed?'<span class="chip bad">Routed · no bonus, no gambits</span>':'<span class="chip ok">Ready</span>')+
   '<span class="lbl" style="margin:0 0 0 10px">Name</span><input type="text" data-b="bats.'+i+'.name" value="'+esc(b.name)+'" style="width:190px"><span class="lbl" style="margin:0">Tier</span><select class="sel" data-b="bats.'+i+'.tier">'+BAT_TIERS.map(function(x){return '<option'+(b.tier===x[0]?' selected':'')+'>'+x[0]+'</option>';}).join("")+'</select>'+
   '<span class="lbl" style="margin:0">Gambit hit</span><input class="num w44" type="number" data-b="bats.'+i+'.hit" value="'+num(b.hit)+'"></div>'+
   '<div class="grid2" style="margin-top:10px"><div class="res"><div class="rn">Endurance<small>drops 1 per hit on you, and by gambit cost</small></div><div class="row" style="margin-top:6px"><button class="btn sm" data-a="batend" data-n="'+i+'" data-v="-1">−</button><input class="num w44" type="number" data-b="bats.'+i+'.end" value="'+num(b.end)+'"><span class="sl">/</span><input class="num w44" type="number" data-b="bats.'+i+'.endMax" value="'+num(b.endMax)+'"><button class="btn sm" data-a="batend" data-n="'+i+'" data-v="1">+</button></div><div class="meter"><i style="width:'+clamp(ep,0,100)+'%;background:'+(routed?'#d8434f':'var(--gold)')+'"></i></div></div>'+
   '<div class="res"><div class="rn">Gambit charges<small>refill on Replenish</small></div><div class="pips">';
  for(var c=0;c<num(b.chMax);c++)h+='<button class="pip'+(c<num(b.ch)?' live':'')+'" data-a="batch" data-n="'+i+'" data-v="'+c+'"></button>';
  h+='<button class="btn sm" data-a="batchmax" data-n="'+i+'" data-v="-1">−</button><button class="btn sm" data-a="batchmax" data-n="'+i+'" data-v="1">+</button><button class="btn sm" data-a="batrep" data-n="'+i+'">replenish</button></div></div></div>';
  if(b.porter)h+='<p class="sub" style="margin-top:10px"><b style="color:var(--gold)">Porter:</b> no Deploy Bonus. While deployed you are the Convoy Holder for the party\'s shared Pack (Turn tab → The Pack &amp; Trading).</p>';else h+='<div class="row" style="margin-top:10px"><span class="lbl" style="margin:0">Deploy bonus</span><span class="sub" style="margin:0">hit</span><input class="num w44" type="number" data-b="bats.'+i+'.dep.hit" value="'+num(b.dep.hit)+'"><span class="sub" style="margin:0">AC</span><input class="num w44" type="number" data-b="bats.'+i+'.dep.ac" value="'+num(b.dep.ac)+'"><span class="sub" style="margin:0">save</span><select class="sel" data-b="bats.'+i+'.dep.save">'+STATS.map(function(s){return '<option value="'+s[0]+'"'+(b.dep.save===s[0]?' selected':'')+'>'+s[0].toUpperCase()+'</option>';}).join("")+'</select><input class="num w44" type="number" data-b="bats.'+i+'.dep.sv" value="'+num(b.dep.sv)+'"></div>';
  h+='<h4 class="cz" style="margin-top:12px;font-size:14px;color:var(--gold)">Gambits</h4>';
  (b.gambits||[]).forEach(function(g,j){var L=gambitLine(b,g,d);
   h+='<div class="ab-row"><div class="row"><b class="cz" style="color:#fff">'+esc(g.name)+'</b><span class="tag k-'+L.kind+'">'+(g.type==="support"?"Support":g.type==="magical"?"Magical":"Physical")+'</span><span class="tag gold">'+num(g.cost)+' Endurance</span>'+(g.range?'<span class="tag">'+esc(g.range)+'</span>':'')+(g.area?'<span class="tag">'+esc(g.area)+'</span>':'')+(g.dmg?'<span class="tag blood">'+esc(g.dmg)+'</span>':'')+
    '<span style="margin-left:auto" class="row"><button class="btn sm pri" data-a="gfire" data-n="'+i+'" data-v="'+j+'"'+(routed||num(b.ch)<1?' disabled':'')+'>fire</button>'+(g.dmg?'<button class="btn sm" data-a="gcalc" data-n="'+i+'" data-v="'+j+'">to calculator</button>':'')+'<button class="btn sm" data-a="gedit" data-id="'+g.id+'">'+(S.ui.gambit===g.id?'done':'edit')+'</button><button class="btn sm dgr" data-a="gdel" data-n="'+i+'" data-v="'+j+'">×</button></span></div>'+
    '<p class="sub">'+L.txt+(g.type!=="support"?' · hits apply Rattled · no reactions or counterattacks against it':'')+'</p>'+(g.desc&&S.ui.gambit!==g.id?'<p style="font-size:15px">'+esc(g.desc)+'</p>':'');
   if(S.ui.gambit===g.id)h+='<div class="form" style="margin-top:6px"><div class="fld"><span class="lbl">Name</span><input type="text" data-b="bats.'+i+'.gambits.'+j+'.name" value="'+esc(g.name)+'"></div><div class="fld"><span class="lbl">Type</span><select class="sel" data-b="bats.'+i+'.gambits.'+j+'.type">'+GAMBIT_TYPES.map(function(x){return '<option value="'+x[0]+'"'+(g.type===x[0]?' selected':'')+'>'+x[1]+'</option>';}).join("")+'</select></div><div class="fld"><span class="lbl">Endurance cost</span><input class="num" type="number" data-b="bats.'+i+'.gambits.'+j+'.cost" value="'+num(g.cost)+'"></div><div class="fld"><span class="lbl">Range</span><input type="text" data-b="bats.'+i+'.gambits.'+j+'.range" value="'+esc(g.range||"")+'"></div><div class="fld"><span class="lbl">Area</span><input type="text" data-b="bats.'+i+'.gambits.'+j+'.area" value="'+esc(g.area||"")+'"></div><div class="fld"><span class="lbl">Damage / healing</span><input type="text" data-b="bats.'+i+'.gambits.'+j+'.dmg" value="'+esc(g.dmg||"")+'" placeholder="e.g. 3d10"></div><div class="fld wide"><textarea style="min-height:50px" data-b="bats.'+i+'.gambits.'+j+'.desc">'+esc(g.desc||"")+'</textarea></div></div>';
   h+='</div>';});
  h+='<button class="btn sm" data-a="gadd" data-n="'+i+'" style="margin-top:7px">+ gambit</button>'+
   '<div class="row" style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><button class="btn sm" data-a="battrain" data-n="'+i+'">Gambit Training ('+t[2]+' gp)</button><button class="btn sm" data-a="batrepair" data-n="'+i+'"'+(num(b.end)>=num(b.endMax)?' disabled':'')+'>Repair 1 Endurance (gold)</button><span class="lbl" style="margin:0">repair gp / point</span><input class="num w44" type="number" data-b="batRepair" value="'+num(S.batRepair)+'"><span class="tbd">cost TBD</span><button class="btn sm dgr" data-a="batdel" data-n="'+i+'" style="margin-left:auto">remove battalion</button></div>'+
   '<textarea style="min-height:44px;margin-top:8px" data-b="bats.'+i+'.notes" placeholder="Notes: training results, who leads them, where they can deploy">'+esc(b.notes||"")+'</textarea></div></section>';});
 h+='<div class="row" style="margin-top:12px"><input type="text" id="batN" placeholder="battalion name" style="max-width:240px"><select class="sel" id="batT">'+BAT_TIERS.map(function(x){return '<option>'+x[0]+'</option>';}).join("")+'</select><button class="btn" data-a="batadd">Add battalion</button>'+(porterBat()?'':'<button class="btn" data-a="porteradd" title="A support battalion that manages the party\'s shared Pack">Add the Porter</button>')+'</div>';
 h+='<section id="gambitrules"><h2>Gambit rules</h2><ul style="font-size:15.5px">'+
  '<li><b>Types.</b> Physical (bludgeoning, slashing, piercing), Magical (usually spell-based), Support (healing, AC, saves).</li>'+
  '<li><b>Action economy.</b> Offensive gambits cost an Action. Support gambits cost a Bonus Action.</li>'+
  '<li><b>Accuracy.</b> Offensive: d20 + battalion Hit vs AC. Support: save vs DC 8 + commander\'s CHA + battalion tier, unless the gambit says otherwise.</li>'+
  '<li><b>Gambit Boost.</b> Each allied unit within 5 ft of the commander adds accuracy and one extra target or tile.</li>'+
  '<li><b>No counterplay.</b> A creature hit by a gambit can\'t react to it or counterattack. This overrides Innate Counter.</li>'+
  '<li><b>Rattled.</b> Every offensive gambit that hits applies Rattled.</li>'+
  '<li><b>Barriers.</b> Breaks the primary targeted barrier and cracks the others.</li>'+
  '<li><b>Endurance.</b> −1 each time the commander is struck by an attack, and −cost when a gambit fires. At 0 the battalion is Routed: no Deploy Bonus, no gambits, until repaired with gold or rested (1 Endurance a day).</li>'+
  '<li><b>Charges.</b> Baseline one use per combat, refilled on Replenish. Raised by Team Combat class and leadership RP. <span class="tbd">Replenish may change</span></li>'+
  '<li><b>Gambit Training.</b> 200 gp per tier (Bronze 200, Silver 400, Gold 600). Grows the stat block and gambit uses.</li></ul></section>';
 host.innerHTML=h;}
function fireGambit(i,j){var b=S.bats[i],g=b.gambits[j],d=compute();if(!b||!g)return false;
 if(b.porter&&/^Resupply$/i.test(g.name||"")){flash("Resupply: use the resupply button on a Pack slot (Party tab)");S.ui.pane="party";showPane("party");return false;}
 if(num(b.end)<=0){flash(b.name+" is Routed");return false;}if(num(b.ch)<1){flash("No gambit charges left");return false;}
 if(num(b.end)<num(g.cost)&&!window.confirm(g.name+" costs "+g.cost+" Endurance and "+b.name+" has "+b.end+". Fire anyway and rout them?"))return false;
 var eco=g.type==="support"?"bon":"act";if(S.eco[eco]&&S.eco[eco].left<1&&!window.confirm("No "+(eco==="act"?"Action":"Bonus Action")+" left this turn. Fire anyway?"))return false;
 if(S.eco[eco])S.eco[eco].left=Math.max(0,S.eco[eco].left-1);
 b.ch=num(b.ch)-1;b.end=Math.max(0,num(b.end)-num(g.cost));var L=gambitLine(b,g,d);
 logline(b.name+": "+g.name+" ("+L.txt+")"+(b.end<=0?" · battalion Routed":""));
 if(g.type!=="support"){var tg=window.prompt("Did it hit? Enter the target to mark Rattled, or leave blank if it missed.","");if(tg)S.effects.push({id:uid("e"),name:"Rattled",target:tg,rounds:0,note:"from "+g.name+" · duration per the status rules"});}
 return true;}
function batAct(a,el,d){var n=num(el.getAttribute("data-n")),v=num(el.getAttribute("data-v")),b=S.bats[n],t;
 switch(a){
 case "batadd":var nm=val("batN").trim();if(!nm)return false;S.bats.push(mkBat({id:uid("bt"),name:nm,tier:val("batT")}));return true;
 case "batdel":if(!window.confirm("Remove "+b.name+"?"))return false;S.bats.splice(n,1);return true;
 case "batdeploy":var was=b.on,prevP=porterBat()&&porterBat().on;S.bats.forEach(function(x){x.on=false;});b.on=!was;if(b.porter){if(!packDeployHook(b))return true;}else if(prevP)packDeployHook(porterBat());logline((b.on?"Deployed ":"Recalled ")+b.name);return true;
 case "batend":b.end=clamp(num(b.end)+v,0,num(b.endMax));return true;
 case "batch":b.ch=v<num(b.ch)?v:v+1;return true;
 case "batchmax":b.chMax=clamp(num(b.chMax)+v,0,12);b.ch=Math.min(num(b.ch)+(v>0?1:0),b.chMax);return true;
 case "batrep":b.ch=num(b.chMax);logline(b.name+" replenished");return true;
 case "batal":S.batAllies=Math.max(0,num(S.batAllies)+n);return true;
 case "batstruck":var dp=deployedBat();if(!dp)return false;dp.end=Math.max(0,num(dp.end)-1);logline(dp.name+" −1 Endurance"+(dp.end<=0?" · Routed":""));return true;
 case "batnewcombat":S.bats.forEach(function(x){x.ch=num(x.chMax);});logline("Battalion charges replenished");return true;
 case "batrest":S.bats.forEach(function(x){x.end=Math.min(num(x.endMax),num(x.end)+1);});logline("Battalions rested: +1 Endurance");return true;
 case "battrain":t=batTier(b);if(!window.confirm("Pay "+t[2]+" gp for Gambit Training with "+b.name+"?"))return false;var ok=spendCoins({gp:t[2]});wlog("−"+t[2]+" gp Gambit Training: "+b.name+(ok?"":" (went into debt)"));return true;
 case "batrepair":var cost=num(S.batRepair);if(!cost){flash("Set the repair cost per point first");return false;}var ok2=spendCoins({gp:cost});b.end=Math.min(num(b.endMax),num(b.end)+1);wlog("−"+cost+" gp repaired "+b.name+(ok2?"":" (went into debt)"));return true;
 case "gadd":b.gambits.push({id:uid("g"),name:"New gambit",type:"physical",cost:1,range:"",area:"",dmg:"",desc:""});S.ui.gambit=b.gambits[b.gambits.length-1].id;return true;
 case "gdel":if(!window.confirm("Remove "+b.gambits[v].name+"?"))return false;b.gambits.splice(v,1);return true;
 case "gedit":S.ui.gambit=S.ui.gambit===el.getAttribute("data-id")?"":el.getAttribute("data-id");return true;
 case "gfire":return fireGambit(n,v);
 case "gcalc":var g=b.gambits[v];S.dmg.expr=exprFrom(g.dmg)||g.dmg;S.dmg.label=b.name+": "+g.name;S.dmg.atk=g.type!=="support";S.ui.pane="turn";setTimeout(function(){var el2=$("damage");if(el2)el2.scrollIntoView({behavior:"smooth",block:"start"});},60);return true;
 }return null;}

/* ===================== RENDER ALL ===================== */
function renderAll(){var d0=compute();(C.resources||[]).forEach(function(r){if(r.fillNew&&!(S.resInit||{})[r.id]){S.resInit=S.resInit||{};var mx=resMax(r,d0);if(mx!=null){S.res[r.id]=mx;S.resInit[r.id]=1;}}});
 var d=compute();syncEco(d);
 if(S.hp.cur<0)S.hp.cur=d.hpMax;if((C.tl!==false)&&S.tl.cur<0)S.tl.cur=d.tlMax;if((C.tl!==false)&&S.tl.lastMax!=null&&d.tlMax>S.tl.lastMax&&num(S.tl.cur)>=S.tl.lastMax)S.tl.cur=d.tlMax;S.tl.lastMax=d.tlMax;d=compute();
 if(d.hpStatCut>0&&num(S.hp.cur)>d.hpCeil)S.hp.cur=d.hpCeil;
 var fk=focusKey();
 [["bar",renderBar],["turn",renderTurn],["char",renderChar],["kit",renderKit],["kitpanes",renderKitPanes],["school",renderSchool],["comps",renderComps],["spells",renderSpells],["bats",renderBats],["equip",renderEquip],["storage",renderStorage],["rules",renderRules],["party",renderParty],["notes",renderNotesPane],["tree",function(d){renderTree(d);}]].forEach(function(p){try{p[1](d);}catch(e){if(window.console)console.error("render "+p[0],e);}});
 try{packAutoSeal();}catch(e){}
 try{renderStatusModal(d);}catch(e){if(window.console)console.error("render status",e);}
 if(C.hooks&&C.hooks.render)try{C.hooks.render(api,d);}catch(e){if(window.console)console.error(e);}
 var ct=$("ct-kit");if(ct)ct.textContent=allKit().filter(function(k){return !k.sec.pane;}).length;ct=$("ct-storage");if(ct)ct.textContent=S.items.filter(function(x){return x.loc==="storage";}).length;
 try{uiAfterRender(d);}catch(e){if(window.console)console.error("ui after",e);}
 showPane(S.ui.pane);restoreFocus(fk);
 document.documentElement.style.setProperty("--ac",(C.tx&&S.tx.mode&&C.tx.modes?(C.tx.modes.filter(function(m){return m.id===S.tx.mode;})[0]||{}).color:null)||C.accent||"#c2abff");
 var ac=getComputedStyle(document.documentElement).getPropertyValue("--ac").trim();
 document.documentElement.style.setProperty("--ac-soft",ac+"22");document.documentElement.style.setProperty("--ac-line",ac+"66");histFlush();}
function focusKey(){var a=document.activeElement;if(!a||a===document.body)return null;
 var k=["data-b","data-it","data-res","data-resmax","data-sub","data-tlmax","data-hpmax","data-st","id"];for(var i=0;i<k.length;i++)if(a.getAttribute(k[i]))return {k:k[i],v:a.getAttribute(k[i]),f:a.getAttribute("data-f"),ab:a.getAttribute("data-ab")};return null;}
function restoreFocus(fk){if(!fk)return;var sel='['+fk.k+'="'+String(fk.v).replace(/"/g,'\\"')+'"]'+(fk.f?'[data-f="'+fk.f+'"]':'')+(fk.ab?'[data-ab="'+fk.ab+'"]':'');
 if(fk.k==="id")sel="#"+fk.v;try{var el=document.querySelector(sel);if(el&&el.focus)el.focus();}catch(e){}}
var rt=null;function renderSoon(){clearTimeout(rt);rt=setTimeout(renderAll,0);}
function commit(){save();renderAll();}

/* ===================== EVENTS ===================== */
function setPath(o,path,v){var p=path.split(".");for(var i=0;i<p.length-1;i++){if(o[p[i]]==null)o[p[i]]={};o=o[p[i]];}o[p[p.length-1]]=v;}
function readVal(el){if(el.type==="checkbox")return el.checked;if(el.type==="number"||el.tagName==="SELECT"&&/^\d+$/.test(el.value))return num(el.value);return el.value;}
document.addEventListener("input",function(e){var el=e.target;
 if(el.id==="stQ"){S.ui.stQ=el.value;var sl=$("stList");if(sl)sl.innerHTML=stListHtml();return;}
 if(el.hasAttribute("data-st")){stInput(el);return;}
 if(el.hasAttribute("data-link")){linkInput(el);return;}
 if(el.hasAttribute("data-hpmax")){var dh=compute();S.hpAdj=Math.round(num(el.value)-(dh.hpPre-num(S.hpAdj)));save();return;}
 if(el.hasAttribute("data-b")){var path=el.getAttribute("data-b"),v=readVal(el);
  if(path==="ui.kitQ"||path==="ui.storeQ"){setPath(S,path,v);save();renderSoon();return;}
  if(path.indexOf("dmg.")===0){if(path==="dmg.expr"&&S.dmg.fromSrc){S.dmg.label="";S.dmg.fromSrc=false;}if(path==="dmg.label")S.dmg.fromSrc=false;setPath(S,path,v);save();var pv=$("dmgPrev");if(pv)pv.innerHTML=dmgPreview(compute());return;}setPath(S,path,v);save();return;}
 if(el.hasAttribute("data-it")){var it=itemById(el.getAttribute("data-it"));if(!it)return;var f=el.getAttribute("data-f");if(!f)return;var v2=readVal(el);
  if(el.hasAttribute("data-ab")){var ab=(it.abilities||[]).filter(function(a){return a.id===el.getAttribute("data-ab");})[0];if(ab)ab[f]=v2;}else setPath(it,f,v2);save();return;}
 if(el.hasAttribute("data-res")){resSet(el.getAttribute("data-res"),num(el.value));save();return;}
 if(el.hasAttribute("data-resmax")){S.resMax[el.getAttribute("data-resmax")]=Math.max(0,num(el.value));save();return;}
 if(el.hasAttribute("data-tlmax")){var dd=compute();S.tl.adj=num(S.tl.adj)+Math.round(Math.max(1,num(el.value))-dd.tlMax);save();return;}
 if(el.hasAttribute("data-sub")){var sb=S.subs.filter(function(x){return x.id===el.getAttribute("data-sub");})[0];if(sb){sb[el.getAttribute("data-f")]=el.type==="checkbox"?el.checked:el.value;save();}return;}});
document.addEventListener("change",function(e){var el=e.target;
 if(el.getAttribute("data-a2")==="armorbase"){var it=itemById(el.getAttribute("data-it"));if(it&&el.value){it.armor.base=ARMOR_BASE[it.armor.kind][el.value][clamp(num(it.armor.tier,1),1,5)-1];if(!it.name||/^Unnamed/.test(it.name))it.name=el.value;}commit();return;}
 if(el.getAttribute("data-a2")==="udDie"){S.udDie=num(el.value,8);commit();return;}
 if(el.getAttribute("data-a2")==="eaedit"){var ix=num(el.getAttribute("data-n"));S.classes[ix].ea=String(el.value||"").split(/[ ,]+/).map(Number).filter(function(x){return x>0;});commit();return;}
 if(el.hasAttribute("data-b")&&el.getAttribute("data-b")==="tl.cur"){afterTL();}
 if(el.getAttribute("data-b")==="mor.cur"){S.mor.cur=clamp(Math.round(num(S.mor.cur)),0,200);logline("Morale set to "+S.mor.cur);}
 if(el.getAttribute("data-b")==="dmg.n"){S.dmg.n=Math.max(1,Math.round(num(S.dmg.n,1)));}
 if(el.getAttribute("data-a2")==="dmgsrc"){var src=dmgSources()[num(el.value,-1)];if(src){S.dmg.expr=src.e;S.dmg.label=src.n;S.dmg.fromSrc=true;}save();renderAll();return;}
 if(el.hasAttribute("data-b")&&el.getAttribute("data-b")==="hp.cur"){var d=compute();S.hp.cur=clamp(num(S.hp.cur),0,d.hpCeil);}
 if(el.hasAttribute("data-b")||el.hasAttribute("data-it")||el.hasAttribute("data-res")||el.hasAttribute("data-resmax")||el.hasAttribute("data-sub")||el.hasAttribute("data-tlmax")||el.hasAttribute("data-hpmax")||el.hasAttribute("data-staddf")||el.hasAttribute("data-link")){if(el.hasAttribute("data-staddf")){stAddField(el);return;}if(el.hasAttribute("data-link")){linkInput(el);renderAll();return;}if(el.hasAttribute("data-hpmax"))logline("Max HP now "+compute().hpMax);if(el.hasAttribute("data-tlmax")||/^tl\./.test(el.getAttribute("data-b")||"")){afterTL();logline("Max TL now "+compute().tlMax);}save();renderSoon();}});
document.addEventListener("keydown",function(e){
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();palOpen();return;}
 if(e.key==="Escape"){palClose();if(S.ui.stPick||S.ui.stOpen){S.ui.stPick=false;S.ui.stOpen="";renderAll();}return;}
 if(e.key==="Enter"&&e.target.id==="dmgIn"){e.preventDefault();act("dmg",e.target);}
 if(e.key==="Enter"&&e.target.getAttribute&&e.target.getAttribute("data-a")){e.preventDefault();act(e.target.getAttribute("data-a"),e.target);}});
document.addEventListener("click",function(e){var el=e.target.closest?e.target.closest("[data-a]"):null;if(!el||el.disabled)return;act(el.getAttribute("data-a"),el);});
function val(id){var x=$(id);return x?x.value:"";}
function act(a,el){var id=el.getAttribute("data-id"),n=num(el.getAttribute("data-n")),d=compute(),it,r;
 switch(a){
 case "undo":histGo(-1);return;
 case "redo":histGo(1);return;
 case "menu":MENU=!MENU;renderBar(d);return;
 case "nav":document.body.classList.toggle("nav-on");return;
 case "vx":S.ui.vx=S.ui.vx===id?"":id;break;
 case "pane":document.body.classList.remove("nav-on");showPane(id);S.ui.pane=id;save();window.scrollTo(0,0);return;
 case "pal":MENU=false;palOpen();return;
 case "fold":S.ui.fold=!S.ui.fold;break;
 case "hp":if(n<0){takeDamage(-n,false);autoStruck();}else heal(n);break;
 case "hpfull":S.hp.cur=d.hpCeil;break;
 case "hpadjreset":S.hpAdj=hpAdjDef();var dr=compute();S.hp.cur=Math.min(num(S.hp.cur),dr.hpCeil);logline("HP adjustment reset · max HP "+dr.hpMax);break;
 case "blkon":if(!uiBlk().on){if(!S.eco.rx||S.eco.rx.left<1){flash("No Dynamic Reactions left: can't Block");return;}S.eco.rx.left--;uiBlk().on=true;uiBlk().hits=0;logline("Block (Dynamic Reaction, "+S.eco.rx.left+" left)"+(S.eco.rx.left===0?" · Vulnerable":""));}else{var bh=num(uiBlk().hits);uiBlk().on=false;uiBlk().hits=0;if(!bh&&S.eco.rx){S.eco.rx.left=Math.min(S.eco.rx.max,S.eco.rx.left+1);logline("Block taken back (Dynamic Reaction returned)");}else logline("Block lowered after "+bh+" hit"+(bh===1?"":"s"));}break;
  case "blkcrit":uiBlk().crit=!uiBlk().crit;break;
  case "blkrung":uiBlk().r=clamp(n,0,4);break;
  case "blkreset":uiBlk().r=0;uiBlk().crit=false;break;
  case "dmg":case "dmgadr":var v=num(val("dmgIn"));if(v>0){uiIncoming(v,a==="dmgadr");autoStruck();}break;
 case "healin":v=num(val("dmgIn"));if(v>0)heal(v);break;
 case "tl":S.tl.cur=num(S.tl.cur)+n;afterTL();break;
 case "tlfull":S.tl.cur=d.tlMax;break;
 case "tlpct":var tp=num(($("tlPctIn")||{}).value)||10;S.ui.tlPct=tp;var tq=Math.round(d.tlMax*tp/100)*n;S.tl.cur=Math.max(0,num(S.tl.cur)+tq);logline("TL "+sgn(tq)+" ("+sgn(n*tp)+"% of max)");afterTL();break;
 case "mor":moraleChange(n,el.getAttribute("data-o")==="1");break;
 case "res":resSet(id,num(S.res[id])+n);break;
 case "endturn":if(!endTurn())return;break;
 case "startturn":if(!startTurn())return;break;
 case "endround":endRound();break;
 case "short":shortRest();break;
 case "long":if(!window.confirm("Long rest: health, TL, resources, hit dice, morale and lockouts restore, the transformation ends and effects clear. Go ahead?"))return;longRest();break;
 case "eco":r=S.eco[id];r.left=n<r.left?n:n+1;break;
 case "ecomax":if(id==="atk"){S.atkBonus=num(S.atkBonus)+n;if(n>0)S.eco.atk.left++;break;}if(id==="rx"){S.drBonus=num(S.drBonus)+n;if(n>0)S.eco.rx.left++;break;}
  r=S.eco[id];r.max=clamp(r.max+n,0,20);r.left=Math.min(r.left+(n>0?1:0),r.max);break;
 case "tmpr":tmprRoll(id);break;
 case "tmprf":tmprFeint();break;
 case "drx":if(id==="Block"&&uiBlk().on){flash("Block is already up for the next hit");return;}if(!S.eco.rx||S.eco.rx.left<1){flash("No Dynamic Reactions left: Vulnerable");return;}if(id==="Block"){uiBlk().on=true;uiBlk().hits=0;}if(id==="Parry"&&d.monkL<2){flash("Parry needs monk 2");return;}S.eco.rx.left--;logline(id+" (Dynamic Reaction, "+S.eco.rx.left+" left)"+(S.eco.rx.left===0?" · Vulnerable":""));break;
 case "deflect":if(num(S.res.tempo)<1){flash("No Tempo left");return;}S.res.tempo=num(S.res.tempo)-1;logline("Deflect (1 Tempo)");break;
 case "feint":if(num(S.res.tempo)<1){flash("No Tempo left");return;}if(id==="react"){if(!S.eco.rx||S.eco.rx.left<1){flash("Reactive Feints also need a Dynamic Reaction");return;}S.eco.rx.left--;}S.res.tempo=num(S.res.tempo)-1;logline((id==="react"?"Reactive":"Offensive")+" Feint (1 Tempo"+(id==="react"?" + 1 Dynamic Reaction":"")+")");break;
 case "flurry":var kc=d.monkL>=20?0:1;if(S.eco.bon&&S.eco.bon.left<1){flash("No bonus action left");return;}if(num(S.res.ki)<kc){flash("Not enough Ki");return;}
  if(S.eco.bon)S.eco.bon.left--;S.res.ki=num(S.res.ki)-kc;var fn=d.monkL>=10?3:2;if(S.eco.fl){S.eco.fl.max=Math.max(S.eco.fl.max,fn);S.eco.fl.left=fn;}else{S.monk.flMax=fn;S.monk.fl=fn;}logline("Flurry of Blows: "+fn+" strikes ("+kc+" Ki)");break;
 case "flstrike":if(S.eco.fl){if(S.eco.fl.left>0)S.eco.fl.left--;}else if(S.monk.fl>0)S.monk.fl--;break;
 case "monkbon":var kc2=(d.monkL>=20||el.getAttribute("data-free")==="1")?0:1;if(S.eco.bon&&S.eco.bon.left<1){flash("No bonus action left");return;}if(num(S.res.ki)<kc2){flash("Not enough Ki");return;}if(S.eco.bon)S.eco.bon.left--;S.res.ki=num(S.res.ki)-kc2;logline(id+(kc2?" (1 Ki)":""));break;
 case "eaedit":var lst=String(el.value||"").split(/[ ,]+/).map(Number).filter(function(x){return x>0;});S.classes[n].ea=lst;break;
 case "txon":txStart();break;
 case "txoff":txEnd();break;
 case "txpay":var u=upkeep(d);if(S.tx.burning){S.hp.burn=num(S.hp.burn)+u.cost;}else{S.tl.cur=Math.max(0,num(S.tl.cur)-u.cost);}logline("Paid upkeep "+u.cost);afterTL();break;
 case "txtog":S.tx.tog[id]=!S.tx.tog[id];logline((S.tx.tog[id]?"On: ":"Off: ")+id);break;
 case "chan":channel(id);break;
 case "revert":txRevert();break;
 case "burn":txBurn();break;
 case "fxpreset":var p=C.effectPresets[n];if(p.cap&&S.effects.filter(function(e){return e.name===p.name;}).length>=p.cap){flash("Cap reached: "+p.cap);return;}
  var tg=window.prompt(p.name+": on whom?","target");if(tg===null)return;S.effects.push({id:uid("e"),name:p.name,target:tg,rounds:p.rounds||0,note:p.note||""});break;
 case "fxadd":if(!val("fxName").trim())return;S.effects.push({id:uid("e"),name:val("fxName").trim(),target:val("fxTarget"),rounds:num(val("fxRounds")),note:val("fxNote")});break;
 case "fxr":S.effects.forEach(function(e){if(e.id===id)e.rounds=Math.max(0,num(e.rounds)+n);});break;
 case "fxdel":S.effects=S.effects.filter(function(e){return e.id!==id;});break;
 case "lvl":S.level=Math.max(1,num(S.level)+n);logline("Character level "+S.level);break;
 case "cladd":S.classes.push({name:"New class",level:1,die:8,ea:[]});break;
 case "cldel":if(S.classes.length>1)S.classes.splice(n,1);break;
 case "hd":if(S.hd.cur<1){flash("No hit dice left");return;}S.hd.cur--;break;
 case "death":S.death[id]=S.death[id]>n?n:n+1;break;
 case "tough":S.hp.temp=Math.max(num(S.hp.temp),d.def.tough);logline("Overflow Toughness: "+d.def.tough+" temp HP");break;
 case "combatstart":S.round=1;S.ph={r:1,st:false,en:false};S.ui.turnRem=[];S.infUsed=0;(S.star||[]).forEach(function(x){x.used=false;});syncEco(d);for(var ek in S.eco)S.eco[ek].left=S.eco[ek].max;if(S.eco.fl&&d.monkL>0)S.eco.fl.left=0;if(S.monk){S.monk.fl=0;S.monk.flMax=0;}(S.bats||[]).forEach(function(b){b.ch=num(b.chMax);});
  S.mor.start=S.mor.cur;S.mor.lost=0;S.combat={on:true,tough:d.def.tough};(S.links||[]).forEach(function(l){l.pip=false;});linkRefresh("combat start");
  if(d.def.tough){S.hp.temp=Math.max(num(S.hp.temp),d.def.tough);}logline("Combat started"+(d.def.tough?": Overflow Toughness "+d.def.tough+" temp HP":""));break;
 case "udDie":S.udDie=n;break;
 case "apropadd":it=itemById(id);v=val("apSel-"+id);if(!v)return;var kk=it.armor.kind;
  if(it.props.some(function(p){return p.toLowerCase()===v.toLowerCase();})){flash("A property can't be taken twice");return;}
  if(it.props.length>=ARMOR_PICKS[kk]){flash(kk.charAt(0).toUpperCase()+kk.slice(1)+" armor takes "+ARMOR_PICKS[kk]+" properties");return;}
  it.props.push(v);logline(it.name+": "+v);break;
 case "apropdel":it=itemById(id);it.props.splice(n,1);break;
 case "alegset":it=itemById(id);v=val("alSel-"+id);if(v==="__custom"){var cn=window.prompt("Legendary property name","");if(!cn)return;var ct=window.prompt("What it does","")||"";it.legendary=cn;it.legendaryText=ct;}else{it.legendary=v;it.legendaryText="";}break;
 case "tagadd":v=val("tagIn").trim();if(v&&S.tags.indexOf(v)<0)S.tags.push(v);break;
 case "tagdel":S.tags.splice(n,1);break;
 case "savetog":S.saves[id]=!S.saves[id];break;
 case "skill":S.skills[id]=((S.skills[id]||0)+1)%3;break;
 case "pin":S.kitPin[id]=!S.kitPin[id];if(!S.kitPin[id])delete S.kitPin[id];break;
 case "kitown":S.kitOwn[id]=!S.kitOwn[id];if(C.hooks&&C.hooks.own)C.hooks.own(id,S.kitOwn[id],api);break;
 case "pay":pay(id);break;
 case "kitadd":if(!val("kcN").trim())return;S.kitCustom.push({id:uid("k"),n:val("kcN").trim(),k:val("kcK"),cost:val("kcC"),dmg:val("kcD"),text:esc(val("kcT"))});break;
 case "kitdel":S.kitCustom=S.kitCustom.filter(function(x){return x.id!==id;});break;
 case "slot":S.ui.slot=S.ui.slot===id?"":id;break;
 case "closeitem":S.ui.slot="";S.ui.item="";break;
 case "equip":equip(id,el.getAttribute("data-slot"));S.ui.item="";break;
 case "unequip":it=itemById(id);if(it){toStorage(it);logline("Unequipped "+it.name);}S.ui.slot="";break;
 case "useitem":it=itemById(id);if(!it)return;it.qty=num(it.qty,1)-1;logline("Used "+it.name+" (bonus action)");if(it.qty<=0)S.items.splice(S.items.indexOf(it),1);
  if(S.eco.bon&&S.eco.bon.left>0)S.eco.bon.left--;break;
 case "unslot":it=itemById(id);if(it)toStorage(it);break;
 case "unslotover":S.items.slice().forEach(function(y){var m=/^is(\d+)$/.exec(y.loc);if(m&&num(m[1])>=d.itemSlots)toStorage(y);});break;
 case "toslot":toItemSlot(id);break;
 case "wexp":r=S.prof[n];r.wexp=num(r.wexp)+num(el.getAttribute("data-v"))*wexpMult(r);logline(r.type+" WEXP → "+r.wexp);break;
 case "wexpgym":v=window.prompt("WEXP from the gym (duel 2–6, tournament 2–5):","2");if(v===null)return;r=S.prof[n];r.wexp=num(r.wexp)+num(v)*wexpMult(r);break;
 case "wtag":var wi=itemById(id),bd=el.getAttribute("data-n");if(!wi||BANDS.indexOf(bd)<0)return;var wt=bandTags(wi.weaponType),wx=wt.indexOf(bd);if(wx>-1)wt.splice(wx,1);else wt.push(bd);wi.weaponType=bandTags(wt.join(" / ")).join(" / ");break;
 case "profadd":v=val("profNew").trim();if(v)S.prof.push({type:v,start:"F",wexp:0,unprof:false});break;
 case "profdel":if(window.confirm("Remove "+S.prof[n].type+" and its WEXP?"))S.prof.splice(n,1);break;
 case "unarmed":S.unarmed.cur=clamp(S.unarmed.cur+n,0,num(S.unarmed.max));break;
 case "infeq":var f=S.inf.filter(function(x){return x.id===id;})[0];if(!f)return;if(!f.eq&&S.inf.filter(function(x){return x.eq;}).length>=d.infCap){flash("Only "+d.infCap+" infusions can be equipped");return;}f.eq=!f.eq;break;
 case "infuse":declareInf(id);break;
 case "infdel":if(!TRDM){flash("Only the DM can change infusions");return;}S.inf=S.inf.filter(function(x){return x.id!==id;});break;
 case "inflearn":if(!TRDM){flash("Only the DM can change infusions");return;}var lp=String(id||"").split("|").map(Number),lr=infPoolRow(lp[0],lp[1],lp[2]);if(!lr)return;if(S.inf.some(function(x){return x.name===lr.name&&x.weapon===lr.weapon;})){flash("Already learned");return;}S.inf.push({id:uid("f"),name:lr.name,weapon:lr.weapon,dur:lr.dur,text:lr.text,rank:lr.rank,eq:S.inf.filter(function(x){return x.eq;}).length<d.infCap});S.ui.infRoll=null;logline("Learned "+lr.name+" ("+lr.weapon+", rank "+lr.rank+")");break;
 case "infroll":if(!TRDM){flash("Only the DM can change infusions");return;}var rw=Math.max(0,Math.min(INF_POOLS.length-1,num(S.ui.infW))),rr=S.ui.infR==null||S.ui.infR===""?infRankFor(rw):num(S.ui.infR),d1=Math.ceil(Math.random()*4),d2=Math.ceil(Math.random()*4),rolls=[d1,d2];while(d2===d1){d2=Math.ceil(Math.random()*4);rolls.push(d2);}S.ui.infW=rw;S.ui.infR=rr;S.ui.infRoll={w:rw,r:rr,a:[d1-1,d2-1]};var rp=INF_POOLS[rw][2][rr];logline("Infusion roll, "+INF_POOLS[rw][0]+" rank "+"DCBA".charAt(rr)+": 2d4 → "+d1+" and "+rolls.slice(1).join(", rerolled ")+" · "+rp[d1-1][0]+" or "+rp[d2-1][0]);flash("Rolled "+rp[d1-1][0]+" and "+rp[d2-1][0]+". Keep one.");break;
 case "traiteq":var tq=traitInfo(id);if(!tq)return;var tL=traitsEq(),ti=tL.indexOf(id);if(ti>=0){tL.splice(ti,1);logline("Unequipped trait "+tq.n);}else{if(traitCount(tq.own)>=TRAIT_CAP){flash("Only "+TRAIT_CAP+" traits can be equipped");return;}var tg=(d.traits&&d.traits.grades||{})[tq.cls];if(!gradeMeets(tg,tq.g)){flash(tq.n+" needs grade "+tq.g+" in "+traitBase(tq.cls));return;}tL.push(id);logline("Equipped trait "+tq.n+" ("+traitBase(tq.cls)+" "+tq.g+")");}break;
 case "starroll":if(!TRDM){flash("Only the DM can change infusions");return;}if(S.star.length>=(d.starCap||1)){flash("Star Infusion slot is full");return;}var sr=Math.ceil(Math.random()*STAR_POOL.length),sp=STAR_POOL[sr-1];S.star.push({id:uid("st"),name:sp[0],text:sp[1],used:false});logline("Star Infusion d8 → "+sr+": "+sp[0]);flash("Star Infusion: "+sp[0]);break;
 case "starpick":if(!TRDM){flash("Only the DM can change infusions");return;}v=val("starSel");if(v===""||S.star.length>=(d.starCap||1))return;var sp2=STAR_POOL[num(v)];S.star.push({id:uid("st"),name:sp2[0],text:sp2[1],used:false});logline("Star Infusion: "+sp2[0]);break;
 case "starcustom":if(!TRDM){flash("Only the DM can change infusions");return;}if(!val("starN").trim()||S.star.length>=(d.starCap||1))return;S.star.push({id:uid("st"),name:val("starN").trim(),text:val("starT"),used:false});logline("Star Infusion: "+val("starN").trim());break;
 case "staruse":var su=S.star.filter(function(x){return x.id===id;})[0];if(!su)return;if(su.used){flash("Already used this encounter");return;}su.used=true;logline("Star Infusion: "+su.name);flash("★ "+su.name);break;
 case "starready":if(!TRDM){flash("Only the DM can change infusions");return;}var sx=S.star.filter(function(x){return x.id===id;})[0];if(sx)sx.used=false;break;
 case "stardel":if(!TRDM){flash("Only the DM can change infusions");return;}S.star=S.star.filter(function(x){return x.id!==id;});break;
 case "infcustom":if(!TRDM){flash("Only the DM can change infusions");return;}if(!val("infN").trim())return;S.inf.push({id:uid("f"),name:val("infN").trim(),weapon:val("infW"),dur:num(val("infD"),1),text:val("infT"),eq:false});break;
 case "dur":it=itemById(id);it.dur=clamp(num(it.dur)+n,0,durMax(it));break;
 case "refine":it=itemById(id);logline("Refined "+it.name+" ("+(durMax(it)-num(it.dur))*50+" gp)");it.dur=durMax(it);break;
 case "propadd":it=itemById(id);v=(val("propTxt-"+id).trim()||val("propSel-"+id));if(!v)return;
  if(it.props.some(function(p){return p.toLowerCase()===v.toLowerCase();})){flash("A weapon can't hold the same property twice");return;}
  if(it.props.length>=3&&it.cat==="weapon"){flash("Weapons hold at most 3 properties");return;}
  if(!window.confirm("Imbue "+v+" on "+it.name+"? Properties are permanent."))return;it.props.push(v);break;
 case "propdel":it=itemById(id);if(window.confirm("Properties are permanent in play. Remove this one anyway (data correction)?"))it.props.splice(n,1);break;
 case "abadd":it=itemById(id);it.abilities.push({id:uid("a"),name:"New ability",kind:"action",cost:"",text:""});break;
 case "abdel":it=itemById(id);it.abilities=it.abilities.filter(function(a){return a.id!==el.getAttribute("data-n");});break;
 case "itemadd":if(!val("niN").trim())return;it=mkItem({id:uid("i"),name:val("niN").trim(),cat:val("niC"),qty:Math.max(1,num(val("niQ"),1)),rarity:val("niR"),desc:val("niD")});
  it.dur=rarityDur(it.rarity);S.items.push(it);toStorage(it);if(S.items.indexOf(it)<0)return commit();it.loc="storage";break;
 case "storecat":S.ui.storeCat=id;break;
 case "qty":it=itemById(id);it.qty=Math.max(0,num(it.qty,1)+n);if(it.qty===0&&window.confirm("Quantity is 0. Remove "+it.name+"?"))S.items.splice(S.items.indexOf(it),1);else if(it.qty===0)it.qty=1;break;
 case "edititem":S.ui.item=S.ui.item===id?"":id;break;
 case "itemdel":it=itemById(id);if(it&&window.confirm("Delete "+it.name+"?"))S.items.splice(S.items.indexOf(it),1);break;
 case "tladjclear":S.tl.adj=0;afterTL();break;
 case "sitclear":S.sit={ac:0,speed:0,adr:0};break;
 case "resfull":r=(C.resources||[]).filter(function(x){return x.id===id;})[0];if(r){var mf=resMax(r,d);if(mf!=null)S.res[id]=mf;}break;
 case "dmgtog":S.dmg[id]=!S.dmg[id];if(id==="half"&&S.dmg.half)S.dmg.atk=false;break;
 case "dmgrider":S.dmg.riders[id]=!S.dmg.riders[id];if(!S.dmg.riders[id])delete S.dmg.riders[id];break;
 case "rideradd":v=val("riderE").trim();if(!v)return;if(!parseExpr(v,d).ok){flash("Couldn't read that rider");return;}S.dmg.custRiders.push({n:v,e:v});S.dmg.riders[v]=true;break;
 case "dmgadd":if(!dmgAdd())return;break;
 case "dmgdel":S.dmg.lines=S.dmg.lines.filter(function(l){return l.id!==id;});break;
 case "dmgundo":S.dmg.lines.pop();break;
 case "dmgclear":if(S.dmg.lines.length){var tt=0;S.dmg.lines.forEach(function(l){tt+=l.total;});logline("Dealt "+tt+" over "+S.dmg.lines.length+" strike"+(S.dmg.lines.length>1?"s":""));}S.dmg.lines=[];break;
 case "dmgcopy":var txt=dmgSummary();try{navigator.clipboard.writeText(txt).then(function(){toast("Copied");},function(){window.prompt("Copy:",txt);});}catch(err){window.prompt("Copy:",txt);}return;
 case "wspend":case "wgain":var oc=parseCoins(val("wOne"));if(!oc){flash("Try an amount like 150 gp or 2 pp 5 gp");return;}var why=val("wWhy").trim();
  if(a==="wgain"){gainCoins(oc);wlog("+"+fmtCoins(coinsCp(oc))+(why?" "+why:" received"));}else{var okc=spendCoins(oc);wlog("−"+fmtCoins(coinsCp(oc))+(why?" "+why:" spent")+(okc?"":" (went into debt)"));}break;
 case "subadd":if(!val("subN").trim()||!parseCoins(val("subA"))){flash("Needs a name and an amount like 30 pp");return;}S.subs.push({id:uid("sub"),name:val("subN").trim(),amt:val("subA").trim(),type:val("subT"),on:true});break;
 case "subdel":S.subs=S.subs.filter(function(x){return x.id!==id;});break;
 case "subone":var so=S.subs.filter(function(x){return x.id===id;})[0];if(!so||!applySub(so))return;break;
 case "subrun":var act1=S.subs.filter(function(x){return x.on;});if(!act1.length){flash("Nothing ticked");return;}
  var after=coinsCp(S.wealth)+subNet();if(after<0&&!window.confirm("This leaves you "+fmtCoins(after)+" in debt. Process anyway?"))return;
  S.subs.filter(function(x){return x.on&&x.type==="income";}).concat(act1.filter(function(x){return x.type!=="income";})).forEach(applySub);wlog("— "+(S.cycle||"Week")+" processed: net "+(subNet()>0?"+":"")+fmtCoins(subNet()));break;
 case "export":MENU=false;renderBar(d);var blob=new Blob([JSON.stringify(S,null,2)],{type:"application/json"});var ae=document.createElement("a");ae.href=URL.createObjectURL(blob);ae.download=(C.id||"sheet")+"-v3.json";ae.click();return;
 case "import":MENU=false;renderBar(d);var fi=document.createElement("input");fi.type="file";fi.accept="application/json";fi.addEventListener("change",function(){var file=fi.files[0];if(!file)return;var rd=new FileReader();
  rd.onload=function(){try{var dd=JSON.parse(rd.result);histBegin("Import a backup file");if(dd.schema!==3&&C.migrate){S=defaults();C.migrate(dd,S,api);}else{S=defaults();deep(S,dd);}sanitize();commit();}catch(err){window.alert("That file did not parse.");}};rd.readAsText(file);});fi.click();return;
 case "wipe":if(!window.confirm("Reset every tracker and item on this sheet to its defaults? You can press Undo right after."))return;var kr=S.rels,ku=S.ui,kc=S.cmdDone;S=defaults();S.rels=kr;S.ui=ku;S.cmdDone=kc;sanitize();break;
 default:var tra=trAct(a,el,d);if(tra===true)break;if(tra===false)return;var ur=uiAct(a,el,d);if(ur===true)break;if(ur===false)return;var hr=hitAct(a,el,d);if(hr===true)break;if(hr===false)return;var pr=packAct(a,el,d);if(pr===true)break;if(pr===false)return;var lr=linkAct(a,el,d);if(lr===true)break;if(lr===false)return;var sr=statusAct(a,el,d);if(sr===true)break;if(sr===false)return;var br=batAct(a,el,d);if(br===true)break;if(br===false)return;var xr=extAct(a,el,d);if(xr===true)break;if(xr===false)return;if(C.hooks&&C.hooks.act&&C.hooks.act(a,el,api)!==false)break;return;}
 MENU=false;commit();}

/* ===================== PALETTE ===================== */
var IDX=[],palSel=0,palHits=[];
function palOpen(){buildIndex();$("palBack").classList.add("on");$("pal").classList.add("on");$("palIn").value="";palSearch("");$("palIn").focus();}
function palClose(){$("palBack").classList.remove("on");$("pal").classList.remove("on");}
function wirePal(){$("palBack").addEventListener("click",palClose);$("palIn").addEventListener("input",function(){palSearch(this.value);});
 $("palIn").addEventListener("keydown",function(e){if(e.key==="ArrowDown"){e.preventDefault();palSel=Math.min(palHits.length-1,palSel+1);drawPal();}
  else if(e.key==="ArrowUp"){e.preventDefault();palSel=Math.max(0,palSel-1);drawPal();}else if(e.key==="Enter"&&palHits[palSel]){e.preventDefault();jump(palHits[palSel]);}});}

/* ===================== CLOUD SYNC ===================== */
function initSync(){var CFG=window.FIREBASE_CONFIG||{},pill=$("syncPill");
 function setPill(t,c){pill.textContent=t;pill.style.color=c;document.body.classList.toggle("offsync",t.charAt(0)!=="●");}
 var rail=document.querySelector(".rail");if(rail)rail.appendChild(pill);
 var ok=CFG&&CFG.apiKey&&String(CFG.apiKey).indexOf("PASTE")!==0&&window.firebase;
 if(!ok){setPill("○ local only","#bbb");return;}
 var docRef,applying=false,pushT=null,db=null,backedUp=false;
 try{if(!firebase.apps.length)firebase.initializeApp(CFG);db=firebase.firestore();db.enablePersistence({synchronizeTabs:true}).catch(function(){});
  docRef=db.collection("campaigns").doc(window.CAMPAIGN_ID||"astrology-club").collection("characters").doc(C.id);}catch(e){setPill("○ sync error","#e8953a");return;}
 function push(){docRef.set(JSON.parse(JSON.stringify(S))).then(function(){setPill("● synced","#7c7");}).catch(function(){setPill("○ offline","#c96");});}
 remoteSave=function(){if(applying)return;clearTimeout(pushT);pushT=setTimeout(push,400);};
 packRef=db.collection("campaigns").doc(window.CAMPAIGN_ID||"astrology-club").collection("shared").doc("pack");packOnline=true;packMe=C.id;
 packRef.onSnapshot(function(snap){if(snap.metadata.hasPendingWrites)return;PK=snap.exists?snap.data():packBlank();
  if(!packDM()&&C.id&&(!PK.roster||!PK.roster[C.id]||PK.roster[C.id].name!==(C.name||C.id)))packWrite(function(q){q.roster[C.id]={name:C.name||C.id,at:Date.now()};});
  try{packIngest();}catch(e){}renderAll();},function(){packOnline=false;});
 catRef=db.collection("campaigns").doc(window.CAMPAIGN_ID||"astrology-club").collection("shared").doc("statuses");
 db.collection("campaigns").doc(window.CAMPAIGN_ID||"astrology-club").collection("shared").doc("trees").onSnapshot(function(snap){TRP=snap.exists?snap.data():null;renderAll();},function(){});
 catRef.onSnapshot(function(snap){var dd=snap.exists?snap.data()||{}:{};CATDB=(Array.isArray(dd.list)?dd.list:[]).map(function(z){return Object.assign({sp:true,cat:"meta",t:1,m:{},fx:[],cap:0,perm:{stk:true,rm:true}},z);});CATG=dd.grant||{};renderAll();},function(){});
 var cmdOn=false;function startCmd(){if(cmdOn)return;cmdOn=true;docRef.collection("dm").doc("cmd").onSnapshot(function(snap){if(snap.metadata.hasPendingWrites)return;
  var L=snap.exists&&Array.isArray((snap.data()||{}).list)?snap.data().list:[],did=0;if(!Array.isArray(S.cmdDone))S.cmdDone=[];histBegin("Change from the DM");var ids=[],n=HIST.u[HIST.u.length-1];
  L.forEach(function(c){if(!c||!c.id||S.cmdDone.indexOf(c.id)>=0)return;S.cmdDone.push(c.id);did++;ids.push(c.id);try{dmRun(c);}catch(e){if(window.console)console.error(e);}});
  if(did){S.cmdDone=S.cmdDone.slice(-200);commit();histFlush();var top=HIST.u[HIST.u.length-1];if(top&&top!==n)top.cmds=ids;}},function(){});}
 var dmRef=docRef.collection("dm").doc("status"),dmApplying=false;
 dmPush=function(){if(dmApplying)return;dmRef.set({list:JSON.parse(JSON.stringify(DMS)),at:Date.now()}).catch(function(){});};
 dmRef.onSnapshot(function(snap){if(snap.metadata.hasPendingWrites)return;var L=snap.exists&&snap.data()&&Array.isArray(snap.data().list)?snap.data().list:[];
  dmApplying=true;try{DMS.length=0;L.forEach(function(x){x=stNorm(x);if(x)DMS.push(x);});DMS.forEach(function(x){if(x.sp)spSync(x,DMS,null);});renderAll();}catch(e){}dmApplying=false;},function(){});
 docRef.onSnapshot(function(snap){if(snap.metadata.hasPendingWrites)return;
  if(!snap.exists){push();startCmd();return;}var data=snap.data();if(!data)return;
  applying=true;try{histFlush();if(data.schema===3){var ui=S.ui;S=defaults();deep(S,data);markRes(data);S.ui=ui;}
   else if(C.migrate&&!S.migratedRemote){C.migrate(data,S,api);S.migratedRemote=true;logline("Imported the v2 cloud save");}
   sanitize();store.set(KEY,JSON.stringify(S));renderAll();}catch(e){}applying=false;if(S.statFixNote){delete S.statFixNote;logline("Stats corrected to match the reference sheet");setTimeout(push,0);}if(S.treeStartNote){delete S.treeStartNote;logline("Upgrade points: starting total set to "+trStart());setTimeout(push,0);}
  if(data.schema!==3){if(backedUp)push();else{backedUp=true;var bk=db.collection("campaigns").doc(window.CAMPAIGN_ID||"astrology-club").collection("characters").doc(C.id+"__backup_"+Date.now());
   bk.set({backupOf:C.id,savedAt:new Date().toISOString(),data:JSON.parse(JSON.stringify(data))}).then(push,function(){setPill("○ backup failed · not overwriting","#e8953a");});logline("Older cloud save backed up before upgrading");}}
  setPill("● synced","#7c7");startCmd();},function(){setPill("○ offline","#c96");});}

/* ===================== BOOT ===================== */
function statusMount(){var bk=document.createElement("div");bk.className="stm-back";bk.id="stBack";bk.addEventListener("click",function(){S.ui.stPick=false;S.ui.stOpen="";save();renderAll();});document.body.appendChild(bk);
 var m=document.createElement("div");m.className="stm";m.id="stModal";m.setAttribute("role","dialog");m.setAttribute("aria-label","Status effects");document.body.appendChild(m);}
var stTimer=null;function renderStatusSoon(){clearTimeout(stTimer);stTimer=setTimeout(function(){var fk=document.activeElement,id=fk&&fk.getAttribute&&fk.getAttribute("data-st"),f=fk&&fk.getAttribute&&fk.getAttribute("data-f"),pos=null;try{pos=fk.selectionStart;}catch(e){}
 renderAll();if(id){var el=document.querySelector('[data-st="'+id+'"][data-f="'+f+'"]');if(el){el.focus();try{if(pos!=null)el.setSelectionRange(pos,pos);}catch(e){}}}},350);}
function boot(){statusMount();stAutoUnlock();panes();renderRail();buildPanes();wirePal();load();S.ui.stPick=false;S.ui.stOpen="";
 if(C.hooks&&C.hooks.init)C.hooks.init(api);renderAll();
 $("foot").textContent=(C.name||"")+" · saves to this device as you go"+(C.footNote?" · "+C.footNote:"");initSync();}
/* ===================== UI 2 · KIT DOC VIEW · SEARCH · COMPACT TO-HIT · % MODIFIERS · PARTY & NOTES TABS ===================== */
var SRC_ORDER=[["feat","Signature feats","Feat"],["tx","Transformation","Transformation"],["class","Class features","Class"],["spell","Spells","Spells"],["alch","Alchemy creations","Alchemy"],["origin","Origin & general feats","Origin"],["equip","Equipment","Equipment"],["tree","Upgrade trees","Upgrades"],["custom","Added at the table","Custom"]];
var SRCN={};SRC_ORDER.forEach(function(s){SRCN[s[0]]=s[2];});
var KX_HIDDEN={},PAL_TOKS=[],KX_RAW=new WeakMap();
function uiState(){var U=S.ui;if(!U.kitSrc)U.kitSrc="all";if(!U.kitKind)U.kitKind="all";if(U.kitQ==null)U.kitQ="";if(U.hitOpen==null)U.hitOpen="";
 if(!S.pct||typeof S.pct!=="object")S.pct={};if(!S.pct.on)S.pct.on={};if(!S.pct.stored)S.pct.stored={};
 if(!S.streak||typeof S.streak!=="object")S.streak={};(C.streaks||[]).forEach(function(z){var t=S.streak[z.id];if(!t||typeof t!=="object")S.streak[z.id]={n:0,alt:false,on:z.on!==false};});
 if(S.dmg){if(S.dmg.pct==null)S.dmg.pct=0;if(S.dmg.tdr==null)S.dmg.tdr=0;}if(S.hp&&S.hp.drp==null)S.hp.drp=0;}

/* ---------- abilities written straight into other tabs (Loryana's Classes, Hasani's Orion…) join the Kit ---------- */
function kxImportPanes(){if(!C.kit)C.kit=[];if(typeof DOMParser==="undefined")return;
 var have={};C.kit.forEach(function(s){(s.items||[]).forEach(function(a){have[String(a.n).toLowerCase()]=1;});});
 (C.panes||[]).forEach(function(p){if(!p.html||/notes|lore/i.test(p.id+" "+p.n)||(C.kitImportSkip||[]).indexOf(p.id)>=0)return;
  var doc;try{doc=new DOMParser().parseFromString('<div id="r">'+p.html+'</div>',"text/html");}catch(e){return;}
  var root=doc.getElementById("r");if(!root)return;var blocks=root.querySelectorAll("section");if(!blocks.length)blocks=[root];
  Array.prototype.forEach.call(blocks,function(b,bi){if(/lock/i.test((b.id||"")+" "+(b.className||""))||b.querySelector("[class*=lock],#txlock"))return;var items=[],h2=b.querySelector("h2"),title=p.n,sub="";
   if(h2){title=(h2.childNodes[0]&&h2.childNodes[0].nodeValue||h2.textContent).trim()||p.n;var sp=h2.querySelector("span");sub=sp?sp.textContent.trim():"";}
   b.querySelectorAll("dl > div, .dl > div").forEach(function(dv){var dt=dv.querySelector("dt"),dd=dv.querySelector("dd");if(!dt||!dd)return;items.push({n:dt.textContent.trim(),k:kxGuessKind(dt.textContent+" "+dd.textContent.slice(0,60)),text:dd.innerHTML});});
   b.querySelectorAll(".card").forEach(function(cd){var h3=cd.querySelector("h3");if(!h3)return;var nm=(h3.childNodes[0]&&h3.childNodes[0].nodeValue||"").trim();
    if(!nm){var bx=h3.querySelector("b");nm=bx?bx.textContent.trim():h3.textContent.trim();}
    var rest=h3.textContent.replace(nm,"").trim(),body=[];Array.prototype.forEach.call(cd.children,function(ch){if(ch!==h3)body.push(ch.outerHTML);});
    items.push({n:nm,k:kxGuessKind(rest+" "+cd.textContent.replace(h3.textContent,"").slice(0,90)),cost:rest.replace(/\s*·\s*(bonus action|bonus|reaction|action|free action|free|passive)\s*$/i,"").replace(/^(bonus action|bonus|reaction|action|free action|free|passive)$/i,"")||"",text:body.join("")});});
   items=items.filter(function(a){var k=String(a.n||"").toLowerCase();if(!a.n||a.n.length>=80||have[k])return false;have[k]=1;return true;});
   if(items.length)C.kit.push({id:"imp-"+p.id+"-"+bi,title:title,sub:sub,items:items,pane:"__imp",fromPane:p.id});});});}
function kxGuessKind(t){t=String(t||"").toLowerCase();if(/\breaction\b/.test(t))return "reaction";if(/\bbonus\b/.test(t))return "bonus";if(/\bfree\b/.test(t))return "free";if(/\battack\b/.test(t)&&/replaces|attack action/.test(t))return "attack";if(/\baction\b/.test(t))return "action";return "passive";}
kxImportPanes();

/* ---------- source buckets ---------- */
function kxSrcOf(sec){if(sec.src)return sec.src;if(sec.tree)return "tree";if(sec.id==="custom")return "custom";if(sec.eq)return "equip";var m=C.kitSrc||{};if(m[sec.id])return m[sec.id];if(sec.fromPane&&m["pane:"+sec.fromPane])return m["pane:"+sec.fromPane];
 var tx=(C.kitPanes||[]).filter(function(p){return p.tx;}).map(function(p){return p.id;});if(sec.pane&&tx.indexOf(sec.pane)>=0)return "tx";
 var t=String(sec.title||"").toLowerCase();if(/origin|\brace\b|background|traits|^feats/.test(t))return "origin";
 if(/rogue|bard|monk|fighter|wizard|cleric|paladin|warlord|warlock|ranger|inventor|ravager|vagabond|spellblade|knight|saint|jaeger|dancer|banneret|empowered|pugilist|troubadour|inscriptor|barbarian|battle master|college|domain|oath|duskworn/.test(t))return "class";return "feat";}
var SLOT_N={w1:"Weapon I",w2:"Weapon II",armor:"Armor",head:"Head",legs:"Legs",feet:"Feet",acc1:"Accessory I",acc2:"Accessory II",acc3:"Accessory III"};
function kxEquip(){var out=[],d=null;try{d=compute();}catch(e){}
 (S.items||[]).forEach(function(it){var ab=(it.abilities||[]).filter(function(a){return a&&a.name;}),isW=it.cat==="weapon"&&(it.atk||it.dmg),eq=it.loc&&it.loc!=="storage"&&it.loc!=="bag",items=[];
  if(isW)items.push({n:it.name,k:"attack",dmg:it.dmg||"",cost:it.atk?("to hit "+it.atk):"",text:esc(it.desc||"Weapon attack."),eqNoPin:1});
  ab.forEach(function(a){items.push({n:a.name,k:KNAME[a.kind]?a.kind:"passive",cost:a.cost||"",dmg:a.dmg||"",text:a.text||"",eqNoPin:1});});
  if(eq&&it.loc==="armor"&&d&&d.aprops)d.aprops.forEach(function(pp){items.push({n:pp.n,k:"passive",cost:pp.vlab||"",text:esc(pp.line||""),req:pp.band||"",eqNoPin:1});});
  if(!items.length)return;
  out.push({id:"eq-"+it.id,title:it.name,sub:(SLOT_N[it.loc]||it.cat||"")+(eq?" · equipped":" · not equipped"),blurb:isW?"":esc(it.desc||""),items:items,eq:true,eqOn:eq});});
 out.sort(function(a,b){return (b.eqOn?1:0)-(a.eqOn?1:0);});return out;}
/* Abilities kept as data on a character's own tabs (auras, hymns, seals, exploits, class ladders).
   C.kitLive(S, d, has) returns extra kit sections built from that data, so the Kit always lists everything.
   has(name) is true when the written kit already covers an ability. An item with lock:"Vagabond 15" shows dimmed. */
function kxNorm(s){return String(s||"").toLowerCase().replace(/\([^)]*\)/g,"").replace(/[^a-z0-9]+/g," ").trim();}
function kxLive(){if(!C.kitLive)return [];var have={};(C.kit||[]).forEach(function(s){(s.items||[]).forEach(function(a){have[kxNorm(a.n)]=1;});});
 try{return (C.kitLive(S,compute(),function(n){return !!have[kxNorm(n)];})||[]).filter(function(s){return s&&s.items&&s.items.length;});}catch(e){if(window.console)console.error("kitLive",e);return [];}}
/* rows of [level, name, text] → kit items; anything above lv is dimmed with the level it arrives at */
function kxLadder(rows,lv,cls,has){return rows.filter(function(f){return f[2]&&!(has&&has(f[1]));}).map(function(f){return {n:f[1],k:f[3]||kxGuessKind(kxPlain(f[2]).slice(0,40)),req:cls+" "+f[0],text:f[2],lock:lv>=f[0]?"":cls+" "+f[0]};});}
window.KitTools={ladder:kxLadder,kind:kxGuessKind};
/* the character's own spell list, one kit section per spell level */
function kxSpells(){var by={},order=[],out=[];
 (((S.spells||{}).list)||[]).forEach(function(x){var g=C.kitSpell?C.kitSpell(x):{};if(!g)return;var l=clamp(num(x.lvl),0,9),k=(g.group||"")+"|"+l;if(!by[k]){by[k]={g:g.group||"",l:l,x:[]};order.push(k);}by[k].x.push([x,g.tag||""]);});
 order.sort(function(a,b){return by[a].g===by[b].g?by[a].l-by[b].l:by[a].g<by[b].g?-1:1;}).forEach(function(k){var b=by[k];
  out.push({id:"spells-"+k.replace(/\W+/g,"-"),src:"spell",pane:"spells",title:(b.g?b.g+": ":"")+(b.l?"Level "+b.l+" spells":"Cantrips"),sub:b.x.length+(b.x.length===1?" spell":" spells"),items:b.x.map(function(p){var x=p[0];
   var bits=[x.sch,x.range&&("Range "+x.range),x.area&&x.area!==x.range&&("Area "+x.area),x.save&&(x.save==="Attack"?"Spell attack":"Save "+x.save),x.dur&&("Duration "+x.dur),x.comp].filter(Boolean).join(" · ");
   return {n:x.name,k:KNAME[x.kind]?x.kind:"action",dmg:x.dmg||"",cost:p[1],req:x.conc?"Concentration":"",text:(bits?'<span class="sub2 kx-meta">'+esc(bits)+'</span>':'')+esc(x.desc||"")+(x.src?' <span class="sub2">'+esc(x.src)+'</span>':''),eqNoPin:1};})});});return out;}
/* Equipped class traits and Star Infusions, so the Kit lists them with everything else */
function kxSchool(){var out=[],d=null;try{d=compute();}catch(e){}var T=d&&d.traits?d.traits:{on:{}},items=[];
 traitsEq().forEach(function(k){var t=traitInfo(k);if(!t)return;var on=!!T.on[t.own+"|"+t.n];items.push({n:t.n,k:"passive",req:traitBase(t.cls)+" "+t.g+(t.own?" · "+t.own:""),text:esc(t.t),lock:on?"":"grade below "+t.g,eqNoPin:1});});
 if(items.length)out.push({id:"school-traits",title:"Class traits",sub:"school grades · passive",items:items});
 var st=(S.star||[]).map(function(x){return {n:x.name,k:"attack",cost:x.used?"used this encounter":"1/encounter · no durability",text:esc(x.text),eqNoPin:1};});
 if(st.length)out.push({id:"star-inf",title:"Star Infusion",sub:"any weapon",items:st});return out;}
function kxSections(){var rp={};trMine().forEach(function(t){if(t.replaces)rp[t.replaces]=1;});var a=(C.kit||[]).filter(function(x){return !rp[x.id];}),late=[];kxLive().forEach(function(s){if(s.first){a.unshift(s);return;}var i=-1;if(s.after)a.forEach(function(x,n){if(x.id===s.after)i=n;});if(i>=0)a.splice(i+1,0,s);else late.push(s);});a=a.concat(late).concat(kxSpells()).concat(kxEquip()).concat(trKitSections()).concat(kxSchool());a.push({id:"custom",title:"Custom abilities",sub:"added at the table",items:S.kitCustom||[]});return a;}
function kxKey(sec,a){return sec.id==="custom"?"custom:"+a.id:sec.id+":"+a.n;}
function kxPlain(h){return String(h||"").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&rsquo;|&lsquo;/g,"'").replace(/&middot;/g,"·").replace(/&[a-z#0-9]+;/gi," ").replace(/\s+/g," ").trim();}
function kxHay(sec,a,src){return (a.n+" | "+(KNAME[a.k]||a.k)+" "+(a.cost||"")+" "+(a.dmg||"")+" "+(a.req||"")+" | "+(sec.title||"")+" "+(SRCN[src]||"")+" | "+kxPlain(a.text)).toLowerCase();}
function kxTokens(q){return String(q||"").toLowerCase().replace(/[“”"]/g,"").split(/\s+/).filter(Boolean);}
function kxVar(t){var v=[t];if(/y$/.test(t)&&t.length>2)v.push(t.slice(0,-1)+"ie");if(/s$/.test(t)&&t.length>3)v.push(t.slice(0,-1));if(/ing$/.test(t)&&t.length>5)v.push(t.slice(0,-3));if(/ed$/.test(t)&&t.length>4)v.push(t.slice(0,-2));return v;}
function kxHit(toks,hay){for(var i=0;i<toks.length;i++){var v=kxVar(toks[i]),f=false;for(var j=0;j<v.length;j++)if(hay.indexOf(v[j])>=0){f=true;break;}if(!f)return false;}return true;}
function kxAllVar(toks){var o=[];toks.forEach(function(t){kxVar(t).forEach(function(v){if(o.indexOf(v)<0)o.push(v);});});return o.sort(function(a,b){return b.length-a.length;});}
function kxAll(){var out=[];kxSections().forEach(function(sec){var src=kxSrcOf(sec);(sec.items||[]).forEach(function(a){out.push({key:kxKey(sec,a),sec:sec,a:a,src:src});});});return out;}
function escRe(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}
function kxHitFor(a,rows){var n=String(a.n||"").toLowerCase();if(!n)return null;for(var i=0;i<rows.length;i++)if(String(rows[i].name).toLowerCase()===n)return rows[i];
 for(i=0;i<rows.length;i++){var r=String(rows[i].name).toLowerCase();if(r.length>=4&&(n.indexOf(r)>=0||r.indexOf(n)>=0))return rows[i];}return null;}

/* ---------- KIT: one document, filtered by type and source ---------- */
function renderKit(d){uiState();var secs=kxSections(),rows=[];try{rows=hitRows(d);}catch(e){}
 var all=kxAll(),kc={all:all.length,pinned:0},sc={all:all.length};all.forEach(function(x){kc[x.a.k]=(kc[x.a.k]||0)+1;sc[x.src]=(sc[x.src]||0)+1;if(S.kitPin[x.key])kc.pinned++;});
 var h='<div class="kx-bar"><div class="kx-q"><input type="search" id="kxQ" value="'+esc(S.ui.kitQ||"")+'" placeholder="Search abilities: name, effect, cost, “reaction dodge”…" autocomplete="off" aria-label="Search abilities"><span class="kx-ct" id="kxCt"></span></div>';
 h+='<div class="kx-chips"><span class="kx-lb">Type</span><button class="chip'+(S.ui.kitKind==="all"?' on':'')+'" data-a="kxkind" data-id="all">All <i>'+kc.all+'</i></button>';
 KINDS.forEach(function(k){if(!kc[k[0]])return;h+='<button class="chip k-'+k[0]+(S.ui.kitKind===k[0]?' on':'')+'" data-a="kxkind" data-id="'+k[0]+'">'+k[1]+' <i>'+kc[k[0]]+'</i></button>';});
 h+='<button class="chip'+(S.ui.kitKind==="pinned"?' on':'')+'" data-a="kxkind" data-id="pinned">★ Pinned <i>'+kc.pinned+'</i></button></div>';
 h+='<div class="kx-chips"><span class="kx-lb">Source</span><button class="chip'+(S.ui.kitSrc==="all"?' on':'')+'" data-a="kxsrc" data-id="all">All</button>';
 SRC_ORDER.forEach(function(s){if(!sc[s[0]]&&s[0]!=="custom")return;h+='<button class="chip kx-s-'+s[0]+(S.ui.kitSrc===s[0]?' on':'')+'" data-a="kxsrc" data-id="'+s[0]+'">'+s[2]+' <i>'+(sc[s[0]]||0)+'</i></button>';});
 h+='<span class="kx-sp"></span>'+(all.some(function(x){return x.a.lock;})?'<button class="chip'+(S.ui.kxHave?' on':'')+'" data-a="kxhave" title="Leave out abilities that are not unlocked or learned yet">Hide locked</button>':'')+'<button class="chip'+(S.ui.kxCompact?' on':'')+'" data-a="kxcompact" title="Clip each description to two lines; tap an ability to open it">Compact</button>'+(S.ui.kitQ||S.ui.kitKind!=="all"||S.ui.kitSrc!=="all"?'<button class="chip" data-a="kxclear">Clear filters</button>':'')+'</div></div>';
 var toc="",doc="";
 SRC_ORDER.forEach(function(g){var gs=secs.filter(function(s){return kxSrcOf(s)===g[0];});if(!gs.length)return;
  toc+='<div class="kx-tg" data-src="'+g[0]+'"><div class="kx-tgh">'+esc(g[1])+'</div>';doc+='<div class="kx-grp" data-src="'+g[0]+'"><div class="kx-gh"><span>'+esc(g[1])+'</span></div>';
  gs.forEach(function(sec){var items=sec.items||[];if(!items.length&&sec.id!=="custom")return;
   toc+='<button class="kx-tl" data-a="kxgo" data-id="'+esc(sec.id)+'">'+esc(sec.title)+'<i data-ct="'+esc(sec.id)+'">'+items.length+'</i></button>';
   var paneLink=sec.pane&&sec.pane!=="__imp"&&!KX_HIDDEN[sec.pane]?(C.kitPanes||[]).filter(function(p){return p.id===sec.pane;})[0]:null;
   if(!paneLink&&sec.fromPane)paneLink=(C.panes||[]).filter(function(p){return p.id===sec.fromPane;})[0];
   doc+='<section class="kx-sec" id="kx-'+esc(sec.id)+'" data-sec="'+esc(sec.id)+'" data-src="'+g[0]+'"><h2'+(sec.color?' style="color:'+sec.color+'"':'')+'>'+esc(sec.title)+' <span class="sub2">'+esc(sec.sub||"")+'</span>'+(paneLink?'<button class="chip kx-pl" data-a="pane" data-id="'+paneLink.id+'" title="Trackers and tools for these abilities">'+esc(paneLink.n)+' tab →</button>':'')+'</h2>'+(sec.blurb?'<p class="note kx-blurb">'+sec.blurb+'</p>':'');
   items.forEach(function(a){doc+=kxArticle(sec,a,g[0],rows);});
   if(sec.id==="custom")doc+=(items.length?'':'<div class="empty kx-cempty">None yet.</div>')+'<details class="kx-add"><summary>+ Add an ability</summary><div class="form" style="margin-top:8px"><div class="fld"><span class="lbl">Name</span><input type="text" id="kcN"></div><div class="fld"><span class="lbl">Type</span><select class="sel" id="kcK">'+KINDS.map(function(k){return '<option value="'+k[0]+'">'+k[1]+'</option>';}).join("")+'</select></div><div class="fld"><span class="lbl">Cost</span><input type="text" id="kcC" placeholder="e.g. 20 TL"></div><div class="fld"><span class="lbl">Damage</span><input type="text" id="kcD" placeholder="e.g. 4d10+DEX"></div><div class="fld wide"><span class="lbl">Effect</span><textarea id="kcT" style="min-height:60px"></textarea></div><button class="btn" data-a="kitadd" style="height:32px">Add ability</button></div></details>';
   doc+='</section>';});
  toc+='</div>';doc+='</div>';});
 h+='<div class="kx-wrap'+(S.ui.kxCompact?' kx-compact':'')+'"><nav class="kx-toc" aria-label="Kit contents">'+toc+'</nav><div class="kx-doc">'+doc+'<div class="empty kx-none" hidden>Nothing matches. Try fewer words, or clear the filters.</div></div></div>';
 $("body-kit").innerHTML=h;kxFilter();}
function kxArticle(sec,a,src,rows){var key=kxKey(sec,a),own=a.lock?false:a.unlock?!!(S.kitOwn[key]):true,pin=!!S.kitPin[key],hr=a.k==="attack"?kxHitFor(a,rows):null;
 return '<article class="kx-ab'+(!own?' kx-lock':'')+'" data-a="kxopen" data-key="'+esc(key)+'" data-k="'+esc(a.k)+'" data-pin="'+(pin?1:0)+'" data-later="'+(a.lock?1:0)+'" data-s="'+esc(kxHay(sec,a,src))+'">'+
  '<div class="kx-h">'+(a.unlock?'<button class="kx-own'+(own?' on':'')+'" data-a="kitown" data-id="'+esc(key)+'" title="Taken"></button>':'')+'<span class="kx-n">'+esc(a.n)+'</span>'+
  '<span class="tag k-'+esc(a.k)+'">'+esc(KNAME[a.k]||a.k)+'</span>'+(a.cost?'<span class="tag gold">'+esc(a.cost)+'</span>':'')+(a.dmg?'<span class="tag blood">'+esc(a.dmg)+'</span>':'')+(hr?'<span class="tag kx-hit" title="To hit: '+esc(hr.parts.map(function(p){return p.n+" "+sgn(p.v);}).join(" · "))+'">'+sgn(hr.total)+' to hit</span>':'')+(a.req&&!a.lock?'<span class="tag">'+esc(a.req)+'</span>':'')+(a.lock?'<span class="tag kx-later">'+esc(a.lock)+'</span>':'')+
  '<span class="kx-tools">'+(a.pay&&!a.lock?'<button class="btn sm" data-a="pay" data-id="'+esc(key)+'">'+payLabel(a.pay)+'</button>':'')+(a.dmg&&!a.lock?'<button class="btn sm" data-a="kxcalc" data-id="'+esc(key)+'" title="Send to the damage calculator on the Turn tab">→ damage</button>':'')+(a.eqNoPin||a.lock?'':'<button class="star'+(pin?' on':'')+'" data-a="pin" data-id="'+esc(key)+'" title="Pin to the Turn tab">★</button>')+(sec.id==="custom"?'<button class="btn sm dgr" data-a="kitdel" data-id="'+a.id+'">×</button>':'')+'</span></div>'+
  '<div class="kx-t">'+(a.text||"")+'</div></article>';}
function kxFilter(){var root=$("body-kit");if(!root)return;var toks=kxTokens(S.ui.kitQ),kk=S.ui.kitKind||"all",ks=S.ui.kitSrc||"all",shown=0,total=0,secCt={};
 root.querySelectorAll(".kx-ab").forEach(function(el){total++;var sec=el.closest(".kx-sec"),src=sec.getAttribute("data-src"),sid=sec.getAttribute("data-sec");
  var ok=!(S.ui.kxHave&&el.getAttribute("data-later")==="1")&&(ks==="all"||src===ks)&&(kk==="all"||(kk==="pinned"?el.getAttribute("data-pin")==="1":el.getAttribute("data-k")===kk))&&kxHit(toks,el.getAttribute("data-s")||"");
  el.hidden=!ok;if(ok){shown++;secCt[sid]=(secCt[sid]||0)+1;}kxMark(el,ok?toks:[]);});
 var plain=!toks.length&&kk==="all";
 root.querySelectorAll(".kx-sec").forEach(function(sec){var sid=sec.getAttribute("data-sec"),src=sec.getAttribute("data-src");sec.hidden=!(secCt[sid]||(sid==="custom"&&plain&&(ks==="all"||ks==="custom")));});
 root.querySelectorAll(".kx-grp").forEach(function(g){g.hidden=!g.querySelector(".kx-sec:not([hidden])");});
 root.querySelectorAll(".kx-tl").forEach(function(b){var sid=b.getAttribute("data-id"),c=secCt[sid]||0,s=root.querySelector('.kx-sec[data-sec="'+sid.replace(/"/g,'\\"')+'"]');b.hidden=!s||s.hidden;var i=b.querySelector("i");if(i)i.textContent=c;});
 root.querySelectorAll(".kx-tg").forEach(function(g){g.hidden=!g.querySelector(".kx-tl:not([hidden])");});
 var ct=$("kxCt");if(ct)ct.textContent=shown===total?total+" abilities":shown+" of "+total;var no=root.querySelector(".kx-none");if(no)no.hidden=!!shown||plain&&ks==="all";}
function kxMark(el,toks){var parts=el.querySelectorAll(".kx-n,.kx-t");Array.prototype.forEach.call(parts,function(p){if(!KX_RAW.has(p))KX_RAW.set(p,p.innerHTML);else p.innerHTML=KX_RAW.get(p);if(toks.length)kxWrap(p,toks);});
 if(toks.length&&el.closest(".kx-compact"))el.classList.add("open");}
function kxWrap(node,toks){var re=new RegExp("("+kxAllVar(toks).map(escRe).join("|")+")","gi"),w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT,null),list=[],t;
 while((t=w.nextNode()))if(re.test(t.nodeValue))list.push(t);re.lastIndex=0;
 list.forEach(function(tn){var f=document.createDocumentFragment(),s=tn.nodeValue,last=0;s.replace(re,function(m,g,i){if(i>last)f.appendChild(document.createTextNode(s.slice(last,i)));var mk=document.createElement("mark");mk.textContent=m;f.appendChild(mk);last=i+m.length;return m;});
  if(last<s.length)f.appendChild(document.createTextNode(s.slice(last)));tn.parentNode.replaceChild(f,tn);});}
var kxQT=null;document.addEventListener("input",function(e){if(e.target&&e.target.id==="kxQ"){S.ui.kitQ=e.target.value;clearTimeout(kxQT);kxQT=setTimeout(function(){save();kxFilter();},90);}});
document.addEventListener("keydown",function(e){if(e.target&&e.target.id==="kxQ"&&e.key==="Escape"){e.target.value="";S.ui.kitQ="";save();kxFilter();}
 if(e.key==="/"&&S.ui.pane==="kit"&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||"")){var q=$("kxQ");if(q){e.preventDefault();q.focus();}}});

/* split-out ability tabs now hold only their trackers and tools */
function renderKitPanes(d){(C.kitPanes||[]).forEach(function(p){var host=$("body-"+p.id);if(!host)return;host.innerHTML=(p.tx&&C.tx?renderTx(d):"")+(p.html||"");});}

/* ---------- PARTY · NOTES · RULES ---------- */
function renderParty(d){var b=$("body-party");if(b)b.innerHTML=renderLinks(d)+renderPack(d);}
function renderNotesPane(d){var b=$("body-notes");if(!b)return;
 b.innerHTML='<section id="fightnotes"><h2>Live notes <span class="sub2">who is marked, what the DM ruled, what to do next turn</span></h2><textarea data-b="notes.fight" placeholder="Who is marked, what the DM ruled, what to do next turn." style="min-height:180px">'+esc(S.notes.fight)+'</textarea></section>'+
  '<section id="log"><h2>Log <span class="sub2">newest first</span></h2><div class="log">'+S.log.slice(-60).reverse().map(function(t){return '<div>'+esc(t)+'</div>';}).join("")+'</div></section>';}
function renderRules(d){renderRules0(d);var b=$("body-rules");if(!b)return;var h='<section id="moralesec"><h2>Morale <span class="sub2">swing cap · tier lock · drift</span></h2><table><tr><th>Tier</th><th class="n">Range</th><th>Effect</th></tr>';
 MORALE.forEach(function(m,i){h+='<tr'+(i===moraleTier(S.mor.cur)?' class="hl"':'')+'><td style="color:'+m.c+'">'+m.n+'</td><td class="n">'+m.lo+(m.hi>m.lo?'–'+m.hi:'')+'</td><td>'+m.fx+'</td></tr>';});
 h+='</table><p class="note">The "−" and "−30" buttons are drains from other creatures: capped at 30 a round and at one tier below where the round started. "self" costs ignore both. If morale did not change during a round, end turn drifts it 10 toward 100.</p></section>';b.insertAdjacentHTML("afterbegin",h);}
function panes(){panesU();var k=0;for(;k<PANES.length;k++)if(PANES[k].id==="kit")break;
 PANES.splice(k+1,0,{id:"tree",n:"Upgrades",g:"Abilities",c:"#d9b154",eb:"Upgrade tree",bl:"Equipment upgrades spend their material. Character upgrades are spent in Foundry; copy the ranks here so the sheet matches."});}
function panesU(){panes0();var i=0;for(;i<PANES.length;i++)if(PANES[i].id==="char")break;
 PANES.forEach(function(p){if(p.id==="turn")p.bl="Only what matters on your turn: action economy, reactions, resources, damage modifiers, the damage calculator and your pinned abilities.";if(p.id==="kit"){p.eb="Every ability, like the doc";p.bl="Search, or filter by type (attack, reaction…) and source (transformation, class, feat, origin). Star an ability to pin it to the Turn tab.";}});
 PANES.splice(i+1,0,{id:"party",n:"Party",g:"Table",c:"#5fd2c0",eb:"Linked Supports & the Pack",bl:"Who you're linked with this fight, and the shared Pack and trading."},
  {id:"notes",n:"Notes",g:"Table",c:"var(--dim)",eb:"Live notes & log",bl:"Scratch notes for the fight and everything the sheet has logged."});}

/* ---------- TO HIT: small numbers on the attack, editor on demand ---------- */
function hitRowHtml(r){var key=esc(r.id);
 return '<div class="hitrow"><div class="hitn">'+(r.kind==="cu"?'<input type="text" '+hitBind(r,"name")+' value="'+esc(r.name)+'" class="hname">':'<b>'+esc(r.name)+'</b>')+(r.sub&&r.kind!=="cu"?'<span class="sub" style="margin:0 0 0 6px">'+(r.kind==="it"?tagIcons(r.sub):'')+esc(r.sub)+'</span>':'')+
   (r.modes?'<span class="hmodes">'+r.modes.map(function(m,i){return '<button class="chip'+(i===r.mode?' on':'')+'" data-a="hitmode" data-id="'+key+'" data-n="'+i+'">'+esc(m)+'</button>';}).join("")+'</span>':'')+'</div>'+
  '<div class="hitt">'+sgn(r.total)+'</div><div class="hitp">'+r.parts.map(function(p){return '<span class="hp hp-'+p.k+'">'+esc(p.n)+' '+sgn(p.v)+'</span>';}).join("")+'</div>'+
  '<div class="hite">'+hitStatSel(r)+(r.fixedProf?'':'<label class="sub" style="margin:0"><input type="checkbox" '+hitBind(r,"prof",true)+(r.prof?' checked':'')+'> proficient</label>')+
   r.bonuses.map(function(b,i){return '<span class="hbon"><input type="text" '+hitBind(r,"bonuses."+i+".n",true)+' value="'+esc(b.n||"")+'" placeholder="bonus"><input class="num w44" type="number" '+hitBind(r,"bonuses."+i+".v",true)+' value="'+num(b.v)+'"><button class="btn sm" data-a="hitbondel" data-id="'+key+'" data-n="'+i+'" title="remove">×</button></span>';}).join("")+
   '<button class="btn sm" data-a="hitbonadd" data-id="'+key+'" title="Add a named bonus: upgrades, weapon base, weapon XP, magic +1…">+ bonus</button><span class="lbl" style="margin:0">adjust</span><input class="num w44" type="number" '+hitBind(r,"adj")+' value="'+(r.adj||0)+'" title="Any other bonus or penalty to hit">'+
   (r.kind==="cu"?'<input type="text" '+hitBind(r,"dmg")+' value="'+esc(r.dmg||"")+'" placeholder="damage, e.g. 3d6+DEX" style="width:150px">':'')+(r.kind==="cu"?'<button class="btn sm dgr" data-a="hitdel" data-id="'+key+'">remove</button>':'')+
   (r.listed!=null&&r.listed!==r.total?'<span class="tbd" title="The to-hit written on this weapon before">listed '+sgn(r.listed)+'</span>':'')+'<button class="btn sm" data-a="hitedit" data-id="'+key+'">done</button></div></div>';}
function uiHitStrip(d){var rows=[],st=[];try{rows=hitRows(d);st=hitStatusParts(d);}catch(e){return "";}var D=S.dmg,open=S.ui.hitOpen||"";
 var h='<div class="hx"><span class="kx-lb">To hit</span>';
 rows.forEach(function(r){var on=D.label===r.name;h+='<span class="hx-c'+(on?' on':'')+'"><button data-a="'+(r.dmg?'hituse':'hitedit')+'" data-id="'+esc(r.id)+'" title="'+esc(r.parts.map(function(p){return p.n+" "+sgn(p.v);}).join(" · "))+(r.dmg?" · tap to load "+r.dmg:"")+'">'+esc(r.name)+(r.modes?' <small>'+esc(r.modes[r.mode]||"")+'</small>':'')+' <b>'+sgn(r.total)+'</b></button><button class="hx-e'+(open===r.id?' on':'')+'" data-a="hitedit" data-id="'+esc(r.id)+'" title="Edit stat, bonuses and adjustment" aria-label="Edit '+esc(r.name)+' to hit">✎</button></span>';});
 h+='<button class="hx-add" data-a="hitadd" title="Add an attack that rolls to hit">+ attack</button>';
 if(st.length)h+='<span class="hx-st">'+st.map(function(x){return '<span class="chip '+(x.v<0?'bad':'ok')+'" title="'+esc(x.note||"")+'">'+esc(x.n)+' '+sgn(x.v)+'</span>';}).join("")+'</span>';
 h+='</div>';if(open){var r=rows.filter(function(x){return x.id===open;})[0];if(r)h+='<div id="tohit"><div class="hitgrid">'+hitRowHtml(r)+'</div></div>';}return h;}

/* ---------- PERCENT DAMAGE · PERCENT REDUCTION · STREAKS ---------- */
function stkStep(z){var t=S.streak[z.id]||{};return t.alt&&z.alt!=null?num(z.alt):num(z.step);}
function getPathV(o,p){String(p||"").split(".").forEach(function(k){o=o==null?undefined:o[k];});return o;}
function stkGate(z){if(!z.gate)return true;var a=num(getPathV(S,z.altPath||"alt"));return z.gate==="air"?a>0:a<=0;}
function stkPct(z,off){var t=S.streak[z.id]||{n:0};if(!t.on||!stkGate(z))return 0;var k=num(t.n)+(off||0),st=stkStep(z),p=z.compound?(Math.pow(1+st/100,k)-1)*100:k*st;return Math.min(num(z.cap,z.dir==="in"?100:1e9),Math.max(0,Math.round(p*100)/100));}
function pctTxt(p){return (Math.round(p*10)/10)+"%";}
function uiMods(){return C.pctMods||[];}
function uiModOn(m){return !!(S.pct&&S.pct.on[m.id]);}
function uiOutParts(off){uiState();var out=[];uiMods().forEach(function(m){if(uiModOn(m)&&num(m.out))out.push({n:m.short||m.name,p:num(m.out)});});
 (C.streaks||[]).forEach(function(z){if(z.dir==="out"){var p=stkPct(z,off);if(p)out.push({n:z.name,p:p});}});return out;}
function uiDrMul(){var m=1;uiMods().forEach(function(x){if(uiModOn(x)&&num(x.drMul))m*=num(x.drMul);});return m;}
function uiInParts(withManual){uiState();var out=[];if(withManual&&num(S.hp.drp))out.push({n:"manual"+(uiDrMul()>1?" ×"+uiDrMul():""),p:num(S.hp.drp)*uiDrMul()});
 uiMods().forEach(function(m){if(uiModOn(m)&&num(m.in))out.push({id:m.id,n:m.short||m.name,p:num(m.in),store:!!m.store});});
 (C.streaks||[]).forEach(function(z){if(z.dir==="in"){var p=stkPct(z,0);if(p)out.push({n:z.name,p:p,stk:z.id});}});return out;}
function uiAdrMul(){var m=1;uiMods().forEach(function(x){if(uiModOn(x)&&num(x.adrMul))m*=num(x.adrMul);});return m;}
function uiAdr(d){return Math.floor(num(d.adrNow)*uiAdrMul());}
function sumP(L){var s=0;L.forEach(function(x){s+=num(x.p);});return s;}
function uiDrRow(d){var L=uiInParts(false),tot=Math.min(100,sumP(L)+num(S.hp.drp)*uiDrMul());
 return '<div class="row ui-dr"><span class="lbl" style="margin:0" title="Percent damage reduction the hit buttons apply after ADR">DR %</span><input class="num w44" type="number" data-b="hp.drp" value="'+num(S.hp.drp)+'" min="0" max="100" title="Your own % reduction from any source (Barrier, a spell…)">'+
  (tot?'<span class="chip warn" title="'+esc(L.map(function(x){return x.n+" "+x.p+"%";}).concat(num(S.hp.drp)?["manual "+num(S.hp.drp)*uiDrMul()+"%"]:[]).join(" · "))+' · applied by hit and hit − ADR">−'+tot+'% next hit</span>':'')+'</div>';}
/* ---------- BLOCK LADDER: each blocked hit uses the rung you're on (100 / 75 / 50 / 25% stopped, then Vulnerable), after ADR; a crit drops 2 rungs first; resets at the start of your turn ---------- */
var BLK=[100,75,50,25,0];
function uiBlk(){if(!S.blk||typeof S.blk!=="object")S.blk={on:false,crit:false,r:0};S.blk.r=clamp(num(S.blk.r),0,4);return S.blk;}
function uiBlkRow(){var B=uiBlk(),h='<div class="row ui-blk" style="margin-top:4px;gap:4px;flex-wrap:wrap"><button class="btn sm'+(B.on?' pri':'')+'" data-a="blkon"'+(!B.on&&!(S.eco.rx&&S.eco.rx.left>0)?' disabled':'')+' title="Declare Block against an attack: spends 1 Dynamic Reaction and stays up for every hit of that attack. Each hit applies your rung after ADR, then the ladder moves down a rung (a crit drops 2 first). Tap again to lower it; before any hit lands, that returns the reaction.">🛡 Block'+(B.on?' up · tap to lower':' (1 DR)')+'</button>';
 BLK.forEach(function(p,i){h+='<button class="chip'+(B.r===i?' on':'')+(i===4&&B.r===4?' bad':'')+'" data-a="blkrung" data-n="'+i+'" title="Set the rung by hand">'+(i===4?'Vulnerable':p+'%')+'</button>';});
 return h+'<button class="chip'+(B.crit?' bad on':'')+'" data-a="blkcrit" title="The incoming hit is a crit: the ladder drops 2 rungs before Block applies">crit</button><button class="btn sm" data-a="blkreset" title="Back to 100% (also happens at the start of your turn)">reset</button></div>';}
function uiBlkApply(v,n,notes){var B=uiBlk();if(!B.on||num(v)<=0)return n;var c=B.crit;if(c)B.r=Math.min(4,B.r+2);var bp=BLK[B.r],st=Math.floor(n*bp/100);n-=st;
 notes.push(B.r<4?st+" blocked ("+bp+"% rung"+(c?", crit dropped 2":"")+")":"Block broken: Vulnerable"+(c?" (crit dropped 2)":""));B.r=Math.min(4,B.r+1);B.crit=false;B.hits=num(B.hits)+1;return n;}
function uiIncoming(v,useAdr){var d=compute(),n=Math.max(0,Math.floor(num(v))),notes=[];
 if(useAdr){var a=uiAdr(d),r=Math.min(n,a);n-=r;if(r)notes.push(r+" ADR"+(uiAdrMul()>1?" (×"+uiAdrMul()+")":""));}
 uiMods().forEach(function(m){if(uiModOn(m)&&num(m.flatPB)&&n>0){var f=Math.min(n,num(m.flatPB)*num(d.pb));n-=f;notes.push(f+" "+(m.short||m.name)+" ("+m.flatPB+" × PB)");}});
 n=uiBlkApply(v,n,notes);
 var L=uiInParts(true),p=Math.min(100,sumP(L));
 if(p>0&&n>0){var red=Math.floor(n*p/100);L.forEach(function(x){if(x.store){var sh=Math.min(red,Math.floor(n*x.p/100));S.pct.stored[x.id]=num(S.pct.stored[x.id])+sh;}});n-=red;notes.push(red+" reduced ("+L.map(function(x){return x.n+" "+x.p+"%";}).join(", ")+")");}
 (C.streaks||[]).forEach(function(z){var t=S.streak[z.id];if(z.dir==="in"&&t&&t.on)t.n=num(t.n)+1;});
 if(notes.length)logline("Incoming "+v+": "+notes.join(", ")+" → "+n);
 if(n>0)takeDamage(n,false);else if(notes.length)flash("Fully reduced: no damage");}
function dmgOpts(){uiState();var o=dmgOpts0(),L=uiOutParts(0);o.mhp=num(S.dmg.mhp)+mhpOf(S.dmg.expr);o.pct=num(S.dmg.pct)+sumP(L);o.pctN=L.map(function(x){return x.n;}).concat(num(S.dmg.pct)?["bonus"]:[]).join(", ");o.tdr=num(S.dmg.tdr);return o;}
function strike(d,o){var o2={};for(var k in o)if(o.hasOwnProperty(k))o2[k]=o[k];o2.atk=false;var r=strike0(d,o2);if(!r.ok)return r;var v=r.each,line=r.how;
 if(num(o.pct)){v=Math.max(0,Math.floor(v*(100+num(o.pct))/100));line+=" · "+sgn(num(o.pct))+"%"+(o.pctN?" ("+o.pctN+")":"")+" → "+v;}
 if(o.atk&&num(o.adr)>0){var adr=Math.max(0,num(o.adr)-(o.sunder?d.pb:0));v=Math.max(0,v-adr);line+=" · −"+adr+" ADR"+(o.sunder?" (Sundering −PB)":"")+" → "+v;}
 if(num(o.tdr)>0){var t=clamp(num(o.tdr),0,100);v-=Math.floor(v*t/100);line+=" · target −"+t+"% → "+v;}
 return {ok:true,each:v,how:line,mhp:num(o.mhp)};}
function dmgAdd(){var d=compute(),D=S.dmg,n=Math.max(1,num(D.n,1)),outS=(C.streaks||[]).filter(function(z){return z.dir==="out"&&S.streak[z.id]&&S.streak[z.id].on;});
 var tot=0,eachs=[],first=null,o0=dmgOpts();
 for(var i=0;i<n;i++){var o=dmgOpts();if(outS.length){var L=uiOutParts(i);o.pct=num(D.pct)+sumP(L);o.pctN=L.map(function(x){return x.n;}).join(", ");}var r=strike(d,o);if(!r.ok){flash(r.msg);return false;}if(!first)first=r;tot+=r.each;eachs.push(r.each);}
 var same=eachs.every(function(x){return x===eachs[0];});
 var tags=[D.crit?"crit":"",D.eff?"effective":"",D.vuln?"vulnerable":"",D.half?"half":"",o0.pct?sgn(o0.pct)+"%":"",o0.tdr?"target −"+o0.tdr+"%":"",o0.mhp?"+"+o0.mhp+"% max HP":""].concat(o0.riders.map(function(x){return x.n;})).filter(Boolean).join(", ");
 D.lines.push({id:uid("d"),label:D.label||D.expr,target:D.target,n:n,each:same?eachs[0]:Math.round(tot/n),total:tot,how:same?first.how:first.how+" · per hit "+eachs.join(" + "),tags:tags,round:S.round,mhp:num(S.dmg.mhp)+mhpOf(S.dmg.expr)});
 outS.forEach(function(z){S.streak[z.id].n=num(S.streak[z.id].n)+n;});
 if(D.pip&&S.eco.atk)S.eco.atk.left=Math.max(0,S.eco.atk.left-n);
 if(D.half)D.atk=true;D.crit=false;D.half=false;D.xd=0;D.n=1;return true;}
function renderDmg(d){uiState();var h=renderDmg0(d),D=S.dmg,L=uiOutParts(0);
 h=h.replace('<div class="card">','<div class="card">'+uiHitStrip(d));
 var pr='<div class="row" style="margin-top:8px"><span class="kx-lb">Percent</span><span class="lbl" style="margin:0">bonus damage %</span><input class="num w44" type="number" data-b="dmg.pct" value="'+num(D.pct)+'" title="Any % increase: a feature, a buff, Prey…">'+
  L.map(function(x){return '<span class="chip ok">'+esc(x.n)+' +'+pctTxt(x.p)+'</span>';}).join("")+
  '<span class="lbl" style="margin:0 0 0 8px" title="Damage written as a % of the target\'s max HP. It stays separate for the DM to add.">+ % of target\'s max HP</span><input class="num w44" type="number" data-b="dmg.mhp" value="'+num(D.mhp)+'" min="0"><span class="lbl" style="margin:0 0 0 8px">target reduction %</span><input class="num w44" type="number" data-b="dmg.tdr" value="'+num(D.tdr)+'" min="0" max="100" title="The target\'s % damage reduction (barrier stages, resistances written as a %)"></div>';
 var mk='<div class="row" style="margin-top:8px"><label class="sub" style="margin:0"><input type="checkbox" data-b="dmg.atk"';
 if(h.indexOf(mk)>=0)h=h.replace(mk,pr+mk);
 return h.replace("Order: dice (crit doubles weapon and extra dice, not riders) + flat + riders → effective ×1.5 → vulnerable ×2 → half → minus ADR.","Order: dice (crit doubles weapon and extra dice, not riders) + flat + riders → effective ×1.5 → vulnerable ×2 → half → statuses → bonus % → minus ADR → target reduction %.");}
function uiPctPanel(d){uiState();var Z=C.streaks||[],M=uiMods();if(!Z.length&&!M.length)return "";
 var h='<section id="pctmods"><h2>Damage modifiers <span class="sub2">percent bonuses and reductions · feed the calculator and the hit buttons</span></h2><div class="pm-grid">';
 Z.forEach(function(z){var t=S.streak[z.id],p=stkPct(z,0),k=num(t.n);
  h+='<div class="pm'+(t.on?' on':'')+'"><div class="pm-h"><button class="chip'+(t.on?' on':'')+'" data-a="stkon" data-id="'+z.id+'">'+(t.on?'On':'Off')+'</button><b>'+esc(z.name)+'</b><span class="sub" style="margin:0">'+(z.dir==="out"?'strikes you land':'strikes you take')+'</span></div>'+
   '<div class="pm-b"><button class="btn sm" data-a="stk" data-id="'+z.id+'" data-n="-1">−</button><span class="pm-n" title="'+(z.dir==="out"?'strikes landed in this streak':'strikes taken in this streak')+'">'+k+'</span><button class="btn sm" data-a="stk" data-id="'+z.id+'" data-n="1">+</button>'+
   (stkGate(z)?'<span class="pm-p">'+(z.dir==="out"?'next strike +':'next hit −')+pctTxt(p)+(z.compound?' (×'+(Math.round((1+p/100)*100)/100)+')':'')+'</span>':'<span class="chip">'+esc(z.gateNote||"not in effect right now")+'</span>')+(z.altLabel?'<button class="chip'+(t.alt?' on':'')+'" data-a="stkalt" data-id="'+z.id+'">'+esc(z.altLabel)+' ('+z.alt+'%)</button>':'')+'<button class="btn sm" data-a="stk" data-id="'+z.id+'" data-n="0" title="'+(z.dir==="out"?'You missed: the streak resets':'An attack on you missed: the streak resets')+'">'+(z.dir==="out"?'I missed':'it missed me')+'</button></div>'+
   (z.note?'<p class="sub">'+z.note+'</p>':'')+'</div>';});
 M.forEach(function(m){var on=uiModOn(m),st=num(S.pct.stored[m.id]);
  h+='<div class="pm'+(on?' on':'')+'"><div class="pm-h"><button class="chip'+(on?' on':'')+'" data-a="pcttog" data-id="'+m.id+'">'+(on?'On':'Off')+'</button><b>'+esc(m.name)+'</b></div><div class="pm-b">'+
   (num(m.out)?'<span class="chip ok">+'+m.out+'% dealt</span>':'')+(num(m.in)?'<span class="chip ok">−'+m.in+'% taken</span>':'')+(num(m.adrMul)?'<span class="chip ok">ADR ×'+m.adrMul+' ('+uiAdr(d)+')</span>':'')+(num(m.drMul)?'<span class="chip ok">DR % ×'+m.drMul+'</span>':'')+(num(m.flatPB)?'<span class="chip ok">−'+(num(m.flatPB)*num(d.pb))+' per hit taken</span>':'')+
   (m.store?'<span class="pm-p">stored '+st+'</span><button class="btn sm" data-a="pctbreak" data-id="'+m.id+'"'+(on||st?'':' disabled')+'>Barrier broken</button><button class="btn sm" data-a="pctstore0" data-id="'+m.id+'" title="Clear stored damage">↺</button>':'')+'</div>'+(m.note?'<p class="sub">'+m.note+'</p>':'')+'</div>';});
 return h+'</div></section>';}

/* ---------- actions ---------- */
function uiAct(a,el,d){var id=el.getAttribute("data-id"),n=num(el.getAttribute("data-n"));uiState();
 switch(a){
 case "kxkind":S.ui.kitKind=id;return true;
 case "kxhave":S.ui.kxHave=!S.ui.kxHave;return true;
  case "kxsrc":S.ui.kitSrc=id;return true;
 case "kxcompact":S.ui.kxCompact=!S.ui.kxCompact;return true;
 case "kxclear":S.ui.kitKind="all";S.ui.kitSrc="all";S.ui.kitQ="";return true;
 case "kxgo":var sec=document.getElementById("kx-"+id);if(sec){if(sec.hidden){S.ui.kitKind="all";S.ui.kitSrc="all";S.ui.kitQ="";save();renderAll();sec=document.getElementById("kx-"+id);}if(sec)sec.scrollIntoView({block:"start"});}return false;
 case "gdtab":S.ui.gd={tab:id,ph:gdPhase()+S.round};return true;
 case "gdoff":S.ui.gdOff=!S.ui.gdOff;return true;
 case "gdgo":jump({ab:1,key:id});return false;
 case "kxopen":if(window.getSelection&&String(window.getSelection())!=="")return false;el.classList.toggle("open");return false;
 case "kxcalc":var hit=kxAll().filter(function(x){return x.key===id;})[0];if(!hit||!hit.a.dmg)return false;S.dmg.expr=(typeof exprFrom==="function"&&exprFrom(hit.a.dmg))||hit.a.dmg;S.dmg.label=hit.a.n;S.dmg.fromSrc=true;S.dmg.atk=hit.a.k==="attack";S.ui.pane="turn";save();renderAll();setTimeout(function(){var x=$("damage");if(x)x.scrollIntoView({block:"start"});},40);flash(hit.a.n+" sent to the damage calculator");return false;
 case "hitedit":S.ui.hitOpen=S.ui.hitOpen===id?"":id;return true;
 case "hitadd":var H=hitState(),nid=uid("ha");H.list.push({id:nid,name:"New attack",stat:"",prof:true,bonuses:[],adj:0,dmg:""});S.ui.hitOpen=nid;return true;
 case "hitdel":S.ui.hitOpen="";return null;
 case "stkon":S.streak[id].on=!S.streak[id].on;return true;
 case "stkalt":S.streak[id].alt=!S.streak[id].alt;return true;
 case "stk":var t=S.streak[id];if(!t)return false;t.n=n===0?0:Math.max(0,num(t.n)+n);return true;
 case "pcttog":S.pct.on[id]=!S.pct.on[id];return true;
 case "pctstore0":S.pct.stored[id]=0;return true;
 case "pctbreak":var m=uiMods().filter(function(x){return x.id===id;})[0],st=num(S.pct.stored[id]);S.pct.on[id]=false;S.pct.stored[id]=0;
  var msg=(m?m.name:"Barrier")+" broke · stored "+st+": the creature that broke it makes a CHA save. Fail: "+st+" damage and Stunned. Success: "+Math.floor(st/2)+".";logline(msg);flash(msg);return true;}
 return null;}
function uiAfterRender(d){uiState();
 var gd=$("guide"),tb=$("body-turn");if(gd&&tb&&!S.dead&&tb.firstElementChild!==gd)tb.insertBefore(gd,tb.firstChild);/* above the panels a page's own render hook puts first */
 var t=!!(S.tx&&S.tx.on);if(S.pct.txWas!==t){var ch=false;uiMods().forEach(function(m){if(m.tx){if(S.pct.on[m.id]!==t)ch=true;S.pct.on[m.id]=t;}});S.pct.txWas=t;if(ch){save();renderSoon();}}
 (C.streaks||[]).forEach(function(z){if(!z.gate)return;var t=S.streak[z.id],g=stkGate(z);if(t.gw&&!g&&num(t.n)){t.n=0;save();renderSoon();}t.gw=g;});
 KX_HIDDEN={};(C.kitPanes||[]).forEach(function(p){var b=$("body-"+p.id),btn=document.querySelector('.rail-btn[data-id="'+p.id+'"]');
  var empty=!b||(!b.textContent.replace(/\s+/g,"")&&!b.querySelector("input,button,canvas,svg,img,select"));KX_HIDDEN[p.id]=empty;if(btn)btn.style.display=empty?"none":"";if(empty&&S.ui.pane===p.id)S.ui.pane="kit";});
 var ct=$("ct-kit");if(ct)ct.textContent=kxAll().length;
 var bar=$("bar");if(bar)document.documentElement.style.setProperty("--barH",(bar.offsetHeight||0)+"px");}

/* ---------- SEARCH (Ctrl K): every ability by name, effect and cost, then the rest of the sheet ---------- */
function buildIndex(){IDX=[];
 kxAll().forEach(function(x){var tx=kxPlain(x.a.text);IDX.push({ab:1,key:x.key,p:"kit",pn:"Kit",t:x.a.n,k:x.a.k,src:x.src,sec:x.sec.title,cost:x.a.cost||"",x:tx,hay:kxHay(x.sec,x.a,x.src)});});
 document.querySelectorAll(".pane").forEach(function(p){var pid=p.id.replace("pane-",""),pn=p.getAttribute("data-name");if(pid==="kit")return;
  p.querySelectorAll("section").forEach(function(sec){var h=sec.querySelector("h2");if(!h)return;if(!sec.id)sec.id="s"+Math.random().toString(36).slice(2,8);
   var t=(h.childNodes[0].nodeValue||h.textContent).trim(),x=sec.textContent.replace(/\s+/g," ").slice(0,400);IDX.push({p:pid,pn:pn,el:sec,t:t,x:x,hay:(t+" | "+pn+" | "+x).toLowerCase()});
   sec.querySelectorAll(".card h3,.dl dt,.slot .it,.rel .rn,.st-row .nm,.inf b,.lo-col summary span:first-child").forEach(function(el){var t2=(el.childNodes[0]&&el.childNodes[0].nodeValue||el.textContent||"").trim();if(!t2||t2.length>60)return;
    var x2=(el.parentNode.textContent||"").replace(/\s+/g," ").slice(0,240);IDX.push({p:pid,pn:pn,el:el.closest(".card,.dl div,.slot,.rel,.st-row,.inf,details")||el,t:t2,x:x2,hay:(t2+" | "+pn+" | "+x2).toLowerCase()});});});});}
function palScore(e,toks){var n=e.t.toLowerCase(),s=0,full=toks.join(" ");if(n===full)s+=80;else if(n.indexOf(full)===0)s+=40;
 toks.forEach(function(t){if(n.indexOf(t)===0)s+=25;else if(new RegExp("(^|[^a-z])"+escRe(t)).test(n))s+=18;else if(n.indexOf(t)>=0)s+=10;else if(String(e.sec||e.pn||"").toLowerCase().indexOf(t)>=0)s+=4;else s+=1;});return s+(e.ab?3:0);}
function palSearch(q){PAL_TOKS=kxTokens(q);palHits=[];
 if(!PAL_TOKS.length){var pin=IDX.filter(function(e){return e.ab&&S.kitPin[e.key];});palHits=pin.concat(IDX.filter(function(e){return !e.ab;})).slice(0,40);}
 else{IDX.forEach(function(e){if(kxHit(PAL_TOKS,e.hay)){e.sc=palScore(e,PAL_TOKS);palHits.push(e);}});palHits.sort(function(a,b){return b.sc-a.sc;});palHits=palHits.slice(0,60);}
 palSel=0;drawPal();}
function palHl(s,toks){var h=esc(s);if(!toks.length)return h;return h.replace(new RegExp("("+kxAllVar(toks).map(function(t){return escRe(esc(t));}).join("|")+")","gi"),"<mark>$1</mark>");}
function palSnip(x,toks){x=String(x||"");var lo=x.toLowerCase(),i=-1;kxAllVar(toks).forEach(function(t){var j=lo.indexOf(t);if(j>=0&&(i<0||j<i))i=j;});if(i<0)return x.slice(0,150)+(x.length>150?"…":"");var a=Math.max(0,i-50);return (a?"…":"")+x.slice(a,a+170)+(a+170<x.length?"…":"");}
function drawPal(){var res=$("palRes");res.innerHTML="";if(!palHits.length){res.innerHTML='<button disabled style="color:var(--dimmer)">Nothing on the sheet matches that. Try fewer or shorter words.</button>';return;}
 var lastAb=null;palHits.forEach(function(e,i){var b=document.createElement("button");if(i===palSel)b.className="sel";
  b.innerHTML='<span class="k">'+(e.ab?'<span class="tag k-'+esc(e.k)+'">'+esc(KNAME[e.k]||e.k)+'</span> '+esc(SRCN[e.src]||"")+' · '+esc(e.sec):esc(e.pn))+'</span><b>'+palHl(e.t,PAL_TOKS)+'</b>'+(e.cost?' <span class="tag gold">'+esc(e.cost)+'</span>':'')+'<br><span class="pal-snip">'+palHl(palSnip(e.x,PAL_TOKS),PAL_TOKS)+'</span>';
  b.addEventListener("click",function(){jump(e);});res.appendChild(b);});
 var sel=res.querySelector(".sel");if(sel&&sel.scrollIntoView)sel.scrollIntoView({block:"nearest"});}
function jump(e){palClose();
 if(e.ab){S.ui.kitKind="all";S.ui.kitSrc="all";S.ui.kitQ="";S.ui.pane="kit";save();renderAll();window.scrollTo(0,0);
  setTimeout(function(){var el=null;document.querySelectorAll(".kx-ab").forEach(function(x){if(!el&&x.getAttribute("data-key")===e.key)el=x;});if(!el)return;el.classList.add("open");el.scrollIntoView({block:"center"});el.classList.remove("hit");void el.offsetWidth;el.classList.add("hit");},40);return;}
 showPane(e.p);S.ui.pane=e.p;save();setTimeout(function(){if(e.el.tagName==="DETAILS")e.el.open=true;e.el.scrollIntoView({block:"center"});e.el.classList.remove("hit");void e.el.offsetWidth;e.el.classList.add("hit");},40);}

function uiTurnEnd(parts){(C.streaks||[]).forEach(function(z){var t=S.streak&&S.streak[z.id];if(z.resetEndTurn&&t&&num(t.n)){t.n=0;parts.push(z.name+" streak resets");}});}

/* ===================== TURN STRUCTURE: start combat · start turn · end turn · end round ===================== */
/* Start turn: Dynamic Reactions refresh (Guide), TL generation, status start-of-turn damage and save reminders, sheet start-of-turn triggers.
   End turn: once-per-turn resets and the sheet's end-of-turn effects.
   End round: action, bonus action and attacks refill, transformation upkeep, effect and status durations, morale drift, Linked Support refresh, round +1. */
function phase(){if(!S.ph||num(S.ph.r)!==num(S.round))S.ph={r:S.round,st:false,en:false};return S.ph;}
function stStartTurn(parts,d){var mine=(S.status||[]).concat(DMS||[]),tot=0,rem=[];
 mine.forEach(function(x){if(x.frz)return;var dt=null;try{dt=stDot(x,d.hpMax);}catch(e){}if(dt&&num(dt.v)>0){tot+=num(dt.v);parts.push(x.n+" "+dt.v+" ("+dt.txt+")");}
  var df=stDefOf(x)||{};(df.fx||[]).forEach(function(f){if(/start of (each|your|its|his|her) turn/i.test(f)&&!/damage at the start/i.test(f))rem.push(x.n+": "+String(f).replace(/<[^>]+>/g,""));});});
 if(tot>0)takeDamage(tot,false);
 if(moraleTier(S.mor.cur)===0)rem.push("Broken morale: WIS save, or spend movement moving away from enemies");
 return rem;}
function startTurn(auto){var P=phase();if(P.st&&!auto){flash("This turn already started. End turn, then End round.");return false;}
 var parts=[],d=compute();P.st=true;P.en=false;
 syncEco(d);if(S.blk){S.blk.r=0;S.blk.crit=false;S.blk.on=false;}
 if(S.monk){S.monk.fl=0;S.monk.flMax=0;}if(S.eco.fl&&monkLevel()>0)S.eco.fl.left=0;
 if(C.tx&&S.tx.on&&!S.tx.burning){var u=upkeep(d);if(u.gain){S.tl.cur=num(S.tl.cur)+u.gain;parts.push("+"+u.gain+" TL");afterTL();}}
 var rem=stStartTurn(parts,d);
 if(C.hooks&&C.hooks.startTurn)try{C.hooks.startTurn(api,parts);}catch(e){if(window.console)console.error(e);}
 logline("Start of turn"+(auto?" (auto)":"")+(parts.length?": "+parts.join(", "):""));
 if(rem.length){logline("Start-of-turn checks: "+rem.join(" · "));S.ui.turnRem=rem;}else S.ui.turnRem=[];
 if(!auto)flash(parts.length||rem.length?"Start of turn: "+parts.concat(rem.map(function(r){return r.split(":")[0]+" check";})).join(" · "):"Turn started");return true;}
function endTurn(){var P=phase();if(P.en){flash("Turn already ended. Press End round when the round is over.");return false;}if(!P.st)startTurn(true);
 var parts=[];P.en=true;S.ui.turnRem=[];
 if(C.hooks&&C.hooks.endTurn)C.hooks.endTurn(api,parts);
 try{uiTurnEnd(parts);}catch(e){}
 tlOverflow(parts);
 S.infUsed=0;S.porterUse={};S.items.forEach(function(it){delete it.hand;});
 logline("End of turn"+(parts.length?": "+parts.join(", "):""));return true;}
function endRound(){var P=phase(),parts=[],d=compute();if(P.st&&!P.en)endTurn();
 if(C.tx&&S.tx.on){var u=upkeep(d);
  if(S.tx.burning){S.hp.burn=num(S.hp.burn)+u.cost;parts.push(u.cost+" max HP burned");var d2=compute();S.hp.cur=Math.min(num(S.hp.cur),d2.hpCeil);
   if(d2.hpMax<=0){S.dead=true;parts.push("max HP reached 0. She dies");}}
  else if(u.cost){S.tl.cur=Math.max(0,num(S.tl.cur)-u.cost);parts.push("−"+u.cost+" TL upkeep");}
  afterTL();}
 if(C.hooks&&C.hooks.endRound)try{C.hooks.endRound(api,parts);}catch(e){if(window.console)console.error(e);}
 var keep=[];S.effects.forEach(function(e){if(num(e.rounds)>0){e.rounds--;if(e.rounds<=0){parts.push(e.name+(e.target&&e.target!=="self"?" on "+e.target:"")+" ended");return;}}keep.push(e);});S.effects=keep;statusTick(parts);
 moraleEndRound(parts);
 syncEco(compute());for(var k in S.eco){if(k==="fl")continue;S.eco[k].left=S.eco[k].max;}if(S.eco.rx)parts.push("Dynamic Reactions refreshed");
 linkRefresh("");
 if(!P.st)parts.unshift("no turn taken");
 S.round++;S.ph={r:S.round,st:false,en:false};logline("End of round"+(parts.length?": "+parts.join(", "):""));return true;}
function phaseHtml(){var P=phase(),nx=!P.st?"startturn":!P.en?"endturn":"endround";
 function b(a,t,ti){return '<button class="btn'+(nx===a?' pri':'')+'" data-a="'+a+'" title="'+ti+'">'+t+'</button>';}
 return '<span class="seg">'+b("startturn","Start turn","Dynamic Reactions refresh, TL generation, start-of-turn status damage and checks")+b("endturn","End turn","Your end-of-turn effects and once-per-turn resets")+b("endround","End round","Action, bonus action and attacks refill; upkeep, durations and morale drift tick; next round")+'</span>';}
function turnRemHtml(){var R=S.ui.turnRem||[];if(!R.length)return "";var P=phase();if(!P.st||P.en)return "";
 return '<div class="turnrem"><b>Start-of-turn checks</b>'+R.map(function(r){return '<div>'+esc(r)+'</div>';}).join("")+'</div>';}
/* Overflow TL: the Guide says TL pushed past max becomes Overflow TL and deals true damage equal to the overflow, in steps of 10. The sheet holds it above max until the end of your turn (so it shows and can still be spent), then resolves it. */
function tlOverDmg(o){return Math.floor(Math.max(0,num(o))/10)*10;}
function tlOverflow(parts){if(C.tl===false)return;var d=compute(),o=num(S.tl.cur)-d.tlMax;if(o<=0)return;var dmg=tlOverDmg(o);S.tl.cur=d.tlMax;
 if(dmg>0){S.hp.cur=Math.max(0,num(S.hp.cur)-dmg);parts.push("Overflow TL +"+o+": "+dmg+" true damage");}else parts.push("Overflow TL +"+o+" faded (under 10)");afterTL();}
function tlClampRest(){if(C.tl===false)return;var d=compute();if(num(S.tl.cur)>d.tlMax)S.tl.cur=d.tlMax;}

/* ===================== DM CONSOLE COMMANDS (mass HP & morale) ===================== */
/* The DM console can take back what it sent. Each command's effect is kept as a patch, so undoing it only gives back
   what that command changed: numbers move back by the same amount, whatever happened to them since. */
function dmRun(c){if(!S.cmdLog||typeof S.cmdLog!=="object")S.cmdLog={};
 if(c.kind==="undo"){var L=S.cmdLog[c.ref];if(S.cmdDone.indexOf(c.ref)<0){S.cmdDone.push(c.ref);return;}
  if(L&&!L.off){dmBack(JSON.parse(L.d));delete S.cmdLog[c.ref];logline("DM took back: "+(c.note||"a change"));flash("DM took back: "+(c.note||"a change"));}return;}
 var pre=JSON.parse(histSnap());dmCmd(c);var d=histDiff(pre,JSON.parse(histSnap()),[],[]).filter(function(x){return x.p[0]!=="log";});
 S.cmdLog[c.id]={d:JSON.stringify(d),at:Date.now()};var k=Object.keys(S.cmdLog);if(k.length>40)k.sort(function(a,b){return num(S.cmdLog[a].at)-num(S.cmdLog[b].at);}).slice(0,k.length-40).forEach(function(x){delete S.cmdLog[x];});}
function dmBack(d){d.forEach(function(c){var o=S,i;for(i=0;i<c.p.length-1;i++){o=histStep(o,c.p[i]);if(o==null)return;}var k=c.p[c.p.length-1];if(histObj(k))return;
 if(typeof c.a==="number"&&typeof c.b==="number")o[k]=Math.max(0,num(o[k])+c.b-c.a);
 else if(JSON.stringify(o[k])===JSON.stringify(c.a)){if(c.b===undefined)delete o[k];else o[k]=clone(c.b);}});}
function dmCmd(c){var v=num(c.v),src=c.note?" ("+c.note+")":"",d=compute();
 if(c.kind==="tpts"){var T=trS();T.pts=Math.max(0,num(T.pts)+v);trLog("DM: "+sgn(v)+" upgrade point"+(Math.abs(v)===1?"":"s")+src);flash("DM: "+sgn(v)+" upgrade point"+(Math.abs(v)===1?"":"s")+src);return;}
 if(c.kind==="tmat"){var T3=trS(),cu=c.cur||"Tarnite";T3.mat[cu]=Math.max(0,num(T3.mat[cu])+v);trLog("DM: "+sgn(v)+" "+cu+src);flash("DM: "+sgn(v)+" "+cu+src);return;}
 if(c.kind==="dmg"){if(v>0){logline("DM: "+v+" damage"+src+(c.half?" · half":""));takeDamage(v,false);}}
 else if(c.kind==="adr"){if(v>0){logline("DM: "+v+" damage from an attack"+src+(c.half?" · half":""));uiIncoming(v,true);}}
 else if(c.kind==="pct"){var n=Math.floor(num(d.hpMax)*v/100);if(n>0){logline("DM: "+v+"% max HP = "+n+src);takeDamage(n,false);}}
 else if(c.kind==="heal"){if(v>0){heal(v);logline("DM: healed "+v+src);}}
 else if(c.kind==="temp"){if(v>num(S.hp.temp)){S.hp.temp=v;logline("DM: temp HP "+v+src);}}
 else if(c.kind==="mor"){moraleChange(v,!!c.cap);logline("DM: morale "+sgn(v)+src);}
 flash("DM: "+(c.kind==="mor"?"morale "+sgn(v):c.kind==="heal"?"heal "+v:c.kind==="temp"?"temp HP "+v:c.kind==="pct"?v+"% max HP":v+" damage")+src);}
/* ===================== UPGRADE TREES · shared model and rules (sheets, DM builder, reference page) =====================
   A character tree has an Overall track and two Builds. Builds have rungs; taking a node on rung N in one build locks the
   other build's node on rung N. A rung opens at a level, after enough points in Overall, and after any pick on the rung before
   it (either build, so hybrids work). Taking every rung of one build activates that build's capstone.
   An equipment tree has branches of nodes paid for in a material (Tarnite by default). */
var TR_KINDS=[["passive","Passive"],["action","Action"],["bonus","Bonus action"],["reaction","Reaction"],["attack","Attack"],["free","Free"]];
var TR_MODS=[["ac","AC"],["speed","Speed"],["hp","Max HP"],["tl","Max TL"],["init","Initiative"]];
function trNum(v,d){var n=parseFloat(v);return isNaN(n)?(d||0):n;}
function trDefRungs(){return [{lvl:0,ov:0,cost:1},{lvl:0,ov:2,cost:2},{lvl:15,ov:5,cost:3},{lvl:20,ov:9,cost:4}];}
function trNorm(t){t=t||{};t.kind=t.kind==="equip"?"equip":"char";t.name=t.name||"Untitled tree";t.owner=t.owner||"";
 if(!Array.isArray(t.nodes))t.nodes=[];
 if(t.kind==="char"){if(!Array.isArray(t.cols)||t.cols.length<3)t.cols=[{id:"ov",name:"Overall",role:"overall",desc:""},{id:"a",name:"Build A",role:"build",desc:""},{id:"b",name:"Build B",role:"build",desc:""}];
  if(!Array.isArray(t.rungs)||!t.rungs.length)t.rungs=trDefRungs();t.caps=t.caps||{};t.cur="pts";}
 else{if(!Array.isArray(t.cols))t.cols=[];t.cols.forEach(function(c){c.role="branch";});t.cur=t.cur||"Tarnite";}
 t.nodes.forEach(function(n){if(!n.id)n.id="n"+Math.random().toString(36).slice(2,8);n.k=n.k||"passive";n.ranks=Math.max(1,trNum(n.ranks,1));if(!Array.isArray(n.req))n.req=[];n.mods=n.mods||{};});
 return t;}
function trCol(t,id){return t.cols.filter(function(c){return c.id===id;})[0]||null;}
function trBuilds(t){return t.cols.filter(function(c){return c.role==="build";});}
function trNode(t,id){return t.nodes.filter(function(n){return n.id===id;})[0]||null;}
function trColNodes(t,cid){return t.nodes.filter(function(n){return n.col===cid;});}
function trRungNode(t,cid,r){return t.nodes.filter(function(n){return n.col===cid&&trNum(n.rung)===r;})[0]||null;}
function trIsBuild(t,n){var c=trCol(t,n.col);return t.kind==="char"&&c&&c.role==="build";}
function trCost(t,n){if(trIsBuild(t,n)){var r=t.rungs[trNum(n.rung)-1];return r?trNum(r.cost):0;}return trNum(n.cost,1);}
/* cost of rank k (1-based): rank 1 is the node's cost; extra ranks use n.rc when set, else 1 point on a build rung, else the node's cost */
function trRankCost(t,n,k){if(k<=1)return trCost(t,n);if(n.rc!==undefined&&n.rc!==null&&n.rc!=="")return trNum(n.rc);return trIsBuild(t,n)?1:trCost(t,n);}
function trSpentOn(t,n,rk){var s=0;for(var k=1;k<=rk;k++)s+=trRankCost(t,n,k);return s;}
function trCur(t,n){return t.kind==="char"?"pts":(n&&n.cur)||t.cur||"Tarnite";}
function trRank(own,id){return trNum((own||{})[id]);}
function trOvSpent(t,own){var s=0;t.nodes.forEach(function(n){var c=trCol(t,n.col);if(c&&c.role==="overall")s+=trSpentOn(t,n,trRank(own,n.id));});return s;}
function trSpent(t,own){var s=0;t.nodes.forEach(function(n){s+=trSpentOn(t,n,trRank(own,n.id));});return s;}
function trPartner(t,n){if(!trIsBuild(t,n))return null;var o=trBuilds(t).filter(function(c){return c.id!==n.col;})[0];return o?trRungNode(t,o.id,trNum(n.rung)):null;}
function trRungTaken(t,own,r){return trBuilds(t).some(function(c){var x=trRungNode(t,c.id,r);return x&&trRank(own,x.id)>0;});}
/* ctx: {lvl, have} → {ok, why, state: owned|open|locked|gated|hidden|poor} */
function trCheck(t,own,n,ctx){ctx=ctx||{};var rk=trRank(own,n.id),cost=trRankCost(t,n,rk+1);
 if(n.hidden)return {ok:false,state:"hidden",why:"Not revealed yet"};
 if(rk>=n.ranks)return {ok:false,state:"owned",why:n.ranks>1?"All "+n.ranks+" ranks taken":"Taken"};
 if(trIsBuild(t,n)){var p=trPartner(t,n),r=trNum(n.rung),R=t.rungs[r-1]||{};
  if(p&&trRank(own,p.id)>0)return {ok:false,state:"locked",why:"Locked: "+(p.n||"the other build")+" took rung "+r};
  if(trNum(ctx.lvl)<trNum(R.lvl))return {ok:false,state:"gated",why:"Needs level "+R.lvl};
  var ov=trOvSpent(t,own);if(ov<trNum(R.ov))return {ok:false,state:"gated",why:"Needs "+R.ov+" points in "+((t.cols[0]||{}).name||"Overall")+" ("+ov+" so far)"};
  if(r>1&&!trRungTaken(t,own,r-1))return {ok:false,state:"gated",why:"Needs a rung "+(r-1)+" pick first (either build)"};}
 else{var miss=n.req.map(function(id){return trNode(t,id);}).filter(function(x){return x&&trRank(own,x.id)<1;});
  if(miss.length)return {ok:false,state:"gated",why:"Needs "+miss.map(function(x){return x.hidden?"???":x.n;}).join(", ")};
  if(n.lvl&&trNum(ctx.lvl)<trNum(n.lvl))return {ok:false,state:"gated",why:"Needs level "+n.lvl};}
 if(trNum(ctx.have)<cost)return {ok:false,state:"poor",why:"Needs "+cost+" "+(t.kind==="char"?"point"+(cost===1?"":"s"):trCur(t,n))};
 return {ok:true,state:"open",why:"Costs "+cost+" "+(t.kind==="char"?"point"+(cost===1?"":"s"):trCur(t,n))};}
function trCapOn(t,own,cid){if(t.kind!=="char"||!t.rungs.length)return false;for(var r=1;r<=t.rungs.length;r++){var x=trRungNode(t,cid,r);if(!x||trRank(own,x.id)<1)return false;}return true;}
function trMods(t,own){var m={};t.nodes.forEach(function(n){var rk=trRank(own,n.id);if(!rk)return;TR_MODS.forEach(function(k){var v=trNum((n.mods||{})[k[0]]);if(v)m[k[0]]=(m[k[0]]||0)+v*rk;});});
 trBuilds(t).forEach(function(c){var cp=t.caps[c.id];if(cp&&trCapOn(t,own,c.id))TR_MODS.forEach(function(k){var v=trNum((cp.mods||{})[k[0]]);if(v)m[k[0]]=(m[k[0]]||0)+v;});});return m;}
function trWhere(t,n){var c=trCol(t,n.col)||{};return trIsBuild(t,n)?(c.name||"Build")+" · rung "+n.rung:(c.name||"")+(t.kind==="equip"?" · "+trCost(t,n)+" "+trCur(t,n):"");}
/* What players may see: hidden nodes keep only their place and cost. */
function trPublic(t){var o=JSON.parse(JSON.stringify(trNorm(t)));
 o.nodes=o.nodes.map(function(n){return n.hidden?{id:n.id,col:n.col,rung:n.rung,cost:n.cost,ranks:n.ranks,rc:n.rc,req:n.req,hidden:true,cur:n.cur}:n;});
 Object.keys(o.caps||{}).forEach(function(k){if(o.caps[k]&&o.caps[k].hidden)o.caps[k]={hidden:true};});delete o.notes;return o;}
/* ---------- circle-node view (sheet, DM builder, reference page) ----------
   o: {mode:"sheet"|"dm"|"page", own, ctxFor(n)→{lvl,have}, sel, attr:"data-…", add:true (dm: + buttons)} */
function trEsc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function trIcon(n,mode){if(n.hidden&&mode!=="dm")return "?";if(n.icon)return String(n.icon).slice(0,3);var w=String(n.n||"").replace(/[^A-Za-z0-9 ]/g," ").trim().split(/\s+/).filter(Boolean);
 if(!w.length)return mode==="dm"?"·":"?";return (w.length>1?w[0][0]+w[1][0]:w[0].slice(0,2)).toUpperCase();}
function trState(t,n,o){if(o.mode==="dm")return n.hidden?"hidden":(n.n?"owned":"gated");if(o.mode==="page")return n.hidden?"hidden":"open";return trCheck(t,o.own||{},n,o.ctxFor?o.ctxFor(n):{}).state;}
function trDot(t,n,o,cap){var id=cap?"cap:"+cap:n.id,st,rk=cap?0:trRank(o.own,n.id),nm;
 if(cap){var on=o.mode==="sheet"&&trCapOn(t,o.own||{},cap);st=o.mode==="dm"?(n.hidden?"hidden":(n.n?"owned":"gated")):n.hidden&&o.mode!=="dm"?"hidden":on?"owned":(o.mode==="page"?"open":"gated");}else st=trState(t,n,o);
 nm=(n.hidden&&o.mode!=="dm")?"???":(n.n||(o.mode==="dm"?"(unnamed)":"?"));
 var cost=cap?"":(o.mode==="sheet"?(trRank(o.own,n.id)>=n.ranks?"✓":trRankCost(t,n,trRank(o.own,n.id)+1)):trCost(t,n));
 return '<div class="tvw"><button class="tvn tvs-'+st+(cap?' tvcap':'')+(rk?' tvhas':'')+(o.sel===id?' sel':'')+(o.mode==="dm"&&n.hidden?' tvdh':'')+'" '+o.attr+'="'+trEsc(id)+'" title="'+trEsc(nm)+'"><span class="tvi">'+trEsc(trIcon(n,o.mode))+'</span>'+
  (!cap&&n.ranks>1?'<span class="tvk">'+(o.mode==="sheet"?rk+'/':'×')+n.ranks+'</span>':'')+(cost!==""?'<span class="tvc">'+cost+'</span>':'')+'</button><div class="tvl">'+trEsc(nm)+'</div></div>';}
function trAddDot(o,key,lab){return o.add?'<div class="tvw"><button class="tvn tvadd" data-tadd="'+trEsc(key)+'" title="'+trEsc(lab)+'"><span class="tvi">+</span></button><div class="tvl">'+trEsc(lab)+'</div></div>':'<div class="tvw"><div class="tvn tvs-hidden tvempty"><span class="tvi">–</span></div><div class="tvl">empty</div></div>';}
function trViz(t,o){o.own=o.own||{};var h;
 if(t.kind==="char"){var ov=t.cols[0],B=trBuilds(t);
  h='<div class="tv"><div class="tv-ov"><div class="tv-h"><b>'+trEsc(ov.name)+'</b>'+(ov.desc?'<small>'+trEsc(ov.desc)+'</small>':'')+'</div><div class="tv-ovg">'+trColNodes(t,ov.id).map(function(n){return trDot(t,n,o);}).join("")+(o.add?trAddDot(o,ov.id,"add"):'')+'</div></div>';
  h+='<div class="tv-b"><div class="tv-row tv-bh">'+B.map(function(c,i){return (i?'<div class="tv-gate"></div>':'')+'<div class="tv-h tv-cell"><b>'+trEsc(c.name)+'</b>'+(c.desc?'<small>'+trEsc(c.desc)+'</small>':'')+'</div>';}).join("")+'</div>';
  t.rungs.forEach(function(R,i){var r=i+1,cells=B.map(function(c){var n=trRungNode(t,c.id,r),lit=n&&o.mode==="sheet"&&trRank(o.own,n.id)>0;return '<div class="tv-cell'+(lit?' lit':'')+'">'+(n?trDot(t,n,o):trAddDot(o,c.id+"|"+r,"rung "+r))+'</div>';});
   h+='<div class="tv-row">'+cells[0]+'<div class="tv-gate"><b>Rung '+r+'</b><span>'+[trNum(R.lvl)?"Lv "+R.lvl:"",trNum(R.ov)?R.ov+" "+trEsc(ov.name):"",trNum(R.cost)+" pt"].filter(Boolean).join(" · ")+'</span><i>or</i></div>'+(cells[1]||'')+'</div>';});
  var caps=B.map(function(c){var cp=t.caps[c.id]||{};var show=o.mode==="dm"||cp.n||cp.hidden;var lit=o.mode==="sheet"&&trCapOn(t,o.own,c.id);return '<div class="tv-cell'+(lit?' lit':'')+'">'+(show?trDot(t,cp,o,c.id):'')+'</div>';});
  h+='<div class="tv-row tv-caprow">'+caps[0]+'<div class="tv-gate"><b>Capstone</b><span>every rung of one build</span></div>'+(caps[1]||'')+'</div></div></div>';}
 else{h='<div class="tv tv-eqv">'+t.cols.map(function(c){var ns=trColNodes(t,c.id);return '<div class="tv-lane"><div class="tv-h"><b>'+trEsc(c.name)+'</b>'+(c.desc?'<small>'+trEsc(c.desc)+'</small>':'')+'</div>'+ns.map(function(n){var lit=o.mode==="sheet"&&trRank(o.own,n.id)>0;return '<div class="tv-cell'+(lit?' lit':'')+'">'+trDot(t,n,o)+'</div>';}).join("")+(o.add?'<div class="tv-cell">'+trAddDot(o,c.id,"add")+'</div>':'')+'</div>';}).join("")+'</div>';}
 return h;}
/* detail panel for a selected node ("cap:<build>" for a capstone); o as for trViz. Returns html (no buy button). */
function trDetail(t,id,o){var KN={};TR_KINDS.forEach(function(k){KN[k[0]]=k[1];});
 if(!id)return '<div class="tvd-empty">Tap a node to see what it does.</div><div class="tvd-leg"><span><i class="tvn tvs-owned"></i>taken</span><span><i class="tvn tvs-open"></i>available</span><span><i class="tvn tvs-gated"></i>not yet</span><span><i class="tvn tvs-locked"></i>locked</span><span><i class="tvn tvs-hidden"></i>not revealed</span></div>';
 var cap=id.indexOf("cap:")===0?id.slice(4):"",n=cap?(t.caps[cap]||{}):trNode(t,id);if(!n)return '<div class="tvd-empty">That node no longer exists.</div>';
 var hid=n.hidden&&o.mode!=="dm",col=trCol(t,cap||n.col)||{},h='<div class="tvd-top"><span class="tvd-ic tvn '+(cap?'tvcap ':'')+'tvs-'+(cap?(o.mode==="sheet"&&trCapOn(t,o.own||{},cap)?"owned":"open"):trState(t,n,o))+'"><span class="tvi">'+trEsc(trIcon(n,o.mode))+'</span></span><div><div class="tvd-n">'+(hid?"???":trEsc(n.n||"(unnamed)"))+'</div>';
 h+='<div class="tvd-m">'+(cap?"Capstone · every rung of "+trEsc(col.name):trEsc(trWhere(t,n)))+(hid?'':' · '+trEsc(KN[n.k]||n.k||""))+'</div></div></div>';
 if(!cap){var cost=trCost(t,n),xc=trRankCost(t,n,2),un=function(v){return t.kind==="char"?"point"+(v===1?"":"s"):trEsc(trCur(t,n));};
  h+='<div class="tvd-cost">'+(n.ranks>1?'Rank '+(o.mode==="sheet"?Math.min(n.ranks,trRank(o.own,n.id))+'/':'×')+n.ranks+' · ':'')+cost+' '+un(cost)+(n.ranks>1?(xc===cost?' per rank':' for rank 1, '+xc+' '+un(xc)+' per extra rank'):'')+'</div>';}
 if(hid)h+='<div class="tvd-t tvd-dim">Not revealed yet.</div>';
 else{if(n.text)h+='<div class="tvd-t">'+n.text+'</div>';if(n.dmg)h+='<div class="tvd-x">Damage '+trEsc(n.dmg)+'</div>';
  var ms=TR_MODS.filter(function(k){return trNum((n.mods||{})[k[0]]);}).map(function(k){return k[1]+" "+((trNum(n.mods[k[0]])>0?"+":"")+trNum(n.mods[k[0]]))+(n.ranks>1?" per rank":"");});if(ms.length)h+='<div class="tvd-x">'+trEsc(ms.join(" · "))+'</div>';}
 if(!cap){var req=(n.req||[]).map(function(r){var x=trNode(t,r);return x?((x.hidden&&o.mode!=="dm")?"???":x.n||"(unnamed)"):null;}).filter(Boolean);if(req.length)h+='<div class="tvd-r">Needs '+trEsc(req.join(", "))+'</div>';
  var p=trPartner(t,n);if(p)h+='<div class="tvd-r">Locks <b>'+trEsc((p.hidden&&o.mode!=="dm")?"???":(p.n||"(unnamed)"))+'</b> on rung '+n.rung+' when taken (and is locked by it).</div>';
  if(o.mode==="sheet"){var c=trCheck(t,o.own||{},n,o.ctxFor?o.ctxFor(n):{});h+='<div class="tvd-s tvd-'+c.state+'">'+trEsc(c.state==="open"?"Available · "+c.why:c.why)+'</div>';}}
 else if(o.mode==="sheet")h+='<div class="tvd-s tvd-'+(trCapOn(t,o.own||{},cap)?'owned">Active':'gated">Take every rung of '+trEsc(col.name)+' to unlock')+'</div>';
 return h;}

/* ===================== UPGRADES TAB · the character's upgrade tree and equipment trees ===================== */
var TRP=null;
/* Taken upgrades are locked: only the DM can refund, respec or correct points/materials. DM mode is unlocked on the sheet by
   proving the DM passphrase: it must decrypt the sealed tree draft the console saves (nothing secret lives in the sheet). */
var TRDM=false;
function trB64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
/* DM_CHECK is a small blob sealed with the same passphrase as the sealed DM pages; decrypting it proves the DM passphrase.
   Works offline. The older tree-draft check is kept as a fallback for a passphrase that only opens that draft. */
var DM_CHECK={"v":1,"iter":600000,"salt":"d2vYbVK+lvFUk5mUIxtFSw==","iv":"JPUfRgnOSPxRwBnw","ct":"pkU3v7yU2RG+ppBIVy5hvuQXpTsLE872JBPHNlU2"};
function dmPassOk(pass,P){var enc=new TextEncoder();return crypto.subtle.importKey("raw",enc.encode(pass),"PBKDF2",false,["deriveKey"]).then(function(k){return crypto.subtle.deriveKey({name:"PBKDF2",salt:trB64(P.salt),iterations:P.iter||300000,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["decrypt"]);})
 .then(function(key){return crypto.subtle.decrypt({name:"AES-GCM",iv:trB64(P.iv)},key,trB64(P.ct));});}
function dmPassCheck(pass){return dmPassOk(pass,DM_CHECK).catch(function(){
 if(!window.firebase||!firebase.apps||!firebase.apps.length)return Promise.reject();
 return firebase.firestore().collection("campaigns").doc(window.CAMPAIGN_ID||"astrology-club").collection("shared").doc("treesDraft").get().then(function(snap){var doc=snap&&snap.exists?snap.data():null;if(!doc||!doc.ct||!doc.salt)return Promise.reject();return dmPassOk(pass,doc);});});}
function trDmUnlock(){if(TRDM){TRDM=false;flash("DM mode off: upgrades and infusions locked again");renderAll();return;}
 if(!window.crypto||!crypto.subtle){flash("This browser can't check the DM passphrase");return;}
 function ok(pass){TRDM=true;try{localStorage.setItem("covenant-dm-pass",pass);}catch(e){}flash("DM mode: upgrades and infusions can be changed");renderAll();}
 function ask(){var pass=window.prompt("DM passphrase");if(!pass)return;dmPassCheck(pass).then(function(){ok(pass);},function(){flash("That isn't the DM passphrase");});}
 var saved=null;try{saved=localStorage.getItem("covenant-dm-pass");}catch(e){}
 if(saved)dmPassCheck(saved).then(function(){ok(saved);},ask);else ask();}
/* published trees: {trees:{id:tree}, order:[]} from campaigns/{id}/shared/trees */
function trS(){if(!S.tree||typeof S.tree!=="object")S.tree={};var T=S.tree;if(T.pts==null)T.pts=0;if(!T.own||typeof T.own!=="object")T.own={};if(!T.mat||typeof T.mat!=="object")T.mat={};if(!Array.isArray(T.log))T.log=[];return T;}
function trMine(){if(!TRP||!TRP.trees)return [];var ids=Array.isArray(TRP.order)?TRP.order.slice():[];Object.keys(TRP.trees).forEach(function(k){if(ids.indexOf(k)<0)ids.push(k);});
 return ids.map(function(k){var t=TRP.trees[k];if(!t)return null;t.id=t.id||k;return trNorm(t);}).filter(function(t){return t&&t.owner===C.id;});}
function trOwn(t){var T=trS();if(!T.own[t.id]||typeof T.own[t.id]!=="object"){T.own[t.id]={};
  /* first sight of a tree that replaces a Kit tick-list: carry the ticks over for free */
  if(t.replaces&&S.kitOwn)t.nodes.forEach(function(n){if(n.n&&S.kitOwn[t.replaces+":"+n.n])T.own[t.id][n.id]=1;});}return T.own[t.id];}
function trCharTrees(){return trMine().filter(function(t){return t.kind==="char";});}
function trPtsSpent(){var s=0;trCharTrees().forEach(function(t){s+=trSpent(t,trOwn(t));});return s;}
/* Starting points (the campaign was already underway): 6 per character, Dylan 8 (C.treeStart). They live in S.tree.pts with every DM award, so the DM console sees the same total. trStartTopUp runs once per save: if the DM already sent them, nothing changes; if not, it tops the total up to the starting number. Level-ups never change it. */
function trStart(){return C.charTree===false?0:(C.treeStart!=null?num(C.treeStart):6);}
function trStartTopUp(){if(C.charTree===false)return 0;var T=trS();if(T.startDone)return 0;T.startDone=1;var st=trStart(),add=Math.max(0,st-num(T.pts));if(add){T.pts=st;T.log.push(new Date().toLocaleDateString()+" · Starting points: total set to "+st);}return add;}
function trEarned(d){return num(trS().pts);}
function trPtsLeft(){return trEarned()-trPtsSpent();}
function trLvl(d){d=d||compute();return num(d.level);}
function trHave(t,n){return t.kind==="char"?trPtsLeft():num(trS().mat[trCur(t,n)]);}
function trLog(m){var T=trS();T.log.push(new Date().toLocaleDateString()+" · "+m);T.log=T.log.slice(-60);logline(m);}
/* rank of an owned upgrade-tree node by name (0 if not owned); kit code uses it for upgrades that change a mechanic */
window.trRankOf=function(nm){var r=0,q=String(nm||"").toLowerCase();try{trMine().forEach(function(t){var o=trOwn(t);t.nodes.forEach(function(n){if(String(n.n||"").toLowerCase()===q)r=Math.max(r,trRank(o,n.id));});});}catch(e){}return r;};
function trAllMods(){var m={};trMine().forEach(function(t){var x=trMods(t,trOwn(t));for(var k in x)m[k]=(m[k]||0)+x[k];});return m;}
/* Kit: owned nodes and active capstones, one section per tree */
function trKitSections(){var out=[];trMine().forEach(function(t){var own=trOwn(t),items=[];
  t.nodes.forEach(function(n){var rk=trRank(own,n.id);if(!rk||n.hidden)return;items.push({n:n.n||"Upgrade",k:n.k||"passive",dmg:n.dmg||"",cost:n.ranks>1?"rank "+rk+"/"+n.ranks:"",req:trWhere(t,n),text:n.text||"",eqNoPin:0});});
  trBuilds(t).forEach(function(c){var cp=t.caps[c.id];if(cp&&cp.n&&!cp.hidden&&trCapOn(t,own,c.id))items.push({n:cp.n,k:cp.k||"passive",dmg:cp.dmg||"",req:c.name+" · capstone",text:cp.text||""});});
  if(items.length)out.push({id:"tree-"+t.id,title:t.name,sub:t.kind==="char"?"upgrade tree":"equipment upgrades",items:items,tree:true});});return out;}
/* ---------- render: circle nodes + details panel ---------- */
function trVizOpts(t,d){var own=trOwn(t),lv=trLvl(d);S.ui.trSel=S.ui.trSel||{};
 return {mode:"sheet",own:own,attr:'data-a="trsel" data-id',sel:S.ui.trSel[t.id]||"",ctxFor:function(n){return {lvl:lv,have:trHave(t,n)};}};}
function trTreeHtml(t,d){var o=trVizOpts(t,d),own=o.own,sel=o.sel,n=sel&&sel.indexOf("cap:")!==0?trNode(t,sel):null;
 var sub=t.kind==="char"?trOvSpent(t,own)+' in '+esc(t.cols[0].name)+' · '+trSpent(t,own)+' spent':'equipment · '+esc(t.cur);
 var det=trDetail(t,sel,o);
 if(n){var c=trCheck(t,own,n,o.ctxFor(n)),rk=trRank(own,n.id);if(c.ok)det+='<button class="btn pri" style="margin-top:10px;width:100%" data-a="trbuy" data-id="'+esc(t.id+"|"+n.id)+'">'+(rk?'Rank up to '+(rk+1)+'/'+n.ranks:'Take'+(n.ranks>1?' rank 1/'+n.ranks:''))+' · '+trRankCost(t,n,rk+1)+' '+(t.kind==="char"?"pt":esc(trCur(t,n)))+'</button>';}
 /* the viz uses attr 'data-a="trsel" data-id' so each node posts tree|node */
 if(n&&TRDM&&trRank(own,n.id))det+='<button class="btn sm dgr" style="margin-top:8px;width:100%" data-a="trrefund" data-id="'+esc(t.id+"|"+n.id)+'">DM: refund one rank</button>';
 var viz=trViz(t,o).replace(/data-a="trsel" data-id="([^"]*)"/g,function(m,id){return 'data-a="trsel" data-id="'+esc(t.id)+'|'+id+'"';});
 return '<section class="trw" id="tr-'+esc(t.id)+'"><h2>'+esc(t.name)+' <span class="sub2">'+sub+'</span></h2>'+(t.desc?'<p class="sub">'+esc(t.desc)+'</p>':'')+
  '<div class="tvwrap"><div class="card tvcard">'+viz+'</div><aside class="tvdet">'+det+'</aside></div></section>';}
function trMats(){var T=trS(),cs=[];trMine().forEach(function(t){if(t.kind!=="equip")return;[t.cur].concat(t.nodes.map(function(n){return n.cur;})).forEach(function(c){if(c&&cs.indexOf(c)<0)cs.push(c);});});Object.keys(T.mat).forEach(function(c){if(cs.indexOf(c)<0)cs.push(c);});return cs;}
function renderTree(d){var b=$("body-tree"),btn=document.querySelector('.rail-btn[data-id="tree"]'),all=trMine(),mine=all.filter(function(t){return t.kind!=="char";}),chT=all.filter(function(t){return t.kind==="char";});
 if(btn)btn.style.display=all.length?"":"none";if(!b)return;var T=trS();
 if(!all.length){b.innerHTML='<div class="empty">No equipment upgrade tree has been published for '+esc(C.name||"this character")+' yet.</div>';return;}
 var h='';
 if(mine.length){h+='<section id="trhead"><div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px">';
  var ms=trMats();if(ms.length)h+='<div class="row">'+ms.map(function(c){return '<span class="lbl" style="margin:0">'+esc(c)+'</span><span class="cz" style="font-size:20px">'+num(T.mat[c])+'</span>'+(TRDM?'<button class="btn sm" data-a="trmat" data-id="'+esc(c)+'" data-n="-1">−</button><button class="btn sm" data-a="trmat" data-id="'+esc(c)+'" data-n="1">+</button>':'');}).join("")+'</div>';
  h+='<div class="row"><button class="btn sm'+(TRDM?' pri':'')+'" data-a="trdm" title="Taken upgrades are locked. The DM unlocks changes with the DM passphrase.">'+(TRDM?'DM mode on · lock again':'🔒 DM: change upgrades')+'</button></div>';
  h+='</div><p class="sub" style="margin:8px 0 0">Equipment upgrades spend their material. <b>Taken upgrades are locked</b>: only the DM can refund or change them.</p></div></section>';}
 chT.forEach(function(t){h+=trFoundryRanksHtml(t);});
 mine.forEach(function(t){h+=trTreeHtml(t,d);});
 if(mine.length&&T.log.length)h+='<section><h2>Upgrade log</h2><div class="card">'+T.log.slice(-12).reverse().map(function(x){return '<div class="sub" style="margin:2px 0">'+esc(x)+'</div>';}).join("")+'</div></section>';
 b.innerHTML=h;}
/* Character upgrade trees moved to Foundry (Talents). The sheet only mirrors the ranks so kit mechanics and flat bonuses still apply. */
function trFoundryRanksHtml(t){var own=trOwn(t),cols={};(t.cols||[]).forEach(function(c){cols[c.id]=c.name;});
 var rows=t.nodes.filter(function(n){return !n.hidden;}).map(function(n){var rk=trRank(own,n.id),mx=Math.max(1,trNum(n.ranks,1)),o="";for(var i=0;i<=mx;i++)o+='<option value="'+i+'"'+(i===rk?' selected':'')+'>'+(i?i+' / '+mx:'—')+'</option>';
  return '<tr><td>'+esc(n.n||"Upgrade")+'</td><td class="sub">'+esc(cols[n.col]||"")+(n.rung?' · rung '+n.rung:'')+'</td><td class="n"><select class="sel" data-b="tree.own.'+esc(t.id)+'.'+esc(n.id)+'">'+o+'</select></td></tr>';}).join("");
 return '<section><h2>'+esc(t.name)+' <span class="sub2">character upgrades are spent in Foundry</span></h2><div class="card"><p class="sub" style="margin:0 0 8px">Spend upgrade points in Foundry (the Talents tree on the character). Copy the ranks you own here so this sheet\'s numbers and abilities match.</p><table><tr><th>Upgrade</th><th>Where</th><th class="n">Rank</th></tr>'+rows+'</table></div></section>';}
function trDraught(){return (S.items||[]).filter(function(it){return /regression/i.test(it.name||"")&&!/greater|full/i.test(it.name||"")&&num(it.qty,1)>0;})[0]||null;}
function trAct(a,el,d){var id=el.getAttribute("data-id"),n=num(el.getAttribute("data-n"));
 switch(a){
 case "trbuy":var p=String(id).split("|"),t=trMine().filter(function(x){return x.id===p[0];})[0];if(!t)return false;var nd=trNode(t,p[1]);if(!nd)return false;var own=trOwn(t),c=trCheck(t,own,nd,{lvl:trLvl(d),have:trHave(t,nd)});
  if(!c.ok){flash(c.why);return false;}var cost=trRankCost(t,nd,trRank(own,nd.id)+1);
  if(!TRDM&&!window.confirm("Take "+(nd.n||"this upgrade")+(nd.ranks>1?" (rank "+(trRank(own,nd.id)+1)+"/"+nd.ranks+")":"")+" for "+cost+" "+(t.kind==="char"?"point"+(cost===1?"":"s"):trCur(t,nd))+"?\n\nOnce taken it's locked: only the DM can change it."))return false;if(t.kind==="equip"){var T=trS(),cu=trCur(t,nd);T.mat[cu]=num(T.mat[cu])-cost;}
  own[nd.id]=trRank(own,nd.id)+1;trLog(t.name+": took "+(nd.n||"upgrade")+(nd.ranks>1?" (rank "+own[nd.id]+")":"")+" · −"+cost+" "+(t.kind==="char"?"pts":trCur(t,nd)));
  var pt=trPartner(t,nd);if(pt)trLog((pt.hidden?"???":pt.n||"Partner")+" is now locked");
  trBuilds(t).forEach(function(cb){var cp=t.caps[cb.id];if(cp&&(cp.n||cp.hidden)&&trCapOn(t,own,cb.id)&&!own["cap:"+cb.id]){own["cap:"+cb.id]=1;trLog(cb.name+" complete: capstone "+(cp.hidden?"unlocked":cp.n+" is active"));}});
  flash("Took "+(nd.n||"upgrade"));return true;
 case "trsel":var q=String(id).split("|");S.ui.trSel=S.ui.trSel||{};S.ui.trSel[q[0]]=S.ui.trSel[q[0]]===q[1]?"":q[1];renderAll();return false;
 case "trdm":trDmUnlock();return false;
 case "trrefund":if(!TRDM){flash("Only the DM can change a taken upgrade");return false;}var rp=String(id).split("|"),rt=trMine().filter(function(x){return x.id===rp[0];})[0];if(!rt)return false;var rn=trNode(rt,rp[1]),ro=trOwn(rt);if(!rn||!trRank(ro,rn.id))return false;
  if(rt.kind==="equip"){var RT=trS(),rc=trCur(rt,rn);RT.mat[rc]=num(RT.mat[rc])+trRankCost(rt,rn,trRank(ro,rn.id));}
  ro[rn.id]=trRank(ro,rn.id)-1;if(!ro[rn.id])delete ro[rn.id];trBuilds(rt).forEach(function(cb){if(ro["cap:"+cb.id]&&!trCapOn(rt,ro,cb.id))delete ro["cap:"+cb.id];});
  trLog(rt.name+": DM refunded "+(rn.n||"upgrade")+(ro[rn.id]?" to rank "+ro[rn.id]:""));flash("Refunded "+(rn.n||"upgrade"));return true;
 case "trpts":if(!TRDM){flash("Only the DM can correct points");return false;}trS().pts=Math.max(0,num(trS().pts)+n);trLog("Points "+sgn(n)+" (correction)");return true;
 case "trmat":if(!TRDM){flash("Only the DM can correct materials");return false;}var T2=trS();T2.mat[id]=Math.max(0,num(T2.mat[id])+n);trLog(id+" "+sgn(n));return true;
 case "trrespec":if(!TRDM){flash("Only the DM can respec");return false;}if(n===1){S.ui.trRespec=true;return true;}if(n===0){S.ui.trRespec=false;return true;}
  var dr=trDraught(),ref=trPtsSpent();trCharTrees().forEach(function(t){trS().own[t.id]={};});S.ui.trRespec=false;
  if(dr){dr.qty=num(dr.qty,1)-1;if(dr.qty<=0)S.items=S.items.filter(function(x){return x!==dr;});}
  trLog("Respec: "+ref+" points refunded"+(dr?" · drank "+dr.name:" · DM approved"));flash("Respec: "+ref+" points back");return true;}
 return null;}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
window.__sheet={get S(){return S;},compute:compute,endTurn:endTurn,startTurn:startTurn,endRound:endRound,act:act,renderAll:renderAll,takeDamage:takeDamage,moraleChange:moraleChange,equip:equip,declareInf:declareInf};
})();
