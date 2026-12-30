# Outrider's Cantrips

<div align="center">

[![Part of Outrider's Outpost](https://img.shields.io/badge/Part%20of-Outrider%27s%20Outpost-7000d6?style=for-the-badge)](https://0utrider.github.io/outpost/)
[![Available on Foundry Package Browser](https://img.shields.io/badge/Foundry-Package%20Page-7000d6?style=for-the-badge)](https://foundryvtt.com/packages/outrider-cantrips)

<img src="media/hero.webp" width="800" alt="The Amp Psi Cantrip prompt open over a battle map, asking whether to spend 1 Focus Point to amp Daze. Beside it in chat, an amped Daze card with its Amp tag and highlighted amp text.">

*Cast the cantrip. Answer one question. The rest is done.*

</div>

Amps, compositions, hexes, and Elemental Blasts come with decisions and bookkeeping that the game system leaves to you.
This [Foundry VTT](https://foundryvtt.com/) module asks at the moment you cast, applies the result, and marks the chat card
so the table can see what happened.

- **Rules as written.** The Quality of Life features change no rules, and are on by default.
- **House rules are optional.** Everything under Homebrew is off until a GM turns it on.
- **Pathfinder 2e and Starfinder 2e.** The class features are for PF2e classes. Homebrew works in both systems.

**Needs Foundry VTT v14 and [libWrapper](https://foundryvtt.com/packages/lib-wrapper).** On v13, stay on
[1.2.0](https://github.com/0utrider/outrider-cantrips/releases/tag/v1.2.0).

## Install

Paste this manifest URL into **Add-on Modules → Install Module**:

```
https://github.com/0utrider/outrider-cantrips/releases/latest/download/module.json
```

To change its settings, also install [Outrider's Outpost](https://github.com/0utrider/outpost). See [Settings](#settings).

## Quality of Life

<p align="center"><img src="media/cast.gif" width="600" alt="Casting Daze asks whether to amp it, and the amped card appears in chat. Casting Courageous Anthem asks about Lingering Composition, rolls Performance, and marks the card with the result."></p>

### Psychic: amps

Casting a psi cantrip asks whether to amp it, and with which amp, if you have a Focus Point to spend. It covers all six
Conscious Minds.

The module also handles amp effects that the system only describes in text: Daze, Forbidden Thought, Shatter Mind,
Telekinetic Rend, Phase Bolt, Ghostly Shift, Guidance, Contagious Idea, and Frostbite. Two macros roll the Shove and Disarm of an
amped Telekinetic Hand as a spell attack.

### Bard: compositions

Casting a composition cantrip offers **Lingering Composition** or **Fortissimo Composition**, if you have it. The module fills in a DC
you can change, rolls Performance, and spends the Focus Point only when the check succeeds. Effects dragged from the card
carry the longer duration or the higher bonus.

### Witch: hexes

Casting a hex asks whether to use your patron's familiar ability, and on whom, then applies it. This covers seven patrons; the others
keep the system's reminder on the card. Sustained hexes get a
**Sustain** button on their card, which asks again. A second hex in the same turn gets a warning.

### Kineticist: Blast Control

<p align="center"><img src="media/blast-control.webp" width="700" alt="The Blast Control window for a kineticist with fire and air, with actions, range, multiple attack penalty, and a damage type for each element, next to the Fire Blast card it rolled"></p>

One macro for Elemental Blast: actions, range, multiple attack penalty, and the damage type of each element, with a **Blast!**
button. Attack and damage cards take on the look of their damage type. Select your kineticist's token, then run it from
**Outrider's Mods / Cantrips** in the Macros sidebar.

### Card colors

<p align="center"><img src="media/cards.webp" width="760" alt="Three chat cards: Courageous Anthem with a Lingering Composition result, an amped Daze, and Evil Eye with the patron's familiar ability applied"></p>

Psychic, Bard, Witch, and Homebrew cards each have their own palette: six fixed ones, or **Player Color**, which follows the color of
whoever cast the spell.

## Homebrew

All off by default, for PF2e and SF2e unless noted.

| House rule | What it does |
|---|---|
| **Cantrip Mastery** | For casters with the Cantrip Mastery feat from the Feats compendium: adds their spellcasting attribute modifier to a cantrip's damage, healing, or temporary Hit Points. The feat's own +1 to cantrip attack rolls and DCs works with or without this. |
| **Stabilize also heals** | Part of Cantrip Mastery, on with it. Stabilize also heals the target by that modifier. |
| **Cantrip Mastery for Elemental Blast** | PF2e only, and needs Cantrip Mastery on. The feat also gives +1 to Elemental Blast's attack and damage rolls. |
| **Spellcasting Modifier** | Every caster adds the modifier to cantrip damage and healing, with no feat needed. With both on, the feat adds 1 more, not the modifier twice. |

Effects that land on someone else's creature, such as a familiar ability or the healing from Stabilize, need a GM connected.

## Settings

<p align="center"><img src="media/settings.webp" width="760" alt="The Outpost Panel at the Psychic page of Cantrips, with a switch for each option and a drop-down for card colors"></p>

Settings are for the GM, and live in [Outrider's Outpost](https://github.com/0utrider/outpost), one window for every Outrider
module. Open it from **Game Settings → Configure Settings → Cantrips → Open Settings Panel**. There is a page for each
class and one for Homebrew, and nothing is stored until you save.

Without Outpost the module keeps working on the settings it has, but they cannot be changed, and it shows a GM where to get
it. A later version will require it.

## What is in the box

- **Compendiums:** Feats (PF2e), Feats (SF2e), Macros (PF2e), and Spells (PF2e), in the shared "Outrider's Mods" folder.
- **Macros:** Blast Control, and Telekinetic Hand's Shove and Disarm, also placed in the Macros sidebar.

## Roadmap

Next up is automation for Starfinder's own classes. The current candidates are the Technomancer's Overclock Gear and Jailbreak
Spell, and the Witchwarper's Spellsurge Ammo.

## License

GPL-3.0-or-later. See `LICENSE`.
