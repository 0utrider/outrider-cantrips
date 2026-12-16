# Outrider's Cantrips

<div align="center">

[![Part of Outrider's Outpost](https://img.shields.io/badge/Part%20of-Outrider%27s%20Outpost-7000d6?style=for-the-badge)](https://0utrider.github.io/outpost/)
[![Available on Foundry Package Browser](https://img.shields.io/badge/Foundry-Package%20Page-7000d6?style=for-the-badge)](https://foundryvtt.com/packages/outrider-cantrips)

</div>

Suite of RAW-compatible Quality of Life modifications for Pathfinder 2 (PF2e) and Starfinder 2
(SF2e) Cantrips and cantrip-like abilities, with a growing set of *optional* Homebrew house
rules. All for use within [Foundry VTT](https://foundryvtt.com/), part of the
[Outrider's Outpost](https://0utrider.github.io/outpost/) collection.

<p align="center"><img src="docs/demo-amp.webp" alt="A Psychic's Daze cantrip, amped and under Cantrip Mastery, showing the module's Amp and Mastery callouts and tags on the chat card" width="180"></p>

All settings live in the module's own panel: **Game Settings -> Configure Settings -> Outrider's Cantrips ->
Open Settings Panel**, with a tab per class plus Homebrew, and a search box. Each setting has its own reset button,
**Reset Defaults** resets them all, and nothing is stored until you save. The **Macros** button opens the module's
macro folder.

## Quality of Life

**Enabled by default.** These follow Rules as Written (RAW).
Class-specific options only show in their respective game system's Settings.

## Homebrew

**Off by default.** Turn on only what you want at the table. Works on PF2e and SF2e.

## Contents

- Four compendiums: Feats (PF2e), Feats (SF2e), Macros (PF2e), Spells (PF2e).
- The compendiums sit in the shared "Outrider's Mods" folder alongside every other Outrider
  module. The macros are also synced into the Macros sidebar tab, under
  "Outrider's Mods / Cantrips".

## Features

### Quality of Life

| Feature | Default | What it does |
|---|---|---|
| Psychic Amps | on | A per-cast "Amp?" prompt for the Psychic class's psi cantrips, covering all six Conscious Minds, plus the amp effects the system only describes in text (Daze, Forbidden Thought, Shatter Mind, Telekinetic Rend, Phase Bolt, Ghostly Shift, Guidance, Contagious Idea, Frostbite, and Telekinetic Hand's Shove and Disarm rolled as a real spell attack). |
| Encore | on | A per-cast prompt for the Bard's composition spellshapes, Lingering Composition and Fortissimo Composition, with the Performance check rolled automatically and the result applied. |
| Familiar's Echo | on | A per-cast prompt for the Witch's patron familiar ability on a Cast or Sustained hex, plus a Sustain button on the hex's own chat card. |
| Kineticist shortcuts | n/a | One macro, Blast Control: a dialog to set Elemental Blast's action cost and each element's damage type (the same controls as the sheet), with a Blast! button that rolls it, and damage-type themed attack and damage cards. No setting, since there is nothing to turn off. Replaces the old Toggle Elemental Blast and Cycle Elemental Blast Damage macros, whose copies on a hotbar keep working but are deprecated. |

Each feature's chat cards get a small colored callout and tag, in a palette chosen per feature
(six fixed options, plus a "Player Color" choice that matches the caster's own chat color).

### Homebrew

| Feature | Default | What it does |
|---|---|---|
| Cantrip Mastery | off | A feat (Feats compendium) that adds a +1 untyped bonus to cantrip attack rolls and DCs, plus the caster's spellcasting attribute modifier to a cantrip's damage, healing, or temporary Hit Points. |
| Stabilize also heals | on (sub-option) | With Cantrip Mastery on, casting Stabilize also heals the target by the same modifier. Needs an active GM connected. |
| Cantrip Mastery for Elemental Blast | off | PF2e only. With Cantrip Mastery also on, a character with the feat gains a +1 untyped bonus to Elemental Blast's attack and damage rolls. |
| Spellcasting Modifier | off | The same damage/healing boost as Cantrip Mastery's core benefit, table-wide, with no feat required. |

## Roadmap

SF2e-native Quality of Life automation is being scoped for a later release: Technomancer's Overclock Gear
and Jailbreak Spell, and Witchwarper's Spellsurge Ammo, are the current candidates. PF2e's Bard,
Psychic, Witch, and Kineticist have no SF2e equivalent, so this is new automation built for
Starfinder's own classes, not a port.

## Install

Paste this manifest URL into **Add-on Modules → Install Module**:

```
https://github.com/0utrider/outrider-cantrips/releases/latest/download/module.json
```

## License

GPL-3.0-or-later. See `LICENSE`.
