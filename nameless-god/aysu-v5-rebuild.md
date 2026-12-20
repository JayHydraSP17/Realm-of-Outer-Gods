# Aysu Harika · v5 rebuild (Sifu 30 / Nemeton 22)

> Updated by the Half Transcendence patch: Pilgrim's Praxis is now **Rahmet** (24 Ki), the split swap is a free action at the start of the turn, and Strain and Mortal Damage have new rules (the Flow Rate was later removed by the DM). See `aysu-half-transcendence.md`.

Aysu's respec: the monk line is now **Sifu** (prestige monk, Gate of the Long Dusk) and the druid line is **Nemeton** (prestige druid, Aesa Éscai Ring). All Inquisitive Rogue features are gone. The old monk and Moon druid features stay; the prestige classes upgrade them.

The sheet was rebuilt from scratch so it's easier to use at the table. It still runs on Nameless God rulings: **no TL, Morale or armor caps; Tempo is used; Dynamic Reactions refresh at End round.**

## The level split

- **Cycling the split.** Aysu cycles between **Sifu 30 / Nemeton 22** and **Sifu 22 / Nemeton 30** as a **bonus action**, using the **Swap ⇄** button in the top bar.
- **Praxis.** Pilgrim's Praxis gives **Sifu 30 / Nemeton 30** for its 5 rounds. **It swaps everything: Ki, limb dice, slots, and 60 levels of hit dice and HP (DM ruling). Max HP rises when Praxis starts, current HP rises by the same amount, and both drop back when it ends.**
- **What follows the split:**

| | Sifu 30 · Nemeton 22 | Sifu 22 · Nemeton 30 | Praxis 30 · 30 |
|---|---|---|---|
| Ki (−3 per disciple) | 75 | 54 | 75 |
| Coil max | 30 | 12 | 30 |
| Limb dice added | **+8** | **+6** | **+8** |
| Wild Shape uses | 6 | 10 | 10 |
| Grove | 60 ft | 300 ft | 300 ft |
| Members | 2 | all 6 | all 6 |
| 9th-level slots | 2 | 6 | 6 |
| **Hit dice** | **52d10** | **52d10** | **60d10** |
| **Max HP (base CON)** | **832** | **832** | **960** |

- **Gating.** Features above the current level (for example Four Ounces at Sifu 23, Succession at Nemeton 24) show a "needs" tag and are greyed out until you swap.

## Numbers

- **Ability scores:** STR 27, DEX 52, CON 22, INT 28, WIS 32, CHA 11, from the new Google Sheet. The Equinox stat swaps (Reflection, Rotation) still apply.
- **HP: 832** in either swap: 52 levels × (d10 max 10 + CON +6). **In Praxis it's 60 levels: 960 at base CON** (more with the CON Praxis grants in play). The Google Sheet's class rows add to 832; its 1664 box is doubled. HP still follows effective CON in Half Wendigo.
- **Other derived numbers:**
  - AC 43 (10 + DEX + WIS + trident in Crashing Tide).
  - Initiative +31.
  - Ki save DC 27.
  - Attack +29.
- **Limb weapons:**
  - Base dice: Fists 5d6, Elbow 4d12, Kicks 3d20, Knees 8d6.
  - **DM ruling (Dec 14): Aysu's old +5 carries over, and the Sifu Martial Arts Die Increase adds +1 more at Sifu 22, 25 and 28.**
    - At Sifu 30 (+8): **Fists 13d6, Elbow 12d12, Kicks 11d20, Knees 16d6**.
    - At Sifu 22 (+6): **Fists 11d6, Elbow 10d12, Kicks 9d20, Knees 14d6**.
- **Spell slots:** druid 20 (4/3/3/3/3/2/2/1/1) as the base (**confirmed by the DM**), plus the Nemeton's extra 9th-level slots, plus the 5 Arch Magi slots.

## What changed in the layout

- **Fewer tabs, each with one job:**
  - **Fight:** this turn's actions, the attack builder, targets, Ripping Rapids, stance and lunar phase, pinned abilities, timed effects, the log.
  - **Sifu:** Coils, the Phases, disciples, Listening, Cook Ding, Ten Thousand Kicks, Stealing the Art, the Dao, and the whole Gate of the Long Dusk.
  - **Nemeton:**
    - The Turning Year, Succession, Members, Keystone, Interdict, the Pentads, MAT/ANM and Pangu's Death.
    - The Aesa Éscai moon: ages, layers, pack, Taliesin, Actaeon and Mánagarmr.
    - Spells and slots.
  - **KÖS · Tides:** the hammer, Swell, Shockwaves, Cloudbreak and Rain, the Narrows, Mehter, Strain, Tidepalm and Persistence.
  - **Kit:** every ability as one searchable document, filterable by type and source.
  - **Character:** stats, the Equinox stat swaps, skills, defenses, rests, export and import, notes.
  - **How to use:** a plain-language guide.
- **The top trackers are the original layout** (restored after feedback):
  - **Hit points:** editable current HP, ±10, full, temp HP, Hit / Deflect / ½ / Heal / Hua Jin, Edge of Pain and Fatal Blow flags, and the Wendigo Strain heal note.
  - **Ki** with **Frustration** pips, and **Tempo** pips with the reactions left.
  - **Ripping Rapids:** hit +1, switch +3, miss, the current tier and the next tier.
  - **Defense** in the stance's colour: **AC, Speed, ADR, Initiative**, DC, PB and attack, with ±AC, ±speed and **ADR** boxes. ADR comes off each hit before temp HP. Nameless God rulings give Aysu no armor ADR, so it starts at 0; enter one if the DM gives you a flat reduction.
  - **Coils · Wild Shape · Swell**, plus the current season, moon and Members.
  - **Status row:** active statuses, what they change, and + status.
  - Start turn / End turn / End round, the level split with **Swap ⇄**, and **Hide trackers** (collapses the trackers to a one-line summary).
- **The Dynamic Reactions row is back** (Fight tab, under This turn), as it was on the old sheet:
  - One button per reaction: Block, Dodge, Parry, Improved Deflect, Hidden Dragon and Vengeful Parry, plus the Shaman and Desecration reactions when you're in those stances. Each tap spends one reaction.
  - **Block, Dodge, Parry and Improved Deflect add +1 Frustration the first time each is used in a round.** The button shows +1 Fr, then ✓.
  - Vengeful Parry is free once per round in Desecration, and Flash Freeze uses its charges.
  - **A Parry asks whether it landed.** If it did, you get +2 Coils and it counts as your Parry for the Slack check.
  - **Refreshed at End round** (Nameless God ruling). At 0 reactions you're Vulnerable to Takedowns.
- **Tempo** (Nameless God uses it): PB (8) pips, back on a short rest.
  - **Deflect** (1 Tempo): with Block active against incoming melee, cancel the hit and act immediately.
  - **Offensive Feint** (1 Tempo): on your turn, replaces one attack.
  - **Reactive Feint** (1 Tempo + 1 Dynamic Reaction): on an enemy's turn.
- **The attack builder works in steps.** Pick what you hit with (big buttons showing max damage) → who → Sifu options on limb strikes (Phase, Fa Jin, Touch of the Long Death) → toggles → **Hit** or **Miss**. Automatic modifiers are listed and can be switched off.
- **What happens on a hit, by itself:**
  - The Ripping Rapids combo, Erosion, Coils, the Phase chain and Great Circulation.
  - Listening, the Seven Po, Cook Ding's seams and limbs, Repetition, and the Ledger on both sides.
  - Tasting with the Three Drops, Shockwaves and Cavitation, and the Autumn temp-HP prompt.
- **Prompts appear above every tab when something needs a decision.** That covers: the combo about to drop, 0 HP (Corpse Liberation or Mastery of Death), Last Breath, the Drowned Moon, initiative, the Autumnal Equinox, Mánagarmr and Mehter's fourth step.
- **Targets don't track enemy HP or AC.** They keep counts instead (damage dealt, % of max HP dealt, AC lost, max HP deducted), matching the party sheets. Press **Down** when the DM says a creature drops, and mark **below ¼** when the DM says so.
- **The save is new.** The sheet saves under a new key (`aysu_v5:sheet`), so it starts fresh; the old v4 save isn't carried over. Export and Import save files are on the Character tab.

## What Start turn, End turn and End round do

- **Start turn:**
  - The year turns. You can set it to Hold, Leap, the Solstice Loop or the Intercalary Month ahead of time.
  - The season's Node fires. The Solstices grow Succession, and Summer gives an extra action.
  - The moon wanes (the pack steps out).
  - Tasted shapes do their poison damage, and swallowed creatures take acid.
  - Merging with the Dao gives +10 Ki and +5 Coils.
  - Ki comes in from Resonance and Combo 70, and Water's Welcome and Radiant Tide heal.
  - Shockwaves and the Walking Tide move, Mehter advances, Flooding deals its damage, and persisting strikes are reminded.
- **End turn:**
  - The combo-drop check runs.
  - Effects and statuses tick, and Hunger, Praxis and the lunar phase count down.
  - "Didn't move" gives its Coils.
  - Last Breath fades, Empty and Listening count down, and Cavitation lands.
  - Once-per-turn uses reset.
  - Pangu's Death turns the year a second time.
- **End round:**
  - The Slack check runs on Coils.
  - Po settle back.
  - The hound's hunger is checked.
  - Shockwaves age, the Walking Tide runs down and Interdicts count down.
  - Actions refill, **Dynamic Reactions refresh (Nameless God ruling: end of round)**, and the round counter goes up.

## Open questions for the DM

None left from this rebuild. **Turning Year Strain** was answered by the Half Transcendence patch (holding the same season a third turn in a row). See `aysu-half-transcendence.md` for that patch and its open questions.

## Answered (Dec 14)

- **Praxis:** swaps everything, hit dice and HP included (60d10).
- **Headbutt:** left as is, with no damage profile.
- **Limb dice:** old +5, then +1 at Sifu 22, 25 and 28.
- **Druid slots:** druid 20 base, plus the Nemeton 9ths.
- **First Start turn:** the starting season turns at Aysu's first Start turn, as the sheet already does.
