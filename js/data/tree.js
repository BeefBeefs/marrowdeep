/* Marrowdeep skill tree: ten regions fanned around the root, each drawn as an emblem out of its own nodes.
   Every row below is one node:
     key type u v max icon [xCost] | name | mods | links | flavour
   type   s small, n notable, a ability, k keystone, e endless
   u, v   position in the region's own frame: u outward from the root, v clockwise across it (1 unit = UNIT world px)
   mods   'stat +2' adds, 'stat 5%' is increased, 'stat x5' is more; separated by ';'
   links  keys in the same region, or region.key, or root
   Abilities put '=abilityId' in front of their mods. Costs, tiers and world positions are worked out at load. */
(function (root) {
  'use strict';
  const MD = root.MD;

  /* ---------- cost tuning ---------- */
  const TUNE = {
    first: 3.4,                 // marrow for a plain rank one step from the root
    perTier: 3.24,
    type: { small: 1, notable: 2.7, ability: 2.3, keystone: 9, endless: 6 },
    growth: tier => 1.43 + 0.02 * tier,   // small nodes: 1.45 near the root, 1.67 at the rim
    endlessGrowth: 1.6
  };
  const UNIT = 84, SWIRL = 0.007, MIN_GAP = 74;

  const REGIONS = {};
  const region = (id, name, color, icon, angle, desc, labelU, sigil, rows) => { REGIONS[id] = { id, name, color, icon, angle, desc, labelU, sigil, rows }; };

  region('blade', 'Blade', '#d8735a', 'sword', -91, 'Might, weapons and the direct approach.', 17.6, [
    { closed: 1, pts: [[7, -1.45], [13.3, -1.1], [15.2, 0], [13.3, 1.1], [7, 1.45]] },
    { closed: 1, smooth: 1, pts: [[5.75, 0], [5.8, -1.7], [6.5, -2.75], [7.2, -2.7], [6.95, -1.5], [6.95, 0], [6.95, 1.5], [7.2, 2.7], [6.5, 2.75], [5.8, 1.7]] },
    { pts: [[2.4, -0.55], [5.75, -0.5]] }, { pts: [[2.4, 0.55], [5.75, 0.5]] }, { pts: [[7.4, 0], [13.6, 0]] }
  ], `
start s 1.7 0 5 spade x0.9 | Sharpened spade | weaponDamage +1 | root
swing s 2.75 -0.5 5 slash | Practised swing | attackDamage 10% | start
might s 2.8 0.6 5 fist | Digging shoulders | might +2 | start
grip s 3.9 0.05 5 hand | Two-handed grip | physDamage 10% | swing might
edge s 3.95 -1.1 5 sword | Whetted edge | weaponDamage +1; bleedChance +1 | swing
heavy a 4 1.15 1 hammer | Heavy hand | =heavyblow; physDamage 10% | might | Lift with the knees. Drop with everything.
reach s 5.1 0 5 spear | Long reach | cleave +3; attackDamage 4% | grip
guard n 6.3 0 1 fist | Callus and spite | attackDamage x15; weaponDamage +3 | reach | Twenty years of holes. Nobody thanked you for one.
l1 s 6.3 -1.1 5 axe | Weight behind it | overkill +6; physDamage 5% | guard
l2 s 6.55 -2.1 3 target | Pick the big one | eliteDamage 10% | l1
l3 n 7.65 -2.45 1 burst | Waste nothing | overkill +25; killRage +2 | l2 | What is left over from one is a start on the next.
r1 s 6.3 1.1 5 cleave | Splitting stance | cleave +4 | guard
r2 s 6.55 2.1 5 doubleslash | Low sweep | attackSpeed 3%; cleave +2 | r1
r3 a 7.65 2.5 1 cleave | Threshing floor | =whirl; cleave +8 | r2 | Turn once. Count the feet afterwards.
el1 s 7.5 -0.98 5 sword | Honed iron | weaponDamage +2 | l1
el2 s 8.7 -1.05 5 skull | Throat height | executeAt +1; eliteDamage 4% | el1
el3 n 9.9 -1.1 1 axe | The short sentence | executeAt +5; allDamage x8 | el2 | Subject, verb, done.
el4 s 11.1 -1.05 5 arrowup | Better leverage | might +5 | el3
el5 s 12.3 -0.95 10 slash | Follow-through | physDamage 14% | el4
el6 n 13.4 -0.68 1 mace | Bone breaker | physDamage x18; stunChance +6; penetration +6 | el5 | They come apart along the usual lines.
er1 s 7.5 0.98 5 speed | Loose shoulders | attackSpeed 4% | r1
er2 s 8.7 1.05 5 doubleslash | Second helping | doubleStrike +2 | er1
er3 n 9.9 1.1 1 doubleslash | Twice to be sure | doubleStrike +10; attackDamage x8 | er2 | The first is for them. The second is for you.
er4 s 11.1 1.05 5 brokenshield | Seams and rivets | penetration +4 | er3
er5 s 12.3 0.95 10 sword | Temper line | attackDamage 14% | er4
er6 n 13.4 0.68 1 speed | No wasted motion | attackSpeed x12; comboDamage +1.5 | er5 | You have stopped winding up. You just arrive.
f1 s 7.95 0 5 blood | Blood groove | physDamage 8%; bleedPower 8% | guard
f2 s 9.3 0 6 burst | First impressions | openerDamage 12% | f1
f3 n 10.65 0 1 sword | Heirloom steel | weaponDamage +12; weaponDamage 20% | f2 | It has buried four owners. It is not sentimental.
f4 s 12 0 10 sword | Folded again | weaponDamage +4 | f3
tip n 14.55 0 1 target | The point of it all | allDamage x15; attackDamage x10 | el6 er6 f4 | The pointy end. You had it the wrong way round for years.
sl1 s 8.95 -2.35 5 crown | Aim for the crown | bossDamage 10% | l3
sl2 s 10.2 -2.35 5 brokenshield | Patient chipping | comboDamage +0.6 | sl1
sl3 n 11.5 -2.5 1 crown | A bill for the king | bossDamage x25; eliteDamage x15 | sl2 | Itemised, overdue, and delivered by hand.
sl4 a 12.8 -2.4 1 axe | One clean stroke | =headsman; executeAt +3 | sl3 | An honest trade, and the tips are good.
sl5 e 14.2 -2.25 9999 crown | Regicide by degrees | bossDamage x5 | sl4 | There is always another one with a hat.
sr1 s 8.95 2.4 5 skulls | Momentum | killRage +0.6 | r3
sr2 s 10.2 2.45 5 wolf | Kennel manners | vsBeast 12%; vsHeretic 12% | sr1
sr3 n 11.5 2.4 1 skulls | A good rhythm | killRage +4; cleave +15 | sr2 | Dig, tip, dig, tip.
sr4 a 12.8 2.45 1 wave | Loud opinion | =warcry; might +8 | sr3 | You have been told your voice carries.
sr5 n 14.15 2.3 1 fist | Hands like shovels | might x15; attackDamage x10 | sr4 | You no longer need the shovel. You keep it for company.
exec k 15.9 -1.05 1 skull | Executioner | ks_executioner +1; executeAt +4 | tip | No queue. No appeal. Next.
perfect k 15.9 1.05 1 sword | Perfect edge | ks_perfectEdge +1; critChance +10 | tip | Luck is for people with blunt knives.
forever e 17.1 0 9999 sword | The grindstone | attackDamage x5; weaponDamage +5 | tip | Round and round it goes. So do you.
hoof s 15.4 2.45 10 demon | Mind the horns | vsDemon 12%; vsUndead 8% | sr5
trophy n 16.6 2.85 1 demon | Something for the mantel | vsDemon x25; allDamage x8 | hoof | You do not own a mantel. This is why you need one.
owed n 15.45 -2.75 1 skulls | Paid in advance | killRage +4; overkill +35 | sl5 | They were going to die anyway. You are only early.
bridge s 5.1 1.72 4 shield | Shield shoulder | attackDamage 6%; armour 8% | heavy bulwark.slam
bridge2 n 10.7 3.5 1 anvil | Hammer and lid | armour x12; physDamage x12 | sr2 bulwark.ol4 | One hand for them. One hand for you.
`);

  region('bulwark', 'Bulwark', '#9fb0bd', 'shield', -55, 'Armour, blocks, thorns and staying upright.', 17.4, [
    { closed: 1, smooth: 1, pts: [[4.9, 0], [6.6, -1.75], [9, -2.8], [11.6, -3.1], [13.6, -3.05], [13.3, -1.4], [12.9, 0], [13.3, 1.4], [13.6, 3.05], [11.6, 3.1], [9, 2.8], [6.6, 1.75]] },
    { closed: 1, smooth: 1, pts: [[8.3, 0], [8.6, -0.7], [9.25, -0.95], [9.9, -0.7], [10.2, 0], [9.9, 0.7], [9.25, 0.95], [8.6, 0.7]] },
    { pts: [[5.6, 0], [8.3, 0]] }, { pts: [[10.2, 0], [12.5, 0]] }
  ], `
start s 1.7 0 5 chest | Padded coat | armour +4 | root
hide s 2.8 -0.52 5 heart | Thick hide | maxHp +8 | start
buckler s 2.8 0.55 5 shield | Coffin-lid buckler | block +3 | start
stance s 3.9 0 5 boots | Wide stance | armour +3; armour 12% | hide buckler
slam n 4.05 -1.12 1 spade | Tamp it down | attackDamage x12; stunChance +6 | hide | Firm, even strokes. Then once more for the look of it.
skin a 4.05 1.12 1 golem | Grave clay | =stoneskin; armour +8 | buckler | It dries fast and it does not itch until later.
point n 5.2 0 1 shield | Lid of good oak | armour x15; block +4 | stance | Meant to keep something in. Works both ways.
ol1 s 6.3 -1.08 5 chest | Riveted plate | armour +10 | point
ol2 s 7.6 -1.72 5 thorn | Hobnails outward | thorns +4 | ol1
ol3 n 9 -2.2 1 thorn | Poor company | thorns +15; thornsPct +15 | ol2 | People stopped hugging you some time ago.
ol4 s 10.4 -2.5 5 thorn | Bramble stitching | thornsPct +5; armour 6% | ol3
ol5 s 11.8 -2.62 10 thorn | Longer spikes | thorns 18% | ol4
ol6 n 13.1 -2.5 1 thorn | A fence with opinions | thorns x30; armour x10 | ol5 | Good fences make bad neighbours bleed.
or1 s 6.3 1.08 5 shield | Raised guard | block +2; blockPower +1 | point
or2 s 7.6 1.72 5 brick | Mortar bones | armour 10% | or1
or3 n 9 2.2 1 shield | Behind the lid | block +8; blockPower +10 | or2 | It is dark in here and quite peaceful.
or4 s 10.4 2.5 5 wall | Shoulder the door | blockPower +2; maxHp 5% | or3
or5 s 11.8 2.62 10 shield | Drilled reflex | block +1; armour 6% | or4
or6 n 13.1 2.5 1 wall | Load-bearing | damageTaken x-10; blockPower +8 | or5 | Remove you and the whole thing comes down.
c1 s 6.7 0 5 vial | Oiled leather | resAll +2 | point
c2 s 7.95 0 5 heart | Barrel ribs | maxHp +15; vigor +1 | c1
boss n 9.25 0 1 golem | Built like a crypt | armour x20; maxHp x10 | c2 | Low, wide, and full of dead people.
c3 s 10.7 0 5 gem | Set jaw | resolve +4 | boss
h1 s 9.35 -1.1 5 gear | Know the joints | vsConstruct 12%; penetration +2 | boss ol3
h2 s 9.35 1.1 5 anvil | Dead weight | stunChance +1; stunResist +4 | boss or3
q1 s 11.7 -1.25 8 flame | Quenched steel | resFire +3; resFrost +3 | c3
q2 s 11.7 1.25 8 snow | Waxed seams | resStorm +3; resVenom +3 | c3
top s 12.45 0 10 chest | Another layer | armour +25 | c3
t1 s 12.95 -1.25 8 hourglass | Outlast them | lastStand +3 | top ol6
t2 s 12.95 1.25 8 heart | Heavy bones | maxHp 10% | top or6
maiden k 14.55 -2.6 1 thorn | Iron maiden | ks_ironMaiden +1; thorns +40 | ol6 | An unusual coat. Do try it on.
colossus k 14.05 0 1 golem | Colossus | ks_colossus +1; maxHp x15 | top | At some point you stopped being a person and became terrain.
unmoving k 14.55 2.6 1 wall | Unmoving | ks_unmoving +1; block +5 | or6 | Dodging is a kind of apology.
crown1 n 15.6 -1.45 1 crown | Last wall standing | lastStand +20; damageTaken x-6 | t1 | Every ruin has one. This one is you.
crown2 n 15.6 1.45 1 helm | Closed casket | resAll +12; armour x15 | t2 | They will not be viewing the body today.
plates e 16.9 -0.75 9999 chest | Plate upon plate | armour x6; armour +10 | crown1 | Dressing takes most of the morning now.
girth e 16.8 0.95 9999 heart | Larger coffin | maxHp x4 | crown2 | You will need a bigger hole.
q3 s 10.5 -1.35 5 helm | Dented helm | armour 8%; stunResist +3 | h1 ol4
q4 s 10.5 1.35 5 gloves | Forearm first | block +1; attackDamage 6% | h2 or4
spurs n 16 -3.15 1 thorn | Hugs all round | thornsPct +30; thorns x40 | maiden | Everyone gets one. Nobody asks for two.
moss n 16 3.15 1 leaf | Gathering moss | regenPct +0.8; block +5 | unmoving | It looks good on you. It looks permanent on you.
bridge s 5.1 1.72 4 heart | Steady pulse | armour 8%; hpRegen +0.4 | skin vigil.rest
bridge2 n 10.9 3.62 1 moon | The night watch | ward +40; armour x12 | or4 vigil.p4 | Nothing happened. That was the job.
`);

  region('vigil', 'Vigil', '#8fd0d8', 'hourglass', -19, 'Patience: regeneration, ward, mana, flasks and second chances.', 17.9, [
    { closed: 1, smooth: 0, pts: [[5.75, -1.75], [6.35, -1.75], [6.35, 1.75], [5.75, 1.75]] },
    { closed: 1, smooth: 0, pts: [[13.3, -3], [13.95, -3], [13.95, 3], [13.3, 3]] },
    { closed: 1, smooth: 1, pts: [[6.5, -1.6], [7.4, -1.75], [8.5, -1.1], [9.4, -0.4], [10.3, -1.2], [11.6, -2.2], [13.1, -2.75], [13.2, 0], [13.1, 2.75], [11.6, 2.2], [10.3, 1.2], [9.4, 0.4], [8.5, 1.1], [7.4, 1.75], [6.5, 1.6], [6.4, 0]] }
  ], `
start s 1.7 0 5 heart x0.9 | Slow breathing | hpRegen +0.4 | root
flask n 2.85 -0.55 1 flask x0.75 | Hip flask | flaskCharges +1 | start | For medicinal purposes. You are frequently medicinal.
well s 2.8 0.55 5 vial | Deep well | mana +6; cooldownRate 5% | start
rest s 4 -0.95 5 campfire | Sit on the stairs | restHeal +4; hpRegen +0.2 | flask
slot n 4 0.95 1 book x0.8 | Second thought | abilitySlots +1 | well | You had one idea. Now you have two. Pace yourself.
trunk s 4.05 0 5 hourglass | Unhurried | cooldownRate 5% | well flask
neck s 5.15 0 5 moon | Night air | regenPct +0.1; manaRegen 5% | trunk
b0 n 6.2 0 1 moon | Sleep with one eye open | regenPct +0.6; ward +10 | neck | The other eye has seen enough.
b1 s 6.2 -1.2 5 flask | Stronger stuff | flaskHeal +4; restHeal +2 | b0
b2 s 6.2 1.2 5 vial | Second bucket | mana 10%; resolve +1 | b0
g1 s 7.4 -1.5 5 heart | Good scabs | healPower 6% | b1
g2 a 8.45 -0.95 1 pray | Needle and thread | =mend; healPower 10% | g1 | Your stitching improves. Your screaming does too.
g3 s 7.4 1.5 5 speed | Muscle memory | cooldownRate 6% | b2
g4 s 8.45 0.95 5 vial | Thrifty tongue | manaCost -4% | g3
sand s 7.45 0 6 shield | Chalk circle | ward +8 | b0
waist n 9.4 0 1 hourglass | The narrow part | cooldownRate x12; ward x20 | g2 g4 sand | One grain at a time, and you are the grain.
u1 s 10.35 -1.1 5 candle | Long candle | hpRegen +2; healPower 5% | waist
u2 s 11.5 -1.75 8 heart | Knit and mend | regenPct +0.15 | u1
u3 n 12.5 -2.45 1 angel | Not today | revives +1; reviveHp +15 | u2 | You have it in writing. The handwriting is yours.
u4 s 10.35 1.1 5 star | Lucid moment | wit +4 | waist
u5 s 11.5 1.75 8 speed | Hours in hand | cooldownRate 7%; manaRegen 6% | u4
u6 n 12.5 2.45 1 book | A head for lists | abilitySlots +1; mana x15 | u5 | Hit it, burn it, bless it, leave.
in1 n 11 0 1 eye | Watch over the watcher | wardRegen +2; ward +50 | waist | Someone has to. It pays the same.
in2 s 12.25 -0.75 10 shield | Salt line | ward 15% | in1
in3 s 12.25 0.75 8 flask | Bottled patience | wardRegen +0.4; ward +15 | in1
bar0 s 13.6 0 8 hourglass | Slack time | cooldownRate 8% | in2 in3
bar1 s 13.55 -1.25 8 heart | Old scars | maxHp 8%; healPower 6% | bar0 u3
bar2 s 13.55 1.25 8 vial | Still water | mana 14%; manaCost -2% | bar0 u6
p1 n 8.45 -2.3 1 flask | A second flask | flaskCharges +1; flaskHeal +10 | g1 | Behind the first flask, where you hid it from yourself.
p3 s 9.75 -2.5 5 ghost | Mind the mist | resShadow +4; vsAberration 8% | p1
p4 a 11.1 -2.6 1 candle | Say the words | =lastrites; healPower 12% | p3 | You know them by heart. You have had the practice.
p2 s 9.6 2.35 5 moon | While you were out | offlineRate +1; offlineCap +1 | p5
p5 n 8.4 2.2 1 moon | The graves keep growing | offlineRate +4; offlineCap +4 | g3 | You leave for one night and look at the place.
undying k 14.9 -2.6 1 skull | Not yet | ks_undying +1; lastStand +10 | u3 bar1 | Death sends a card. You were not in.
shieldk k 15.15 0 1 vial | Mana shield | ks_manaShield +1; mana x20 | bar0 | It stings the mind instead. You were not using all of it.
debt k 14.9 2.6 1 clock | Time debt | ks_timeDebt +1; cooldownRate 15% | u6 bar2 | Borrow a second here, a second there. Nobody is counting. Somebody is counting.
bend n 16.3 -1.35 1 clock | The long night | offlineCap +12; regenPct +2 | undying shieldk | Time drags down here. You have found the handle.
vigil e 16.55 1.3 9999 moon | Keep the vigil | ward x5; hpRegen x5 | shieldk debt | Nothing to report. Nothing to report. Nothing to report.
deep e 17.4 0 9999 hourglass | Patience of stone | cooldownRate 3%; maxHp x2 | shieldk bend | You could wait out a mountain. You are considering it.
p6 s 12.45 -3.4 8 flask | Refill at the font | flaskHeal +3; restHeal +2 | p4
p7 n 13.75 -3.75 1 flask | The good stuff | flaskCharges +1; flaskHeal +12 | p6 | Kept back for a special occasion, such as bleeding to death.
p8 s 12.1 3.4 8 moon | Paid by the hour | offlineRate +1; offlineCap +1 | p2
p9 n 13.45 3.75 1 candle | Leave a light on | offlineRate +5; offlineCap +8 | p8 | The place very nearly robs itself.
bridge s 5.1 1.72 4 star | Humming quietly | spellPower +2; mana +6 | slot tempest.zp
bridge2 n 10.9 3.62 1 storm | Weather eye | shockChance +8; ward x15 | p2 tempest.st3 | A red sky at night. Also underground, somehow.
`);

  region('tempest', 'Tempest', '#86b2f0', 'storm', 17, 'Frost that slows them, storms that finish it.', 17.5, [
    { closed: 1, pts: [[2.3, 1.05], [4.4, 1.5], [6, 0.1], [7.05, 1.2], [8.8, 2.1], [8.6, 0.6], [7.6, -0.8], [7.3, -2.1], [5.2, -0.7], [2.5, 0]] },
    ...[0, 1, 2].map(i => { const a = i * Math.PI / 3, c = Math.cos(a) * 2.9, s = Math.sin(a) * 2.9; return { pts: [[12 - c, 0.8 - s], [12 + c, 0.8 + s]] }; }),
    { closed: 1, pts: [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3; return [12 + Math.cos(a) * 1.75, 0.8 + Math.sin(a) * 1.75]; }) }
  ], `
start s 1.7 0 5 shard | Static in the air | flatStorm +1; spellPower +1 | root
z1 s 2.8 0.55 5 snow | Cold hands | flatFrost +1 | start
zs s 2.85 -0.6 5 storm | Hair on end | flatStorm +1; shockChance +2 | start
z2 a 3.95 1.05 1 shard | An icicle, thrown | =frostlance; chillChance +4 | z1 | Nature makes the weapon. You make the introduction.
z3 s 3.95 -0.1 5 star | Read the sky | spellDamage 8% | z1 zs
zp a 4 -1.15 1 storm | Loose connection | =chainspark; shockChance +4 | zs | It will go anywhere except where you point it.
z4 s 5.1 0.35 5 snow | Frost on the shovel | chillChance +3; frostDamage 5% | z3
z5 n 6 -0.6 1 storm | Struck twice | stormDamage x15; shockChance +10 | z4 | They say it never happens. They were wrong both times.
z6 s 6.95 -1.4 5 storm | Copper nails | stormDamage 10% | z5
z7 s 7.2 -0.2 5 vial | Rainwater | mana +10; spellDamage 5% | z5
z8 s 7.5 0.95 5 snow | Black ice | frostDamage 10% | z7
z9 n 8 2.05 1 snow | Bitter winter | chillPower 25%; frostDamage x15 | z8 | The ground is too hard to dig. Business suffers.
z10 s 8.75 0.95 5 hourglass | Lingering cold | statusDuration 7% | z8
s0 s 9.7 0.75 5 shard | Splinters | flatFrost +4; spellPower +3 | z10
s1 s 10.85 0.8 6 snow | Six-sided thinking | frostDamage 12% | s0
flake n 12 0.8 1 snow | No two alike | frostDamage x20; spellDamage x8 | s1 | The corpses, though, look very similar.
a1 s 11.42 -0.22 8 eye | Clear and cold | critChance 12% | flake
a2 n 10.75 -1.15 1 shield | Rime coat | ward +60; resFrost +15 | a1 | Bracing.
a3 s 11.42 1.82 8 snow | Slow blood | chillPower 6%; chillChance +2 | flake
a4 a 10.75 2.8 1 wave | Ring of rime | =frostring; frostDamage 15% | a3 | Everybody stand very still. Good.
a5 s 12.58 -0.22 8 star | Cold logic | wit +5 | flake
a6 n 13.25 -1.25 1 star | Absolute zero | spellDamage x18; cooldownRate 10% | a5 | Nothing moves. Nothing bills you for it.
a7 s 12.58 1.82 8 shard | Brittle | vsConstruct 12%; vsUndead 12% | flake
a8 n 13.25 2.85 1 shard | Glass bones | critMulti +40; frostDamage x12 | a7 | Tap here. No, here.
a9 s 13.2 0.8 10 snow | Deep frost | frostDamage 16% | flake
a10 s 14.4 0.8 8 vial | Meltwater | mana 12%; manaRegen 10% | a9
shatter k 15.75 0.85 1 burst | Shatter | ks_shatter +1; chillChance +10 | a10 | Mind your eyes.
rim e 17 1.5 9999 snow | Longer winter | frostDamage x7 | shatter | It has been snowing since the last king but three.
rim2 e 17 0 9999 shard | Raw power | spellPower +8; spellDamage x4 | shatter | You are mostly voltage at this point.
snowt n 14.55 2.45 1 snow | Buried by morning | chillPower 40%; damageTaken x-6 | a8 | Saves you the digging.
st1 s 8.1 -2.05 5 storm | Smell of rain | shockChance +3 | z6
st2 s 9.35 -2.35 5 storm | Ground wire | flatStorm +5 | st1
st3 a 10.6 -2.6 1 burst | Applause | =thunderclap; stormDamage 15% | st2 | Polite at first. Then the ceiling joins in.
st4 s 11.85 -2.45 8 speed | Quick as | attackSpeed 4%; stormDamage 6% | st3
st5 n 13.05 -2.75 1 storm | Tall man in a field | stormDamage x20; shockPower 30% | st4 | Holding a shovel. Up.
st6 s 14.3 -2.55 10 storm | Charged | stormDamage 16% | st5
thunder k 15.6 -2.3 1 storm | Thunderhead | ks_thunderhead +1; shockChance +10 | st6 | Four for you. One for the sky.
st7 e 16.8 -1.75 9999 storm | Permanent weather | stormDamage x7 | thunder | Outlook: more of this.
c1 s 12.05 3.75 8 snow | Numb fingers | chillPower 5%; attackSpeed 3% | a4
c2 n 13.35 4.15 1 book | A crowded head | abilitySlots +1; spellEcho +6 | c1 | One more in there and something falls out the other side.
c3 s 14.55 3.7 8 wave | Undertow | spellDamage 12%; resFrost +2 | c2 snowt
c4 s 14.35 -1.3 8 shield | Numb to it | ward 12%; resStorm +4 | a6
bridge s 5.2 1.72 4 flame | Thermal shock | fireDamage 8%; frostDamage 8% | z2 pyre.ball
bridge2 n 9.35 3.05 1 embers | Fire weather | fireDamage x12; stormDamage x12 | z9 pyre.ol4 | Dry lightning. The worst sort, for other people.
`);

  region('pyre', 'Pyre', '#f0914a', 'flame', 54, 'Fire, burning, and saying things loudly in Latin.', 17.3, [
    { closed: 1, smooth: 1, pts: [[4.7, 0], [6.1, -1.7], [8.5, -2.85], [10.6, -2.55], [12.1, -2.35], [14.1, -2.95], [12.7, -1.4], [12.3, -0.8], [14, -0.55], [16.6, -0.4], [14.6, 1], [12.9, 1.4], [13, 2.3], [14.6, 3.4], [11.9, 3.35], [9.2, 2.95], [6.4, 1.7]] },
    { closed: 1, smooth: 1, pts: [[6.1, 0], [7.6, -1.15], [9.1, -1.35], [11, -0.1], [9.2, 1.35], [7.6, 1.15]] }
  ], `
start s 1.7 0 5 embers | Warm ashes | flatFire +1 | root
ember s 2.8 -0.52 5 flame | Banked coals | fireDamage 10% | start
word s 2.8 0.55 5 scroll | A word of Latin | spellPower +2; spellDamage 6% | start
ash s 3.95 0 5 embers | Hot shovel | burnChance +3 | ember word
ball a 4.05 -1.12 1 flame | Throw the lantern | =fireball; fireDamage 10% | ember | You have a second lantern. You always have a second lantern.
hedge s 4.05 1.12 5 book | Marginal notes | wit +3 | word
base n 5.2 0 1 torch | Kindling | burnChance +10; fireDamage x12 | ash | Everything is, if you are patient.
ol1 s 6.25 -1.12 5 flame | Dry bones | burnPower 10% | base
ol2 s 7.45 -1.85 5 embers | Slow roast | statusDuration 6%; burnPower 5% | ol1
ol3 n 8.75 -2.25 1 embers | Funeral weather | burnPower x25; burnChance +8 | ol2 | Clear skies, light breeze, heavy smoke.
ol4 s 10.05 -2.15 5 flame | Grease fire | flatFire +5 | ol3
ol5 a 11.3 -1.85 1 campfire | Set and forget | =immolate; burnPower 15% | ol4 | Light it. Walk off. Do not look back, it is hot.
ol6 n 12.6 -2.15 1 flame | Crematorium trade | fireDamage x20; vsUndead 25% | ol5 | Quicker than digging. The guild disapproves.
or1 s 6.25 1.12 5 star | Projected voice | spellDamage 10%; wit +1 | base
or2 s 7.45 1.85 5 vial | Bitter tea | mana +12; manaCost -2% | or1
or3 n 8.75 2.3 1 book x0.9 | Third thought | abilitySlots +1; spellDamage 15% | or2 | It was mostly about lunch, but the rest was useful.
or4 s 10.1 2.45 5 hourglass | Speak faster | cooldownRate 6% | or3
or5 s 11.4 2.65 8 star | Loud and wrong | spellDamage 12%; spellEcho +1 | or4
or6 n 12.65 2.85 1 scroll | Repeat after me | spellEcho +12; spellDamage x10 | or5 | Repeat after me.
in0 s 6.75 0 5 flame | Draught | fireDamage 10% | base
in1 s 7.9 -0.75 5 burst | Spitting fat | critChance 8%; critMulti +4 | in0
in2 s 7.9 0.7 5 star | Second reading | spellPower +4 | in0
in3 a 9.15 -0.88 1 embers | Kick the fire | =emberwave; burnChance +6 | in1 | A tradition at parties. Not at these parties.
in4 s 9.15 0.95 5 embers | Coal eater | resFire +4; lifeOnHit +0.5 | in2
heart n 10.4 0 1 flame | The hot part | spellDamage x18; fireDamage x12 | in3 in4 | Children are told not to touch it. You were a slow child.
m1 s 11.75 0.1 8 flame | White heat | fireDamage 14% | heart
m2 s 13 0.35 8 burst | Backdraught | spellDamage 14% | m1
m3 n 14.3 0.15 1 sun | Midday at midnight | allDamage x12; burnPower x20 | m2 | The bats have lodged a complaint.
m4 s 11.25 1.3 8 scroll | Longer words | buffDuration 8%; wit +3 | heart
m5 n 12.35 1.55 1 star | Doctor of divinity | wit x20; spellPower +20 | m4 | Honorary. Posthumous. Not yours.
m6 s 11.6 -0.8 8 skull | Smoke them out | vsHeretic 12%; vsBeast 10% | heart
wild k 13.95 -2.7 1 flame | Wildfire | ks_wildfire +1; burnChance +10 | ol6 | It was only meant to be the one.
spellb k 14.1 2.9 1 sword | Spellblade | ks_spellblade +1; attackDamage 25% | or6 | Hit them with the book.
wt1 n 14.75 -1.45 1 embers | Ash Wednesday | statusDuration x25; fireDamage x12 | wild m3 | It falls on a Wednesday. It falls on everything.
endf e 15.7 -0.2 9999 flame | Feed the fire | fireDamage x7 | m3 | It is never full. You know the feeling.
endb e 16.8 -0.75 9999 embers | Slow burn | burnPower x8 | endf | Embers can last for years, and so can grudges.
ends e 15.45 1.7 9999 book | Further reading | spellDamage x6 | spellb m3 | The footnotes have footnotes.
w1 s 11.4 -3.05 8 torch | Carry a spare | fireDamage 12%; lightRadius 3% | ol5
w2 n 12.75 -3.45 1 demon | Warmer where they come from | vsDemon x30; resFire +20 | w1 | They laugh at the fire. They stop laughing at your fire.
w3 s 10.5 -1.2 5 embers | Catch and spread | burnChance +2; cleave +2 | in3 ol4
w4 s 13.05 4 8 scroll | Small print | spellDamage 10%; manaCost -2% | or6
w5 n 14.3 4.15 1 pray | Long incantation | spellPower +35; buffDuration 30% | w4 | It goes on a bit. So does the hole it leaves.
w6 s 13.7 1.7 10 star | Hot air | spellDamage 14% | m5 ends
bridge s 5.1 1.72 4 lantern | Lamp oil | fireDamage 6%; lightRadius 8% | hedge lantern.wick
bridge2 n 10.9 3.62 1 sun | Bright idea | lightRadius 30%; spellDamage x12 | or4 lantern.gl3 | It came to you in a flash. So did the eyebrows.
`);

  region('lantern', 'Lantern', '#eed07c', 'lantern', 91, 'Light, legs and learning. Shortcuts included.', 17.6, [
    { closed: 1, smooth: 0, pts: [[5.8, 0], [6.3, -0.8], [7.9, -2.75], [8.35, -2.75], [8.35, 2.75], [7.9, 2.75], [6.3, 0.8]] },
    { closed: 1, smooth: 0, pts: [[8.35, -2.4], [12.2, -2.45], [12.2, 2.45], [8.35, 2.4]] },
    { closed: 1, smooth: 0, pts: [[12.2, -2.8], [13.05, -3], [13.05, 3], [12.2, 2.8]] },
    { closed: 1, smooth: 1, pts: [[9, 0], [10, -0.75], [11.1, -0.75], [11.7, 0], [11.1, 0.75], [10, 0.75]] },
    { closed: 1, smooth: 1, pts: [[4.6, 0], [5.1, -0.55], [5.7, 0], [5.1, 0.55]] }
  ], `
start s 1.7 0 5 lantern | Trimmed wick | xpGain 15%; lightRadius 5% | root
walk s 2.8 -0.52 5 boots | Worn boots | moveSpeed 18% | start
study s 2.8 0.55 5 quill | Keep a diary | disciplineGain 8% | start
wick s 4 -1.05 5 candle | Longer wick | lightRadius 5%; marrowGain 5% | walk
chain s 3.95 0 5 arrowup | Learn on the job | xpGain 12% | walk study
flare a 4 1.12 1 sun | Look at the birdie | =lanternflare; lightRadius 10% | study | They always look.
ring n 5.15 0 1 compass | You have been here before | startLevel +2; xpGain 20% | chain | Left at the skull. No, the other skull.
cap s 6.3 0 5 star | Lamp black | allDamage 6% | ring
rl1 s 6.95 -1.05 5 footprints | Know the way down | startFloor +1 | cap
rl2 n 7.85 -2.05 1 stairs | Coal chute | startFloor +3; moveSpeed 25% | rl1 | Undignified, but so quick.
rr1 s 6.95 1.05 5 book | Night school | masteryGain 8% | cap
rr2 n 7.85 2.05 1 book | Good student | disciplineGain x25; masteryGain 20% | rr1 | You sit at the front. Everyone else is dead, so there is room.
gl1 s 9.1 -2.3 5 trap | Mind the step | trapDodge +8 | rl2
gl2 s 10.3 -2.35 5 key | Cold draught | secretChance +3 | gl1
gl3 n 11.5 -2.3 1 key | Loose brick | secretChance +15; chestChance +12 | gl2 | There is always one. You push all of them now.
gr1 s 9.1 2.3 5 shrine | Leave an offering | shrinePower 10% | rr2
gr2 s 10.3 2.35 5 quill | Take notes | disciplineGain 9% | gr1
gr3 n 11.5 2.3 1 dice | Read the leaves | boonChoices +1; boonRarity 20% | gr2 | It says tall, dark, and behind you.
fl0 s 8.95 0 5 flame | Steady flame | allDamage 7%; lightRadius 3% | cap
fl1 s 10 -0.75 5 speed | Quick step | moveSpeed 12%; attackSpeed 2% | fl0
fl2 s 10 0.75 5 arrowup | Fast learner | xpGain 14% | fl0
flame n 11.1 0 1 lantern | The light that stays | lightRadius 40%; allDamage x12 | fl1 fl2 | You put it down once. It followed you.
base0 s 12.65 0 8 star | Early start | startLevel +1 | flame
base1 s 12.6 -1.2 5 footprints | Skip the tour | startFloor +2 | base0 base3
base2 s 12.6 1.2 8 book | Marked pages | masteryGain 12% | base0 base4
base3 s 12.75 -2.4 8 chestbox | Side rooms | chestChance +4; itemFind 6% | gl3
base4 s 12.75 2.4 8 clover | Good omens | boonRarity 10% | gr3
quick a 14 -1.75 1 speed | Late for a funeral | =quicken; moveSpeed 25% | base1 base3 | Not yours. You checked.
map n 15.1 -2.75 1 map | A map, of sorts | chestChance +20; secretChance +10; marrowGain x10 | quick | Drawn by someone who did not come back to correct it.
tutor n 14.05 1.75 1 quill | Old hand | disciplineGain x20; xpGain x20 | base2 base4 | You have made every mistake once. A few were so good you kept them.
time n 14.1 0 1 clock | Hurry the dark | moveSpeed 50%; cooldownRate 8% | base0 | The hours down here drag their feet. You do not.
wolf k 15.5 0 1 wolf | Lone wolf | ks_loneWolf +1; minionCount +3 | time | You asked them to stay behind. They were relieved.
shr n 15.15 2.75 1 shrine | On good terms | shrinePower 50%; boonRerolls +1 | tutor | You do not believe in them, but you do say hello.
time2 n 16.4 -1.45 1 clock | What day is it | xpGain x25; disciplineGain 10% | wolf map | Nobody knows. That is the trick.
light e 17.1 0 9999 lantern | Another lumen | lightRadius 4%; allDamage x4 | time2 scholar | It gets a little less dark. Then you walk further in.
scholar e 16.4 1.45 9999 book | Lifelong learning | disciplineGain x4; masteryGain x4 | shr | However long that turns out to be.
g1 s 11.6 -1.15 8 eye | Look twice | secretChance +2; critChance 6% | flame gl3
g2 s 11.6 1.15 8 quill | Margin notes | disciplineGain 8%; masteryGain 6% | flame gr3
f1 s 13.95 -3.35 8 footprints | Longer stride | moveSpeed 10%; trapDodge +3 | base3 map
f2 s 13.95 3.35 8 pray | Regular worship | shrinePower 12%; boonRarity 5% | base4 shr
late n 16.3 -3.3 1 stairs | Straight to the bottom | startFloor +5; startLevel +4 | map | You skip the parts you have already died in.
cat n 16.3 3.25 1 ghost | Someone to talk to | luck +12; disciplineGain x15 | shr | It is probably a cat. It answers to anything.
bridge s 5.1 1.72 4 tombstone | Good with names | xpGain 8%; vsUndead 8% | flare ossuary.raise
bridge2 n 10.7 3.55 1 tombstone | Family plots | marrowGain x10; disciplineGain 15% | gr2 ossuary.hl2 | You knew their grandparents. You buried those too.
`);

  region('ossuary', 'Ossuary', '#bb9fe6', 'skull', 127, 'The bound dead, and the shadow they come with.', 17.1, [
    { closed: 1, smooth: 1, pts: [[10.9, -0.75], [10.8, 0], [10.9, 0.75], [11.7, 1.1], [12.3, 1.95], [13.6, 2.25], [14.9, 1.6], [15.4, 0], [14.9, -1.6], [13.6, -2.25], [12.3, -1.95], [11.7, -1.1]] },
    { closed: 1, smooth: 1, pts: [[12.75, -0.95], [13.3, -1.35], [13.75, -0.9], [13.3, -0.45]] },
    { closed: 1, smooth: 1, pts: [[12.75, 0.95], [13.3, 1.35], [13.75, 0.9], [13.3, 0.45]] },
    ...[[4.75, 1.35], [6.05, 1.95], [7.35, 2.3], [8.7, 2.45]].flatMap(([u, w]) => [-1, 1].map(d => ({ smooth: 1, pts: [[u, d * 0.3], [u + 0.45, d * w * 0.55], [u + 0.3, d * w * 0.92], [u - 0.35, d * w * 1.12]] }))),
    { pts: [[2.3, 0], [10.6, 0]] }
  ], `
start s 1.7 0 5 bone | Kind words | lifeOnKill +2; marrowGain 2% | root
bind n 2.8 -0.55 1 skull x0.8 | First of the bound | minionCount +1 | start | He was going to lie there anyway.
dark s 2.8 0.55 5 shadow | Eyes adjust | flatShadow +1 | start
spine s 3.95 0 5 skulls | Firm instructions | minionDamage 10%; shadowDamage 6% | bind dark
raise a 4 -1.12 1 hand | Up you get | =raisedead; minionDamage 10% | bind | Same as burying, but backwards.
skin s 3.95 1.1 5 ghost | Pallor | shadowDamage 8%; resShadow +2 | dark
v1 s 5.15 0 5 bone | Borrowed marrow | minionDamage 8%; maxHp +8 | spine
rl1 s 5.55 -1.15 5 bone | Loose ribs | minionSpeed 6%; lifeOnKill +2 | v1
rr1 s 5.55 1.15 5 shadow | Long shadow | shadowDamage 9% | v1
v2 n 6.35 0 1 skulls | Two is company | minionCount +1; minionGuard +6 | v1 | Three is a wake.
rl2 s 6.7 -1.15 5 shield | Human shield, formerly | minionGuard +2 | v2
rl3 n 6.75 -2.2 1 coffin | Pallbearers | minionGuard +12; damageTaken x-5 | rl2 | They have carried heavier. They have carried ruder.
rr2 a 6.7 1.15 1 bolt | Parting gift | =gravebolt; flatShadow +2 | v2 | Return to sender.
rr3 s 6.8 2.2 5 eye | Bad dreams | spellPower +3; shadowDamage 6% | rr2
v3 s 7.65 0 5 bone | Ligaments | minionSpeed 5%; minionDamage 6% | v2
rl4 s 8 -1.2 5 claw | Sharpened fingers | minionDamage 12% | v3
rl5 s 8.1 -2.35 5 wolf | Set them on it | minionDamage 7%; vsBeast 10% | rl4
rr4 s 8 1.2 5 blind | Dim the lamp | statusDuration 5%; shadowDamage 8% | v3
rr5 a 8.1 2.35 1 eye | An unkind look | =hexmark; shadowDamage 12% | rr4 | You learned it from an aunt.
v4 n 8.95 0 1 skulls | A small congregation | minionCount +1; minionDamage x15 | v3 | Nobody sings, but the turnout is good.
hl s 9.45 -1.25 5 bone | Spare parts | minionDamage 12%; armour 4% | v4
hl2 a 9.6 -2.45 1 bone | Shake the box | =bonestorm; minionSpeed 10% | hl | Every piece fits somewhere.
hr s 9.45 1.25 5 moon | Night work | shadowDamage 10%; critChance 5% | v4
hr2 n 9.6 2.45 1 shadow | Under the floor | shadowDamage x20; flatShadow +8 | hr | Something is down there. It pays rent.
v5 s 10.15 0 5 bone | Good posture | minionDamage 10%; might +2 | v4
jaw n 11.3 0 1 tooth | Last word | allDamage x8; minionDamage x12 | v5 | They all want it. You let them have it.
jl s 11.95 -1.1 8 skull | Louder groaning | minionSpeed 7% | jaw
jr s 11.95 1.1 8 shadow | Hollow voice | shadowDamage 13% | jaw
sl1 s 12.8 -2.1 8 skulls | Roll call | minionDamage 15% | jl
sr1 s 12.8 2.1 8 scroll | Read the will | spellPower +6; masteryGain 6% | jr
sl2 n 14.15 -2.05 1 crown | A proper regiment | minionCount +2; minionSpeed 15% | sl1 | They still cannot march, but they can all not march together.
sr2 a 14.15 2.05 1 ghost | Take the lot | =soulrend; shadowDamage 20% | sr1 | Body and. You always forget the other one.
el n 13.2 -0.72 1 eye | A light left on | minionDamage x25 | jl | Someone is home. Someone else, but still.
er n 13.2 0.72 1 eye | Nobody home | shadowDamage x20; damageTaken x-5 | jr | You checked twice.
top1 s 14.95 -1.05 8 skulls | Recruiting drive | minionDamage 14%; minionGuard +1 | sl2 el
top2 s 14.95 1.05 8 shadow | Deeper dark | shadowDamage 15% | sr2 er
crown n 15.35 0 1 crown | Head of the family | minionCount +2; allDamage x10 | top1 top2 | You host the holidays now.
legion k 15.6 -2.35 1 skulls | Legion | ks_legion +1; minionDamage 30% | sl2 | My name is, and so on.
reaper k 15.6 2.35 1 skull | Reaper | ks_reaper +1; killHealPct +3 | sr2 | The hat was extra.
muster e 16.6 -0.9 9999 skulls | Grave after grave | minionDamage x7 | crown | You have stopped learning the names.
abyss e 16.6 0.9 9999 shadow | The dark behind the dark | shadowDamage x7 | crown | You held the lantern up to it. It held something up back.
arise n 11.3 -3 1 angel | Second shift | revives +1; minionDamage x10 | hl2 | You died at your post. You are expected back at it.
q1 s 12.65 -3.45 8 shield | Hold the line | minionGuard +1; armour 8% | arise
q2 n 13.95 -3.55 1 wall | A wall of relatives | minionGuard +10; damageTaken x-6 | q1 | It is what family is for.
q3 s 12.1 3.2 8 demon | Older than names | vsDemon 12%; vsAberration 10% | sr1
q4 n 13.35 3.6 1 tentacle | It knows your name | shadowDamage x18; vsAberration x25 | q3 | It pronounces it better than you do.
bridge s 5.1 1.75 4 marrow | Rendering | marrowGain 4%; shadowDamage 5% | skin coffer.dust
bridge2 n 10.9 3.6 1 marrow | Rich soil | marrowGain x12; minionDamage x10 | hr2 coffer.pl3 | You try not to think about the vegetables.
`);

  region('coffer', 'Coffer', '#dcb765', 'scales', 163, 'Marrow, gold, gear and the odd stroke of luck.', 17.6, [
    { closed: 1, smooth: 0, pts: [[12.05, -3.5], [12.5, -3.3], [12.75, 0], [12.5, 3.3], [12.05, 3.5], [12.2, 0]] },
    { pts: [[12.1, -2.55], [9.1, -3.4]] }, { pts: [[12.1, -2.55], [9.1, -1.15]] }, { pts: [[12.1, 2.55], [9.1, 3.4]] }, { pts: [[12.1, 2.55], [9.1, 1.15]] },
    { closed: 1, smooth: 1, pts: [[9.1, -3.5], [8.2, -3.1], [7.75, -2.2], [8.2, -1.3], [9.1, -1.05], [9.05, -2.2]] },
    { closed: 1, smooth: 1, pts: [[9.1, 3.5], [8.2, 3.1], [7.75, 2.2], [8.2, 1.3], [9.1, 1.05], [9.05, 2.2]] },
    { pts: [[2.4, 0], [12.2, 0]] },
    { closed: 1, smooth: 1, pts: [[12.9, 0], [13.6, -0.75], [14.4, 0], [13.6, 0.75]] }
  ], `
start s 1.7 0 5 marrow | Deep pockets | marrowGain 10% | root
gold s 2.8 -0.52 5 coin | Check their boots | goldGain 12% | start
luck s 2.8 0.55 5 clover | Finders keepers | luck +3 | start
post s 3.95 0 5 bone | Crack the long ones | marrowGain 8% | gold luck
dust s 4 -1.12 5 dust | Sweep the slab | dustGain 12%; goldGain 4% | gold
reroll n 4 1.12 1 dice x0.8 | Best of three | boonRerolls +1; boonRarity 10% | luck | You lost the first two on purpose, obviously.
p1 s 5.15 0 5 bone | Boil it twice | marrowGain 8% | post
p2 n 6.3 0 1 marrow | Nose to tail | marrowGain x20 | p1 | Every part gets used. Some parts get used twice.
p3 s 7.45 0 5 scales | Haggle | thrift +2 | p2
p4 s 8.65 0 5 coins | Loose floorboard | goldGain 14%; chestChance +2 | p3
p5 n 9.85 0 1 scales | Honest scales | thrift +6; marrowGain x10 | p4 | They read a little light. Honestly.
p6 s 11.05 0 8 marrow | Fine grinding | marrowGain 10% | p5
beam n 12.3 0 1 scales | Everything has a price | thrift +5; goldGain x20; marrowGain x10 | p6 | And you have started writing it on them.
bl1 s 12.3 -1.25 5 chestbox | Bigger sack | itemFind 9% | beam
bl2 s 12.25 -2.5 5 gem | An eye for quality | itemRarity 9% | bl1
br1 s 12.3 1.25 5 clover | Rabbit, whole | luck +5 | beam
br2 s 12.25 2.5 5 anvil | Know a man | enhanceThrift +5 | br1
cl1 s 10.95 -2 5 dust | Grind the rest | dustGain 15% | bl2
cl2 s 10.75 -3 5 crown | Royal tombs first | bossMarrow 12% | bl2
cr1 s 10.95 1.95 5 dice | Weighted dice | boonRarity 9% | br2
cr2 s 10.75 2.95 5 target | Marked cards | critChance 8%; luck +2 | br2
pl1 n 9.35 -1.35 1 chestbox | Grave goods | itemFind x25; itemRarity 15% | cl1 | They cannot take it with them. You looked into it.
pl2 s 8.35 -2.05 6 crown | Follow the money | eliteChance +2; eliteDamage 6% | pl1 pl3
pl3 n 9.3 -2.95 1 crown | Inheritance dispute | bossMarrow x35; eliteChance +5 | cl2 | You are contesting it. With a spade.
pr1 n 9.35 1.35 1 dice | House rules | boonRerolls +2; boonRarity 25% | cr1 | The house is a crypt. The rules are yours.
pr2 s 8.35 2.05 6 clover | Four leaves, one corpse | luck +4 | pr1 pr3
pr3 n 9.3 2.95 1 coin | Coin for the ferryman | deathMarrow +12; marrowGain 15% | cr2 | You never pay it. He has started a tab.
fin s 13.5 0 8 coins | Compound interest | goldGain 16%; marrowGain 4% | beam
last s 13.65 -1.35 8 coffin | Pre-paid funeral | deathMarrow +3 | fin
gild s 13.65 1.35 8 ring | Rings on dead fingers | itemRarity 10%; itemFind 6% | fin
draft n 14.4 2.55 1 star | A wider choice | boonChoices +1; luck +10 | gild | Left hand, right hand, or the hand in the jar.
will n 14.4 -2.55 1 coffin | Sole beneficiary | deathMarrow +15; marrowGain x15 | last | You were very fond of yourself.
miser k 14.8 0 1 coins | Miser | ks_miser +1; goldGain x25; allDamage x10 | fin | You sleep on it. It is terrible for the back and marvellous for the soul.
golden n 15.8 -1.45 1 ring | Gilded bones | itemRarity x30; allDamage x8 | will miser | You could have had them melted down. This is classier.
marrowe e 16.1 1.4 9999 marrow | The bottomless pot | marrowGain x4 | miser draft | Keep the stock going. Never let it go cold.
golde e 17.05 0 9999 coin | Another hole, another coin | goldGain x6; luck +1 | miser | One of these days you will spend some.
x1 s 10.4 -1.05 5 chestbox | Look under the body | itemFind 7%; dustGain 6% | p5 pl1
x2 s 10.4 1.05 5 clover | Beginner's luck, again | luck +3; boonRarity 4% | p5 pr1
x3 s 12.2 -3.75 8 gem | Hold it to the light | itemRarity 8%; bossMarrow 6% | bl2
x4 s 13.35 -3.75 8 bone | Second boiling | marrowGain 8% | x3 will
x5 s 12.2 3.75 8 hammer | Bang it straight | enhanceThrift +3; dustGain 12% | br2
x6 n 13.4 3.75 1 anvil | Friends in low places | enhanceThrift +15; dustGain x40 | x5 draft | Six feet low, mostly.
x7 n 15.55 -3.15 1 scroll | Creative accounting | thrift +10; marrowGain x12 | will | The dead do not audit.
x8 n 15.65 2.9 1 dice | One more go | boonRerolls +2; luck x15 | draft | You can stop whenever you like. You do not like.
habit n 5.4 0.95 1 book x0.35 | Force of habit | boonRecall +1; boonRarity 10% | reroll | Your hand is on the card before you have read it.
bridge s 5.1 1.72 4 hand | Light fingers | goldGain 8%; critChance 6% | reroll knife.coat
bridge2 n 10.45 4.05 1 ring | Cut purse, cut throat | critMulti +25; goldGain x20 | cr2 knife.oe4 | In that order, if time allows.
`);

  region('knife', 'Knife', '#9cc765', 'dagger', 199, 'Criticals, footwork and things you put on blades.', 17.0, [
    { closed: 1, smooth: 1, pts: [[5.3, 0.9], [6.2, -1], [7.6, -2.3], [9.6, -3.05], [11.6, -2.8], [13.4, -1.7], [14.7, 0.2], [15.4, 1.9], [13.6, 0.95], [12, 0], [10.4, -0.5], [8.7, -0.35], [7.1, 0.3]] },
    { closed: 1, smooth: 0, pts: [[4.75, -1.25], [5.25, -1.1], [5.4, 1.2], [4.9, 1.3]] },
    { pts: [[2.3, -0.4], [4.8, -0.45]] }, { pts: [[2.3, 0.4], [4.85, 0.45]] },
    { closed: 1, smooth: 1, pts: [[8.6, 1.9], [9.7, 1.25], [10.4, 1.9], [9.7, 2.6]] }, { closed: 1, smooth: 1, pts: [[11.3, 2.6], [12.5, 1.85], [13.3, 2.6], [12.5, 3.35]] }
  ], `
start s 1.7 0 5 dagger | Quick hands | attackSpeed 9% | root
eye s 2.8 -0.52 5 target | Soft spots | critChance +2.5 | start
feet s 2.8 0.55 5 footprints | Light feet | dodge +1.5 | start
hilt s 3.95 0 5 hand | Balanced hilt | finesse +3 | eye feet
coat s 4 -1.12 5 dagger | Up under the ribs | critMulti +12 | eye
ham a 4.05 1.12 1 slash | Behind the knee | =hamstring; dodge +3 | feet | A tall problem becomes a short one.
guard n 5.2 0 1 dagger | Sharp practice | critChance +5; critMulti +20 | hilt | Not illegal. Merely unpopular.
oe1 s 6.3 -0.95 5 target | Know your anatomy | critChance 10% | guard
oe2 s 7.35 -1.85 5 speed | Itchy fingers | attackSpeed 5% | oe1
oe3 n 8.7 -2.35 1 skull | Between heartbeats | critMulti +40; critChance 20% | oe2 | There is a gap. You live in it.
oe4 s 10.05 -2.65 5 eye | Look for the artery | critMulti +10 | oe3
oe5 a 11.4 -2.45 1 doubleslash | Busy, busy | =flurry; attackSpeed 8% | oe4 | Several small arguments, all at once.
oe6 s 12.6 -1.85 8 target | Patience, then not | critChance 14%; openerDamage 8% | oe5
oe7 n 13.65 -0.9 1 dagger | From the wings | openerDamage x40; critChance +6 | oe6 | An entrance and an exit, both theirs.
ie1 s 6.45 0.2 5 boots | Sidestep | dodge +1; moveSpeed 5% | guard
ie2 s 7.7 -0.35 5 speed | Double-jointed | finesse +3 | ie1
ie3 n 9 -0.85 1 feather | Not where you were | dodge +8; attackSpeed x10 | ie2 | You were there a moment ago. You have witnesses.
ie4 s 10.35 -1.1 5 doubleslash | One for the road | doubleStrike +2 | ie3
ie5 s 11.6 -0.7 8 speed | Thin air | attackSpeed 5%; dodge +0.5 | ie4
ie6 s 12.7 0.15 8 dagger | Hollow point | penetration +3; critMulti +6 | ie5
tip n 14.35 0.55 1 target | A surgeon, briefly | critMulti x15; critChance x15 | oe7 ie6 | You were asked to leave the college for being too good at the wrong half.
v1 s 6.55 1.45 5 vial | Something in the rag | poisonChance +3 | guard
v2 s 7.75 1.35 5 venom | Family recipe | poisonPower 10% | v1
v3 a 8.05 2.45 1 venom | Spit it out | =venomspit; venomDamage 10% | v2 | Better out than in. Better on them than out.
d1 n 9.1 1.75 1 vial | Slow acting | poisonChance +12; venomDamage x12 | v2 | They will be fine until about Thursday.
d2 s 10.2 1.05 5 venom | Steep overnight | venomDamage 10% | d1
d3 s 10.3 2.4 5 toad | Lick a toad | resVenom +4; poisonPower 6% | d1
d4 a 11.5 1.85 1 mushroom | Bad air | =miasma; poisonChance +6 | d2 d3 | You assumed it was the drains.
d5 s 12.6 2.6 8 hourglass | No known cure | statusDuration 7%; poisonPower 8% | d4
d6 s 12.55 1.3 8 mushroom | Damp cellar | venomDamage 13% | d4
d7 n 13.75 2.05 1 venom | The good china | poisonPower x30; venomDamage x15 | d5 d6 | Saved for guests.
ghost k 14.9 -0.75 1 ghost | Ghost step | ks_ghostStep +1; dodge +5 | tip oe7 | They hit the coat. You were not using it.
plague k 14.8 3 1 rat | Plague bearer | ks_plague +1; poisonChance +10 | d7 | Sharing is caring.
treas n 13.35 -2.75 1 feather | Exit, pursued | dodge +10; moveSpeed 35%; trapDodge +20 | oe6 | You left through a wall. Nobody has explained it.
wing n 11.65 3.2 1 toad | Cast-iron stomach | resVenom +20; lifeOnHit +4; maxHp x8 | d3 | You have eaten worse. You have cooked worse.
edge e 15.7 0.6 9999 target | A finer point | critMulti +5; critMulti x2 | tip | You can no longer see the edge. Neither can they.
drip e 15.6 1.85 9999 venom | Drip by drip | venomDamage x7 | d7 tip | It adds up. That is the whole idea of it.
speed e 16.2 -0.75 9999 speed | Faster than sorry | attackSpeed 4%; allDamage x3 | ghost | You will apologise later. You will be quick about it.
z1 s 14.6 -2.15 8 feather | Hardly there | dodge +0.6; critMulti +5 | ghost treas
z2 n 15.75 -2.4 1 blind | Hit them when they blink | openerDamage x35; critMulti +35 | z1 | Everyone blinks. You have made a study of it.
z3 s 11.15 0.5 5 vial | Wet edge | poisonChance +2; finesse +1 | d2 ie5
z4 s 12.95 3.75 8 leaf | Kitchen garden | poisonPower 9%; lifeOnKill +6 | wing
z5 n 14.15 4.05 1 mushroom | Second helpings | venomDamage x20; poisonChance +8 | z4 | The first ones were delicious. That is how it gets you.
bridge s 5.2 1.8 4 blood | Dirty cuts | bleedChance +3; critMulti +4 | ham vein.gut
bridge2 n 10 3.6 1 blood | Bad blood | bleedPower x15; poisonPower x15 | d3 vein.hl4 | Theirs, now. Yours, formerly.
`);

  region('vein', 'Vein', '#dc5c68', 'heart', 234, 'Life, bleeding, and getting worse in a useful way.', 17.3, [
    { closed: 1, smooth: 1, pts: [[4.7, 0], [6.2, -1.25], [8.1, -2.05], [9.6, -1.8], [10, -0.85], [9.35, 0], [10, 0.85], [9.6, 1.8], [8.1, 2.05], [6.2, 1.25]] },
    { smooth: 1, pts: [[9.4, 0], [11, 0.1], [12.6, -0.1], [14.3, 0.2], [16.4, 0]] }, { smooth: 1, pts: [[9.6, -1.5], [11.2, -2], [12.8, -2.6], [15, -2.9]] },
    { smooth: 1, pts: [[9.6, 1.5], [11.2, 1.8], [12.8, 2.3], [15, 2.8]] }, { smooth: 1, pts: [[12.5, 0], [13.6, -1.2], [15.5, -1.5]] }, { smooth: 1, pts: [[12.5, 0], [13.6, 1.2], [15.5, 1.4]] }
  ], `
start s 1.7 0 5 heart x0.9 | Stubborn heart | maxHp +8 | root
cut s 2.8 -0.52 5 blood | Red hands | bleedChance +4 | start
vig s 2.8 0.55 5 heart | Hearty stew | vigor +2 | start
pulse s 3.95 0 5 heart | Second wind | maxHp +10; hpRegen +0.2 | cut vig
gut a 4.05 -1.12 1 dagger | Open and shut | =gutstab; bleedChance +5 | cut | Mostly open.
eat s 4.05 1.12 5 fang | Eat what you kill | lifeOnKill +4 | vig
point n 5.2 0 1 heart | Too stubborn to bury | maxHp x15; maxHp +20 | pulse | They dug the hole. You filled it in and went back to work.
hl1 s 6.35 -1.05 5 blood | Deep cuts | bleedPower 10% | point
hl2 s 7.5 -1.7 5 blood | Keep it open | bleedChance +3; statusDuration 4% | hl1
hl3 n 8.75 -1.85 1 blood | Bled white | bleedPower x25; bleedChance +10 | hl2 | A traditional cure. It cures everything.
hl4 s 9.95 -2.35 5 blood | Red ledger | bleedPower 12%; physDamage 5% | hl3
hr1 s 6.35 1.05 5 bat | A small sip | lifesteal +0.6 | point
hr2 s 7.5 1.7 5 heart | Strong stock | maxHp +20 | hr1
hr3 n 8.75 1.85 1 bat | Acquired taste | lifesteal +3; attackDamage x10 | hr2 | Notes of iron, regret, and a hint of cellar.
hr4 s 9.95 1.85 5 fang | Bite back | lifeOnHit +1.5; attackDamage 6% | hr3
in1 s 6.6 0 5 flame | Hot temper | desperateDamage 10% | point
in2 n 7.9 0 1 blood | Better angry than dead | desperateDamage x25; lastStand +10 | in1 | You have tried both.
dip s 9.25 0 5 heart | Thicker blood | maxHp 8% | in2
v1 n 10.55 0.05 1 heart | Heart the size of a head | maxHp x20; vigor +8 | dip | You keep the head in a drawer.
v2 s 11.75 0 8 heart | Ox for breakfast | maxHp +40 | v1
fork s 12.95 0.05 8 fist | Old grievances | allDamage 8%; desperateDamage 8% | v2
v3 s 14.2 0 10 heart | Rude health | maxHp 12% | fork
bl1 s 11.2 -1.35 5 tooth | Picked clean | killHealPct +0.4 | v1
bl2 a 11.3 -2.65 1 blood | See red | =bloodrage; desperateDamage 20% | hl4 | Then see it again, up close, on your sleeves.
br1 s 11.2 1.35 5 fang | Second course | lifesteal +0.4; killHealPct +0.2 | v1 hr4
br2 n 11.35 2.6 1 bat | The long drink | lifesteal +4; healPower x15 | hr4 | You were told to stop when you felt full.
bb1 s 12.6 -2.7 8 blood | Arterial | bleedPower 14% | bl2
bb2 n 13.95 -2.85 1 blood | The red tide | physDamage x15; bleedPower x20 | bb1 | It goes out. It does not come back in.
wounds k 15.3 -2.75 1 blood | Open wounds | ks_openWounds +1; bleedChance +10 | bb2 | Stitching is a matter of opinion.
fk1 s 13.65 -1.3 8 flame | Grit and gristle | lastStand +2; desperateDamage 8% | fork
bers k 14.95 -1.35 1 fist | Berserk | ks_berserk +1; attackSpeed 15% | fk1 | You feel awful. You feel wonderful. You feel awful.
fk2 s 13.65 1.3 8 vial | Blood in the ink | spellPower +5; maxHp 4% | fork
price k 14.95 1.35 1 vial | Blood price | ks_bloodPrice +1; spellDamage x15 | fk2 | Payment is accepted in one currency. You are full of it.
bs1 s 12.65 2.7 8 bat | Colour in the cheeks | lifesteal +0.5; healPower 5% | br2
bs2 n 13.95 2.8 1 fang | Feast day | killHealPct +4; lifeOnKill +40 | bs1 | It is always somebody's.
vamp k 15.3 2.7 1 bat | Vampire | ks_vampire +1; lifesteal +2 | bs2 | You do not sparkle. You do stain.
core n 15.5 0 1 heart | Will not lie down | maxHp x25; regenPct +0.8 | v3 | They have read the service three times now.
bigh e 16.65 -0.75 9999 heart | One more heartbeat | maxHp x5 | core | And one more. And one more.
redr e 16.65 0.85 9999 blood | The river | physDamage x5; bleedPower x4 | core | It has to go somewhere.
y1 s 12.4 -1.4 8 tooth | Chew it over | killHealPct +0.3; bleedChance +1 | bl1 fk1
y2 s 12.4 1.4 8 heart | Rare meat | maxHp 6%; lifeOnHit +1.5 | br1 fk2
y3 n 16.55 -2.85 1 slash | Never quite healed | bleedPower x20; statusDuration x20 | wounds | You pick at it. Then you pick at theirs.
y4 n 16.55 2.75 1 coffin | Sleeps in a box | revives +1; killHealPct +2 | vamp | For the back.
bridge s 5.1 1.72 4 fist | Red mist | attackDamage 6%; maxHp +10 | eat blade.edge
bridge2 n 10.35 3.5 1 axe | Blood and iron | attackDamage x10; maxHp x10 | hr4 blade.sl2 | A balanced diet.
`);

  /* ---------- parse ---------- */
  const TYPES = { s: 'small', n: 'notable', a: 'ability', k: 'keystone', e: 'endless' };
  const parseMods = txt => txt.split(';').map(t => t.trim()).filter(Boolean).map(t => {
    const [stat, v] = t.split(/\s+/);
    if (v[0] === 'x') return [stat, 'more', +v.slice(1)];
    if (v.endsWith('%')) return [stat, 'inc', parseFloat(v)];
    return [stat, 'add', +v];
  });
  const nodes = {}, tree = MD.DATA.tree = { nodes, regions: [], root: 'root', unit: UNIT };
  nodes.root = {
    id: 'root', x: 0, y: 0, type: 'root', region: 'root', name: 'The open grave', icon: 'tombstone', max: 1, tier: 0, cost: 0, growth: 1, mods: [], links: [],
    desc: 'Everything down here grows out of it. So, in a manner of speaking, did you.'
  };
  const place = (r, u, v) => {
    const a = r.angle * Math.PI / 180 + u * SWIRL, c = Math.cos(a), s = Math.sin(a);
    return [(u * c - v * s) * UNIT, (u * s + v * c) * UNIT];
  };
  const rng = MD.rng(7741), pending = [], LATE = new Set(['coffer_habit']);      // added later: takes nothing from the dice, so every other node stays where people know it
  for (const r of Object.values(REGIONS)) {
    for (const row of r.rows.trim().split('\n')) {
      const [head, name, mods, links, desc] = row.split('|').map(t => t.trim());
      const [key, t, u, v, max, icon, x] = head.split(/\s+/);
      const id = r.id + '_' + key, first = links === 'root';
      const jit = first ? 0 : t === 's' ? 0.13 : 0.06, off = () => (LATE.has(id) ? 0 : (rng() - 0.5) * 2 * jit);
      const [px, py] = place(r, +u + off(), +v + off());
      const n = nodes[id] = { id, x: px, y: py, type: TYPES[t], region: r.id, name, icon, max: +max, tier: 0, cost: 0, growth: 1, mods: null, links: [] };
      if (desc) n.desc = desc;
      let m = mods;
      if (m[0] === '=') { const i = m.indexOf(';'); n.unlock = m.slice(1, i); m = m.slice(i + 1); }
      n.mods = parseMods(m);
      pending.push([n, u, x ? +x.slice(1) : 1, links]);
    }
    tree.regions.push({
      id: r.id, name: r.name, color: r.color, icon: r.icon, desc: r.desc, angle: r.angle,
      label: place(r, r.labelU, 0),
      sigil: r.sigil.map(s => ({ closed: !!s.closed, smooth: !!s.smooth, pts: s.pts.map(p => place(r, p[0], p[1])) }))
    });
  }
  const list = Object.values(nodes);
  tree.badLinks = [];
  const link = (a, b) => { if (!a.links.includes(b.id)) a.links.push(b.id); if (!b.links.includes(a.id)) b.links.push(a.id); };
  for (const [n, , , links] of pending) for (const l of links.split(/\s+/)) {
    const other = nodes[l === 'root' ? 'root' : l.includes('.') ? l.replace('.', '_') : n.region + '_' + l];
    if (other) link(n, other); else tree.badLinks.push(n.id + ' -> ' + l);
  }

  /* ---------- spacing: nudge apart anything the jitter pushed too close ---------- */
  const RAD = tree.radius = { root: 40, small: 19, notable: 27, ability: 26, keystone: 35, endless: 28 };
  for (let pass = 0; pass < 24; pass++) {
    let moved = false;
    for (let i = 1; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], dx = b.x - a.x; if (dx > 110 || dx < -110) continue;
      const dy = b.y - a.y; if (dy > 110 || dy < -110) continue;
      const need = Math.max(MIN_GAP, RAD[a.type] + RAD[b.type] + 26), d = Math.hypot(dx, dy) || 1;
      if (d < need) { const k = (need - d) / d * 0.52; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; moved = true; }
    }
    if (!moved) break;
  }

  /* ---------- tiers and costs ---------- */
  const depth = { root: 0 }, queue = ['root'];
  for (let i = 0; i < queue.length; i++) for (const l of nodes[queue[i]].links) if (depth[l] == null) { depth[l] = depth[queue[i]] + 1; queue.push(l); }
  const round = v => v < 20 ? Math.max(1, Math.round(v)) : +v.toPrecision(2);
  for (const [n, u, mult] of pending) {
    const byDistance = 1 + (u - 1.7) / 1.16;
    n.tier = depth[n.id] === 1 ? 1 : MD.clamp(Math.round(byDistance * 0.65 + (depth[n.id] || 12) * 0.35), 2, 12);
    n.cost = round(TUNE.first * Math.pow(TUNE.perTier, n.tier - 1) * TUNE.type[n.type] * mult);
    n.growth = n.type === 'endless' ? TUNE.endlessGrowth : n.max > 1 ? +TUNE.growth(n.tier).toFixed(3) : 1;
    n.x = Math.round(n.x * 10) / 10; n.y = Math.round(n.y * 10) / 10;
  }
  /* Keystones that work against each other, read out of js/sim.js:
     Lone wolf sends away the dead that Legion doubles, and Legion still weakens his own attacks. Perfect edge rules out critical hits, which are all Ghost step gives
     and half of Iron maiden. Unmoving never dodges, and Ghost step waits for a dodge. */
  tree.clash = [['ks_loneWolf', 'ks_legion'], ['ks_perfectEdge', 'ks_ghostStep'], ['ks_perfectEdge', 'ks_ironMaiden'], ['ks_unmoving', 'ks_ghostStep']];
  /* Which effects of a node would change nothing for this character right now, and why.
     was, next: computed stats before and after one more rank. carried: ability definitions that come along.
     deepest: deepest floor of this life, which limits shortcuts.
     Returns one entry per mod: a short reason, or null when the effect works. */
  tree.idle = function (n, was, next, carried, deepest) {
    const brings = n.unlock && MD.DATA.abilities ? [MD.DATA.abilities[n.unlock]] : [], kit = carried.concat(brings).filter(Boolean), S = next;
    const uses = t => kit.some(a => a.power > 0 && a.dtype === t), leaves = id => kit.some(a => a.ailment && a.ailment.id === id), casts = kit.some(a => a.base === 'spell' && a.power > 0);
    const dead = S.minionCount >= 1 && !S.ks_loneWolf || kit.some(a => a.kind === 'summon');
    const NEEDS = {
      bleedPower: [S.bleedChance > 0 || leaves('bleed'), 'you can make things bleed'], burnPower: [S.burnChance > 0 || leaves('burn'), 'you can set things alight'],
      poisonPower: [S.poisonChance > 0 || leaves('poison'), 'you can poison things'], chillPower: [S.chillChance > 0 || leaves('chill'), 'you can chill things'], shockPower: [S.shockChance > 0 || leaves('shock'), 'you can shock things'],
      statusDuration: [S.bleedChance + S.burnChance + S.poisonChance + S.chillChance + S.shockChance + S.stunChance > 0 || kit.some(a => a.ailment), 'you can cause ailments'],
      fireDamage: [S.flatFire > 0 || S.burnChance > 0 || uses('fire') || leaves('burn'), 'you deal some fire damage'], frostDamage: [S.flatFrost > 0 || uses('frost'), 'you deal some frost damage'],
      stormDamage: [S.flatStorm > 0 || S.ks_thunderhead > 0 || uses('storm'), 'you deal some storm damage'], venomDamage: [S.poisonChance > 0 || uses('venom') || leaves('poison'), 'you can poison things'],
      shadowDamage: [S.flatShadow > 0 || dead || uses('shadow'), 'you deal some shadow damage'],
      spellPower: [casts || dead, 'you bring a spell or some bound dead'], spellDamage: [casts || S.ks_spellblade > 0 || kit.some(a => a.base === 'weapon' && a.power > 0) && S.spellDamage > S.attackDamage, 'you bring a spell'],
      spellEcho: [kit.length > 0, 'you bring an ability'], cooldownRate: [kit.length > 0, 'you bring an ability'], buffDuration: [kit.some(a => a.buff || a.kind === 'summon'), 'you bring a boost'],
      blockPower: [S.block > 0 || S.ks_unmoving > 0, 'you can block'], flaskHeal: [S.flaskCharges > 0, 'you carry a flask'], reviveHp: [S.revives > 0, 'you have a revive'],
      minionDamage: [dead, 'you have some bound dead'], minionSpeed: [dead, 'you have some bound dead'], minionGuard: [dead, 'you have some bound dead'],
      wardRegen: [S.ward > 0 || S.ks_vampire > 0, 'you have some ward'], critMulti: [!S.ks_perfectEdge, 'you give up Perfect edge']
    };
    return n.mods.map(m => {
      const k = m[0], d = MD.STATS[k]; if (d.unit === 'flag') return null;
      if (NEEDS[k] && !NEEDS[k][0]) return 'Does nothing until ' + NEEDS[k][1] + '.';
      if (k === 'startFloor' && deepest != null) {         // ask whoever decides, if the depth is the save's own
        const M = MD.Meta, live = M && M.startIf && M.save.maxFloorThisLife === deepest;
        if (live ? M.startIf(next[k]) <= M.startIf(was[k]) : 1 + Math.floor(was[k]) >= Math.floor(deepest / 2)) return 'Shortcuts stop at half the deepest floor of this life. Go deeper first.';
      }
      if (Math.abs(next[k] - was[k]) > 1e-9) return null;
      return m[2] > 0 && was[k] >= d.max ? 'Already as high as it goes.' : m[2] < 0 && was[k] <= d.min ? 'Already as low as it goes.' : 'Does nothing until you have some ' + d.name.toLowerCase() + '.';
    });
  };

  const b = tree.bounds = { x0: 0, y0: 0, x1: 0, y1: 0 };
  for (const n of list) { b.x0 = Math.min(b.x0, n.x); b.y0 = Math.min(b.y0, n.y); b.x1 = Math.max(b.x1, n.x); b.y1 = Math.max(b.y1, n.y); }
})(typeof window !== 'undefined' ? window : globalThis);
