# Aysu Harika · v5 rebuild (Sifu 30 / Nemeton 22)

Aysu's respec: the monk line is now **Sifu** (prestige monk, Gate of the Long Dusk) and the druid line is **Nemeton** (prestige druid, Aesa Éscai Ring). All Inquisitive Rogue features are gone. The old monk and Moon druid features stay; the prestige classes upgrade them.

The sheet was rebuilt from scratch so it's easier to use at the table. It still runs on Nameless God rulings.

## The level split

- **Cycling the split.** Aysu cycles between **Sifu 30 / Nemeton 22** and **Sifu 22 / Nemeton 30** as a **bonus action**, using the **Swap ⇄** button in the top bar.
- **Praxis.** Pilgrim's Praxis gives **Sifu 30 / Nemeton 30** for its 5 rounds.
- **What follows the split:**

| | Sifu 30 · Nemeton 22 | Sifu 22 · Nemeton 30 | Praxis 30 · 30 |
|---|---|---|---|
| Ki (−3 per disciple) | 75 | 54 | 75 |
| Coil max | 30 | 12 | 30 |
| Limb dice added | +6 | +4 | +6 |
| Wild Shape uses | 6 | 10 | 10 |
| Grove | 60 ft | 300 ft | 300 ft |
| Members | 2 | all 6 | all 6 |
| 9th-level slots | 2 | 6 | 6 |

- **Gating.** Features above the current level (for example Four Ounces at Sifu 23, Succession at Nemeton 24) show a "needs" tag and are greyed out until you swap.

## Numbers

- **Ability scores:** STR 27, DEX 52, CON 22, INT 28, WIS 32, CHA 11, from the new Google Sheet. The Equinox stat swaps (Reflection, Rotation) still apply.
- **HP: 832.** That's 52 levels × (d10 max 10 + CON +6). The Google Sheet's class rows add to 832; its 1664 box is doubled. HP still follows effective CON in Half Wendigo.
- **Other derived numbers:**
  - AC 43 (10 + DEX + WIS + trident in Crashing Tide).
  - Initiative +31.
  - Ki save DC 27.
  - Attack +29.
- **Limb weapons:**
  - Base dice: Fists 5d6, Elbow 4d12, Kicks 3d20, Knees 8d6.
  - The Sifu table's Limb Dice are added on top (the DM's ruling from November):
    - At Sifu 30: **Fists 11d6, Elbow 10d12, Kicks 9d20, Knees 14d6**.
    - At Sifu 22: 9d6, 8d12, 7d20, 12d6.
- **Spell slots:** druid 20 (4/3/3/3/3/2/2/1/1), plus the Nemeton's extra 9th-level slots, plus the 5 Arch Magi slots.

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
  - **Ki** with **Frustration** pips.
  - **Ripping Rapids:** hit +1, switch +3, miss, the current tier and the next tier.
  - **Defense** in the stance's colour: **AC, Speed, ADR, Initiative**, DC, PB and attack, with ±AC, ±speed and **ADR** boxes. ADR comes off each hit before temp HP. Nameless God rulings give Aysu no armor ADR, so it starts at 0; enter one if the DM gives you a flat reduction.
  - **Coils · Wild Shape · Swell**, plus the current season, moon and Members.
  - **Status row:** active statuses, what they change, and + status.
  - Start turn / End turn / End round, the level split with **Swap ⇄**, and **Hide trackers** (collapses the trackers to a one-line summary).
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
  - Dynamic Reactions refresh.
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
  - Actions refill and the round counter goes up.

## Open questions for the DM

1. **Praxis 30/30 and HP.** Does Praxis add hit dice (more HP), or only features? The sheet keeps 52 levels of hit dice.
2. **Turning Year Strain.** The KÖS module says Strain can come "from the Turning Year", which is now Aysu's Nemeton feature. What gives that Strain? The counter is there, marked TBD.
3. **Headbutt.** It's listed as a Persistence weapon but has no damage profile.
4. **Google Sheet mismatches.** The Google Sheet still shows limb weapons at +5 dice, druid-18 spell slots and a 1664 HP box. The site uses the Sifu table, druid 20 + Nemeton slots, and 832 HP.
5. **First Start turn.** When initiative is rolled, does the starting season hold through Aysu's first turn, or turn at once? The sheet turns it at his first Start turn, as the Turning Year text reads.
