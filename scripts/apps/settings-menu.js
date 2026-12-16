import { DATA_ID, I18N_ROOT, MACRO_FOLDER, PACKAGE_ID } from "../constants.js";
import { activeFeatures } from "../features/index.js";
import { featureSettings } from "../feature-settings.js";
import { onSystem } from "../system.js";

const { ApplicationV2 } = foundry.applications.api;

/** Class prefix. A literal, so styles/main.css matches in a dev build too. */
const CSS = "ocn";
const OUTPOST_URL = "https://0utrider.github.io/outpost/";

/** The class each QoL feature serves: its tab carries the class's name. */
const CLASSES = {
  encore: "Bard",
  kineticist: "Kineticist",
  "psychic-amps": "Psychic",
  "familiars-echo": "Witch",
};

/** Tab icons by feature id. */
const ICONS = {
  encore: "fa-solid fa-music",
  kineticist: "fa-solid fa-fire",
  "psychic-amps": "fa-solid fa-brain",
  "familiars-echo": "fa-solid fa-hat-wizard",
  homebrew: "fa-solid fa-flask",
};

/** A row is hidden while it has no effect: it needs one of these other settings to be on. */
const NEEDS = {
  "psychic-amps.cardPalette": ["psychic-amps.cards"],
  "encore.cardPalette": ["encore.cards"],
  "familiars-echo.cardPalette": ["familiars-echo.cards"],
  "homebrew.cantripMasteryStabilize": ["homebrew.cantripMastery"],
  "homebrew.cantripMasteryBlast": ["homebrew.cantripMastery"],
  "homebrew.cardPalette": ["homebrew.cantripMastery", "homebrew.spellAbilityDamage"],
};

const T = (key, data) => {
  const full = `${I18N_ROOT}.Settings.Menu.${key}`;
  return data ? game.i18n.format(full, data) : game.i18n.localize(full);
};
const esc = (s) => foundry.utils.escapeHTML(String(s));

/**
 * The one entry Outrider's Cantrips shows in Foundry's module settings list,
 * laid out like the other Outrider modules: the module icon and a search field
 * on top, a tab for each class and one for Homebrew, and Reset Defaults and Save
 * below. The class tabs are in name order under "Quality of Life", set apart from
 * Homebrew by a rule. Each group a feature declares gets a heading in its panel.
 * A setting registered with `choices` is a drop-down; every other one is a
 * switch. Kineticist has no settings: its tab leads to the Blast Control macro.
 *
 * Only what applies to the world's system is listed: features that run on it,
 * and of their settings, the ones with no `systems` list or one that names it.
 *
 * Every field has its own reset button and the footer has "Reset Defaults". Both
 * change the form only; nothing is stored until Save, and Save writes only what
 * changed. A changed field is marked, and the mouse wheel never edits a value.
 * The DOM is built in _renderHTML, no template file.
 */
export class CantripsSettingsMenu extends ApplicationV2 {
  static DEFAULT_OPTIONS = {
    id: `${DATA_ID}-settings`,
    tag: "form",
    classes: [`${CSS}-settings`],
    window: { title: `${I18N_ROOT}.Settings.Menu.Title`, icon: "fa-solid fa-wand-sparkles", resizable: true },
    position: { width: 860, height: 620 },
    actions: {
      // not "tab": that name is Foundry's own tab action
      pickTab: CantripsSettingsMenu.#onTab,
      reset: CantripsSettingsMenu.#onReset,
      resetAll: CantripsSettingsMenu.#onResetAll,
      openMacros: CantripsSettingsMenu.#onOpenMacros,
      openOutpost: () => window.open(OUTPOST_URL, "_blank", "noopener,noreferrer"),
    },
    form: { handler: CantripsSettingsMenu.#onSubmit, closeOnSubmit: false, submitOnChange: false },
  };

  #tab = null;
  #query = "";
  #base = new Map(); // full key -> what the field held when it was drawn

  /** The setting keys of a feature that this world's system shows. */
  static #keys(feature) {
    return Object.keys(feature.settings ?? {}).filter((key) => onSystem(feature.settings[key].systems));
  }

  /** The tabs: the classes in name order, then the features that serve no single class. */
  static #sections() {
    return activeFeatures()
      .filter((feature) => CLASSES[feature.id] || CantripsSettingsMenu.#keys(feature).length)
      .map((feature) => {
        const settings = featureSettings(feature.id, feature.i18nKey);
        const byClass = CLASSES[feature.id];
        const title = game.i18n.localize(byClass ? `${I18N_ROOT}.Settings.Classes.${byClass}` : settings.category);
        return { feature, settings, byClass: !!byClass, title };
      })
      .sort((a, b) => b.byClass - a.byClass || a.title.localeCompare(b.title, game.i18n.lang));
  }

  /** The registered data of a setting, by its full key. */
  static #data(name) {
    return game.settings.settings.get(`${DATA_ID}.${name}`);
  }

  static #choices(name) {
    const choices = CantripsSettingsMenu.#data(name)?.choices;
    return choices ? Object.entries(choices).map(([value, label]) => [value, game.i18n.localize(label)]) : null;
  }

  static #rowHtml(settings, key) {
    const name = settings.fullKey(key);
    const label = esc(game.i18n.localize(settings.name(key)));
    const choices = CantripsSettingsMenu.#choices(name);
    const value = settings.get(key);
    const fallback = CantripsSettingsMenu.#data(name).default;
    const shown = choices ? (choices.find(([c]) => c === fallback)?.[1] ?? fallback) : T(fallback ? "On" : "Off");
    const reset = esc(T("Reset", { value: shown }));
    const control = choices
      ? `<select name="${name}" aria-label="${label}">${choices
          .map(([c, text]) => `<option value="${esc(c)}"${c === value ? " selected" : ""}>${esc(text)}</option>`)
          .join("")}</select>`
      : `<label class="${CSS}-set-toggle"><input type="checkbox" name="${name}" aria-label="${label}"${value === true ? " checked" : ""}><span class="${CSS}-set-slider"></span></label>`;
    return `
      <div class="${CSS}-set-row" data-row="${name}">
        <div class="${CSS}-set-text"><strong>${label}</strong><p>${esc(game.i18n.localize(settings.hint(key)))}</p></div>
        <div class="${CSS}-set-controls">
          ${control}
          <button type="button" class="${CSS}-set-reset-field" data-action="reset" data-key="${name}" data-tooltip="${reset}" aria-label="${reset}"><i class="fa-solid fa-rotate-left"></i></button>
        </div>
      </div>`;
  }

  static #macrosButton(extra = "") {
    return `<button type="button"${extra} data-action="openMacros" data-tooltip="${esc(T("MacrosHint"))}"><i class="fa-solid fa-code"></i> ${esc(T("Macros"))}</button>`;
  }

  static #blastRow() {
    return `
      <div class="${CSS}-set-row">
        <div class="${CSS}-set-text"><strong>${esc(T("BlastControl"))}</strong><p>${esc(T("BlastControlHint"))}</p></div>
        <div class="${CSS}-set-controls">
          ${CantripsSettingsMenu.#macrosButton()}
        </div>
      </div>`;
  }

  static #panelHtml({ feature, settings, title }) {
    const shown = CantripsSettingsMenu.#keys(feature);
    const grouped = new Set(Object.values(feature.groups ?? {}).flat());
    const rows = (keys) => keys.map((key) => CantripsSettingsMenu.#rowHtml(settings, key)).join("");
    const groups = Object.entries(feature.groups ?? {})
      .map(([id, keys]) => {
        const own = keys.filter((key) => shown.includes(key));
        if (!own.length) return "";
        return `<div class="${CSS}-set-group"><h4>${esc(game.i18n.localize(settings.group(id)))}</h4>${rows(own)}</div>`;
      })
      .join("");
    return `
      <header class="${CSS}-set-panel-head"><h3>${esc(title)}</h3></header>
      <p class="${CSS}-set-panel-note">${esc(game.i18n.localize(settings.categoryHint))}</p>
      ${feature.id === "kineticist" ? CantripsSettingsMenu.#blastRow() : ""}${rows(shown.filter((key) => !grouped.has(key)))}${groups}`;
  }

  async _prepareContext() {
    return {};
  }

  async _renderHTML() {
    const sections = CantripsSettingsMenu.#sections();
    if (!sections.some((s) => s.feature.id === this.#tab)) this.#tab = sections[0]?.feature.id;
    const active = (id) => (id === this.#tab ? " active" : "");
    const nav = sections.map((s, i) => {
      const previous = sections[i - 1];
      let lead = "";
      if (s.byClass && !previous) lead = `<h4>${esc(game.i18n.localize(`${I18N_ROOT}.Settings.Categories.Qol.Name`))}</h4>`;
      else if (!s.byClass && previous?.byClass) lead = "<hr>";
      const id = s.feature.id;
      return `${lead}<button type="button" class="${CSS}-set-tab${active(id)}" data-action="pickTab" data-tab="${id}"><i class="${ICONS[id] ?? "fa-solid fa-wand-sparkles"}"></i> ${esc(s.title)}</button>`;
    });
    const root = document.createElement("div");
    root.className = `${CSS}-set-root`;
    root.innerHTML = `
      <header class="${CSS}-set-top">
        <img class="${CSS}-set-logo" src="modules/${PACKAGE_ID}/assets/outrider-cantrips.webp" alt="">
        <input type="search" class="${CSS}-set-search" value="${esc(this.#query)}" placeholder="${esc(T("Search"))}" aria-label="${esc(T("Search"))}" autocomplete="off" spellcheck="false">
      </header>
      <div class="${CSS}-set-body">
        <nav class="${CSS}-set-nav">${nav.join("")}</nav>
        <div class="${CSS}-set-panels">
          ${sections
            .map((s) => `<section class="${CSS}-set-panel${active(s.feature.id)}" data-panel="${s.feature.id}">${CantripsSettingsMenu.#panelHtml(s)}</section>`)
            .join("")}
        </div>
      </div>
      <footer class="${CSS}-set-footer">
        <div class="${CSS}-set-links">
          <button type="button" class="${CSS}-set-link" data-action="openOutpost" data-tooltip="${esc(T("OutpostHint"))}"><img src="modules/${PACKAGE_ID}/assets/outpost-128.webp" alt=""> ${esc(T("Outpost"))}</button>
          ${CantripsSettingsMenu.#macrosButton(` class="${CSS}-set-link"`)}
        </div>
        <div class="${CSS}-set-actions">
          <button type="button" data-action="resetAll" data-tooltip="${esc(T("ResetAllHint"))}"><i class="fa-solid fa-arrow-rotate-left"></i> ${esc(T("ResetAll"))}</button>
          <button type="submit" class="bright"><i class="fa-solid fa-floppy-disk"></i> ${esc(T("Save"))}</button>
        </div>
      </footer>`;
    return root;
  }

  _replaceHTML(result, content) {
    content.replaceChildren(result);
  }

  /** Listeners on the window itself, which outlives a re-render. */
  _onFirstRender(context, options) {
    super._onFirstRender?.(context, options);
    // The window keeps scrolling; the control under the pointer does not change.
    this.element.addEventListener(
      "wheel",
      (event) => {
        if (!event.target.closest?.("select, input[type=number]")) return;
        event.stopImmediatePropagation();
        event.target.blur?.();
      },
      { capture: true, passive: true },
    );
    this.element.addEventListener("change", (event) => {
      if (event.target.closest(`.${CSS}-set-row`)) this.#refresh();
    });
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    this.#base = new Map(this.#fields().map((el) => [el.name, CantripsSettingsMenu.#read(el)]));
    this.element.querySelector(`.${CSS}-set-search`).addEventListener("input", (event) => {
      this.#query = event.currentTarget.value;
      this.#filter();
    });
    this.#refresh();
    this.#filter();
  }

  #fields() {
    return [...this.element.querySelectorAll(`.${CSS}-set-row [name]`)];
  }

  static #read(el) {
    return el.type === "checkbox" ? el.checked : el.value;
  }

  static #write(el, value) {
    if (el.type === "checkbox") el.checked = value === true;
    else el.value = value;
  }

  /** Changed marks, reset buttons and hidden rows. */
  #refresh() {
    const values = new Map(this.#fields().map((el) => [el.name, CantripsSettingsMenu.#read(el)]));
    for (const [name, value] of values) {
      const row = this.element.querySelector(`[data-row="${name}"]`);
      row.classList.toggle("is-changed", value !== this.#base.get(name));
      row.querySelector(`.${CSS}-set-reset-field`).disabled = value === CantripsSettingsMenu.#data(name).default;
      row.classList.toggle("is-unused", !!NEEDS[name] && !NEEDS[name].some((other) => values.get(other)));
    }
  }

  /** Search shows matching rows from every tab. */
  #filter() {
    const words = this.#query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
    this.element.classList.toggle(`${CSS}-searching`, words.length > 0);
    for (const row of this.element.querySelectorAll(`.${CSS}-set-row`)) {
      const text = row.querySelector(`.${CSS}-set-text`).textContent.toLocaleLowerCase();
      row.hidden = words.length > 0 && !words.every((word) => text.includes(word));
    }
    const hasMatch = (el) => !!el.querySelector(`.${CSS}-set-row:not([hidden]):not(.is-unused)`);
    for (const el of this.element.querySelectorAll(`.${CSS}-set-group`)) el.hidden = words.length > 0 && !hasMatch(el);
    for (const el of this.element.querySelectorAll(`.${CSS}-set-panel`)) el.classList.toggle("has-match", hasMatch(el));
  }

  /** Tabs switch in place, so the form keeps what was set on the other tabs. */
  static #onTab(_event, target) {
    this.#tab = target.dataset.tab;
    for (const el of this.element.querySelectorAll("[data-tab]")) el.classList.toggle("active", el.dataset.tab === this.#tab);
    for (const el of this.element.querySelectorAll("[data-panel]")) el.classList.toggle("active", el.dataset.panel === this.#tab);
  }

  /**
   * Shows the Macros sidebar with this module's folder, and the folder above it,
   * open, then points at the folder with a one-step Foundry tour.
   */
  static async #onOpenMacros() {
    ui.sidebar.expand();
    ui.sidebar.changeTab("macros", "primary");
    for (let folder = game.folders.get(MACRO_FOLDER.id); folder; folder = folder.folder) {
      game.folders._expanded[folder.uuid] = true;
    }
    await ui.macros.render();
    const selector = `#macros [data-folder-id="${MACRO_FOLDER.id}"] > header`;
    const header = document.querySelector(selector);
    if (!header) return; // no folder yet: the open sidebar is all there is to show
    header.scrollIntoView({ block: "nearest" });
    // The sidebar slides open, and a tour drawn before it stops would point beside the folder.
    let box = header.getBoundingClientRect();
    for (let tries = 0; tries < 20; tries++) {
      await new Promise((resolve) => setTimeout(resolve, 150));
      const next = header.getBoundingClientRect();
      const still = next.x === box.x && next.right <= window.innerWidth;
      box = next;
      if (still) break;
    }
    // On a small screen this window can cover the folder. Minimized, it keeps unsaved changes.
    const own = this.element.getBoundingClientRect();
    if (own.right > box.left && own.left < box.right && own.bottom > box.top && own.top < box.bottom) await this.minimize();
    foundry.nue.Tour.activeTour?.exit();
    const tour = new foundry.nue.Tour({
      namespace: DATA_ID,
      id: "macroFolder",
      title: T("Macros"),
      steps: [{ id: "folder", selector, title: T("TourTitle"), content: T("TourText"), tooltipDirection: "LEFT" }],
    });
    await tour.start();
  }

  static #onReset(_event, target) {
    const el = this.element.elements[target.dataset.key];
    CantripsSettingsMenu.#write(el, CantripsSettingsMenu.#data(el.name).default);
    this.#refresh();
  }

  /** Every field back to its default. Form only: nothing is stored until Save. */
  static #onResetAll() {
    for (const el of this.#fields()) CantripsSettingsMenu.#write(el, CantripsSettingsMenu.#data(el.name).default);
    this.#refresh();
  }

  /** Writes only what changed since the window was drawn, and only keys the form showed. */
  static async #onSubmit() {
    const changed = this.#fields().filter((el) => CantripsSettingsMenu.#read(el) !== this.#base.get(el.name));
    if (!changed.length) return;
    for (const el of changed) await game.settings.set(DATA_ID, el.name, CantripsSettingsMenu.#read(el));
    ui.notifications.info(T("Saved"));
    await this.render();
  }
}
