# Aysu Harika · Half Transcendence patch

The DM's Half Transcendence patch, applied to `aysu.html`. Numbers assume Sifu 30 / Nemeton 22, PB +8, WIS +11, DC 27, 75 Ki, 832 HP.

There's a new **Rahmet** tab (Gates, Resonant Shape, Mortal Damage, Flow Rate, the Djinn). Rain and Strain stay on the **KÖS · Tides** tab. All the new rules text is in the Kit, under the new **Transcendence** source.

## What changed on the sheet

### Rahmet (was Pilgrim's Praxis: The New Moon)
- Renamed everywhere. It costs **24 Ki** (was 28), or is free at Combo 40, and lasts 5 rounds. The stance chip now says "24 Ki · 5 rounds" instead of "30/30".
- **The moon enters at Gibbous.** If Aysu wears fewer than three layers, the sheet adds "Rahmet moonlight" layers (4d12 + WIS cold) to make three. They fade when Rahmet ends.
- **The moon doesn't wane** while Rahmet holds.
- **The floor is written in one place:** all three stances, Sifu 30 / Nemeton 30, Resonance that can't be lost, and no Flow Rate.
- **Creed: Ebb and Creed: Flow are removed:** the Creed chips, the "Creed: Ebb" attack and the Kit entry. The separate Crashing Tide "Ebb/Flow cycle" prompt is a different feature and stays.

### Dört Kapı · The Four Gates
- **Which Gate is open:** while Rahmet holds, the season in the Grove is the open Gate. It's shown in the top bar, on the stance card and on the Rahmet tab.
- **Entering a season** (when the year turns at Start turn) logs the Gate's weather and fires its one-time effects:
  - **Şeriat:** +5 Coils and two Succession stages.
  - **Tarikat:** the first Fa Jin each round costs no Coils.
- **Perks that switch on by themselves while their Gate is open:**
  - **Şeriat:** Hua Jin's left-over soak turns into temp HP at full value instead of half (see question 2).
  - **Tarikat:**
    - Members cost no Wild Shape use.
    - Moon-weapons (layers, resonances and pack) get +2 dice, so 4d12 becomes 6d12.
    - Swell costs are free (Anchor, Breakwater, Mehter and The Narrows).
  - **Marifet:** the Keystone costs no use, and the DM's answer is always correct.
  - **Hakikat:**
    - Hour of the Long Dusk costs no Ki, and every live target is paralyzed with no save.
    - Interdict costs no use.
    - At Flooding, the Intercalary Month is free once per Praxis.
- **Notes the sheet shows but doesn't track:** Student of Two Masters firing free, the Tarikat Phase rider on Shockwaves, and each Gate's weather.
- **KÖS answers to the Gate:** each Shockwave hit's log line includes the open Gate's KÖS effect (standing water, free Swell, located with no cover, or a frozen lane).

### The Rain, by stage and by Gate (KÖS tab)
- **Damage by stage:** 2% at Rain, 4% at Downpour, 7% at Flooding.
- **Ally healing:** Swell at Rain, then Swell + WIS from Downpour.
- **Strain from the rain:** +1 at Downpour and +1 more at Flooding, as before.
- **Flooding's 5%** each Start turn is now Mortal Damage.
- **The rain button follows the open Gate:**
  - **Şeriat:** the rain heals allies. Each enemy has a "healed since its last turn" button that deals double the percent. A once-per-round "Rain holds an ally at 1" button.
  - **Tarikat:** lightning that ignores resistance. A "failed the WIS save" button steals a Dynamic Reaction. Stolen reactions are added on top of your maximum until Rahmet ends.
  - **Marifet:** necrotic. Targets are marked "can't regain HP". A button logs naming a defense aloud.
  - **Hakikat:** cold. The speed note follows the stage, and at Flooding targets are marked "Frozen into the ice".

### Strain
- **Every level:** −1 to attacks and saves, and **healing Aysu receives is halved** (not while he wears Natalie).
- **3+:** Flow Rate drops by 1 per level past the second, and Hua Jin converts at half even under Şeriat.
- **5+:** no temp HP, and Mortal Damage stops healing back.
- **7+:** 2% of his maximum per level as Mortal Damage at each Start turn.
- **Turning Year Strain is defined now** (it was marked TBD). Holding the same season a third turn in a row gives +1: the first Hold is free, and the second Hold in a row adds Strain. A Leap gives none.

### Mortal Damage, one rule
- **What it does:**
  - It comes straight off current HP **and lowers max HP**.
  - Temp HP and ADR can't touch it.
  - It's capped at 30% of his maximum per round.
- **Recovery:** after three full rounds with no new Mortal Damage, max HP returns. Strain 5+ or a broken pact with Natalie switches recovery off.
- **Sources moved onto this rule:**
  - a Member disabled (10%)
  - a layer torn away (5%)
  - the hound not fed (10%)
  - Flooding (5%)
  - Strain 7+
  - tearing off a resonance (10%)
  - Natalie's broken pact (not capped)
- **The top bar** shows "Mortal −N" and the clean-round count.
- **Hanes Taliesin's poison** isn't Mortal Damage. ADR and resistance can't reduce it, but temp HP still absorbs it, and it never applies to resonances.

### Ki
- **Flow Rate:** at most PB + 2 (10) Ki spent per turn, +1 per resonant layer worn, −1 per Strain level past the second, and no limit in Rahmet.
  - The sheet refuses any action that would go past it and says why.
  - Hand edits to the Ki box don't count.
  - Ki lost because the maximum dropped (a swap or disciples) doesn't count either.
  - The top bar shows "Flow X/Y this turn".
- **Ki ⇄ Wild Shape:** a free action once per turn: 5 Ki → 1 use, or 1 use → 5 Ki. The buttons are in the Ki tracker and on the Rahmet tab.
- **Combo 70** is unchanged.

### The level split
- **Swap ⇄ is a free action at the start of your turn** (it was a bonus action), once per turn while in combat.
- **While Resonant, the lower class counts as 26** for features and tables (Ki, Wild Shape, Grove, slots). Hit dice stay at 52.
- **Wild Shape on a swap:** the maximum moves and current uses never rise. Swapping down caps them. The sheet already worked this way.

### Three-Step Resonance and other reworks
- **Three-Step Resonance:** dropping to 0 HP no longer ends Resonance. Only a long rest (or an actual death) does.
- **Gargantuan, unified:** layers, resonances and Members count together, and 3+ in total shows the Gargantuan tag.

### Resonant Shape (Rahmet tab)
- **Wearing:** a bonus action and 1 Wild Shape use.
  - The resonance takes one of the four layer slots. If the slots are full in Rahmet, it replaces a moonlight layer.
  - Its Moon-weapon shows up in the attack builder under Moon, with its damage type and rider.
- **Bloom:** only the resonance whose season is holding blooms.
  - **Natalie (Spring):** she carries all his Strain, so the penalty goes to 0 and comes back when the season moves on. Mortal Damage splits evenly, with his half rounded in his favour, and her absorbed total is tracked.
  - **Celeste (Summer):** her hits log "an ally regains half", plus the radiant-ignores-resistance note.
- **The waning:** a resonance layer steps out as a **Double** (10% of his max in HP, two at most). Anything past the second leaves.
- **Natalie's Double at 0 breaks the pact:**
  - All Strain comes back.
  - He takes everything she absorbed, ignoring the cap.
  - She's locked until a long rest, and Mortal Damage recovery switches off.
- **"Acted against her Desire":** tears the layer off for 10% Mortal Damage and locks that resonance until a long rest.
- **Celeste's "an ally dropped to 0"** button ends her Bloom and locks her for the encounter.

### Desire of the Djinn
- Four toggles: The Tide (Hakikat), Cyra Blackwell (Tarikat), Ruzgar (Şeriat), The Mountain (Marifet). Each one shows on its Gate card.
- The deepened Gates aren't written yet, so marking a boss defeated changes nothing else.

## Tested
- A scripted fight in a headless browser walked through every Gate in order: Rahmet entry, the free Members, Keystone and Hour, +2 Moon-weapon dice, rain by stage and Gate, reaction stealing, Turning Year Strain, halved healing, the Flow Rate refusal, Ki ⇄ Wild Shape, Mortal Damage's 30% cap and three-round recovery, Natalie's Bloom and split, her Double stepping out and breaking the pact, and Resonant 26. All 33 checks passed.
- Every button on every tab was clicked with no errors.
- A save from the current live sheet, taken mid-Praxis, loads cleanly.

## Questions for the DM
1. **Flow Rate vs the Ledger.** Flow is PB + 2 (10) plus 1 per resonant layer, so outside Rahmet his ceiling is 12 with both resonances worn. The patch says a full 20-Ki Ledger needs "Rahmet or four resonant layers", but four would only make 14, and he has two resonances. Is the per-layer bonus meant to be bigger?
2. **Hua Jin converting.** The Sifu doc's Hua Jin only reduces damage. The patch mentions it "converting at half" (full under Şeriat) and "Hua Jin temp HP". The sheet turns any Hua Jin soak beyond the incoming hit into temp HP at half value (full under Şeriat, half again at Strain 3+). Is that the intended rule?
3. **Gibbous on entry.** When he wears fewer than three layers, should Rahmet add placeholder moonlight layers (what the sheet does now), or only set the age?
4. **The Gate already holding.** When Rahmet starts, the season already holding counts as the open Gate for its ongoing perks. Its one-time entry effects (Şeriat's +5 Coils and two stages) wait until a season is actually entered. Is that right?
5. **Resonance 26 and HP.** While Resonant, the lower class counts as 26 for features and tables, but hit dice and HP stay at 52 levels. Rahmet's 30/30 swaps HP, so should Resonance's 26 do the same?
