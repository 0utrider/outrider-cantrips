/**
 * The module's settings pages, as data for the Outpost Panel, which draws them (scripts/lib/outpost-bridge.js).
 * Settings and their texts come from the feature registry (scripts/features/index.js): one page per feature,
 * with the feature's `groups` as headings on it. Here a page gets its name, its icon and its place in the menu.
 *
 * Only what applies to the world's system is listed: the features that run on it, and of their settings the
 * ones with no `systems` list or one that names it.
 */
import { DATA_ID, I18N_ROOT, MACRO_FOLDER, PACKAGE_ID, prodActive } from "./constants.js";
import { featureSettings } from "./feature-settings.js";
import { activeFeatures } from "./features/index.js";
import { onSystem } from "./system.js";

const S = `${I18N_ROOT}.Settings`;

/** The class each QoL feature serves: its page carries the class's name. */
const CLASSES = {
  encore: "Bard",
  kineticist: "Kineticist",
  "psychic-amps": "Psychic",
  "familiars-echo": "Witch",
};

/** Page icons by feature id. */
const ICONS = {
  encore: "fa-solid fa-music",
  kineticist: "fa-solid fa-fire",
  "psychic-amps": "fa-solid fa-brain",
  "familiars-echo": "fa-solid fa-hat-wizard",
  homebrew: "fa-solid fa-flask",
};

/** A field is greyed while it has no effect: it needs one of these other settings to be on. */
const NEEDS = {
  "psychic-amps.cardPalette": ["psychic-amps.cards"],
  "encore.cardPalette": ["encore.cards"],
  "familiars-echo.cardPalette": ["familiars-echo.cards"],
  "homebrew.cantripMasteryStabilize": ["homebrew.cantripMastery"],
  "homebrew.cantripMasteryBlast": ["homebrew.cantripMastery"],
  "homebrew.cardPalette": ["homebrew.cantripMastery", "homebrew.spellAbilityDamage"],
};

/** A setting registered with `choices` is a drop-down; every other one is a switch. */
function field(settings, key) {
  const name = settings.fullKey(key);
  const { choices } = game.settings.settings.get(`${DATA_ID}.${name}`);
  return {
    key: name,
    label: settings.name(key),
    hint: settings.hint(key),
    ...(choices ? { type: "select", options: Object.entries(choices) } : { type: "switch" }),
    ...(NEEDS[name] && { needs: (form) => NEEDS[name].some((other) => form.value(other)) }),
  };
}

/** Kineticist has nothing to set: its page says where the Blast Control macro is. */
const blastControl = () => ({
  key: "kineticist.blastControl",
  type: "note",
  label: `${S}.Kineticist.BlastControl.Name`,
  hint: `${S}.Kineticist.BlastControl.Hint`,
});

function page(feature) {
  const settings = featureSettings(feature.id, feature.i18nKey);
  const shown = Object.keys(feature.settings ?? {}).filter((key) => onSystem(feature.settings[key].systems));
  const grouped = new Set(Object.values(feature.groups ?? {}).flat());
  const fields = (keys) => keys.map((key) => field(settings, key));
  const byClass = CLASSES[feature.id];
  const own = fields(shown.filter((key) => !grouped.has(key)));
  if (feature.id === "kineticist") own.unshift(blastControl());
  const groups = [
    { fields: own },
    ...Object.entries(feature.groups ?? {}).map(([id, keys]) => ({
      title: settings.group(id),
      fields: fields(keys.filter((key) => shown.includes(key))),
    })),
  ].filter((group) => group.fields.length);
  return {
    id: feature.id,
    label: game.i18n.localize(byClass ? `${S}.Classes.${byClass}` : settings.category),
    icon: ICONS[feature.id] ?? "fa-solid fa-wand-sparkles",
    group: byClass ? `${S}.Categories.Qol` : `${S}.Categories.HouseRules`,
    gm: true, // world settings: players have nothing to set
    status: () => ({ usable: true, note: settings.categoryHint }),
    groups,
  };
}

/** The declaration, or null for a dev build that stays idle. Read once the settings are registered. */
export function declaration() {
  if (prodActive()) return null;
  const pages = activeFeatures().map((feature) => ({ page: page(feature), byClass: !!CLASSES[feature.id] }));
  return {
    schema: 1,
    id: DATA_ID,
    title: "Outrider's Cantrips",
    image: `modules/${PACKAGE_ID}/assets/outrider-cantrips.webp`,
    // The classes in name order, then the house rules.
    sections: pages
      .filter((p) => p.page.groups.length)
      .sort((a, b) => b.byClass - a.byClass || a.page.label.localeCompare(b.page.label, game.i18n.lang))
      .map((p) => p.page),
    macros: { folder: MACRO_FOLDER.id },
  };
}
