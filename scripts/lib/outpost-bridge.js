/**
 * Outpost bridge, version 1. Copy this file as is into a module's scripts/lib/ and call `connectOutpost`
 * at the top level of its entry script.
 *
 * With Outrider's Outpost active, the module's button in Game Settings opens the Outpost Panel at its page.
 * Without it, the module keeps working on the settings it has, Game Settings shows two buttons (open the
 * Outpost page on GitHub, copy the manifest URL), and a GM gets one popup with the same two. Several modules
 * share that one popup.
 *
 * `connectOutpost` returns a function that opens the module's settings: the panel, or that popup when
 * Outpost is not active. Put it on the module's api, and have every settings macro call it from there.
 */
const ID = "outrider-outpost";
const REPO = "https://github.com/0utrider/outpost";
const MANIFEST = `${REPO}/releases/latest/download/module.json`;

// The release first: with both active, the dev build stays idle and has no api.
const packages = () => [game.modules.get(ID), game.modules.get(`${ID}-dev`)].filter(Boolean);
const active = () => packages().find((p) => p.active);
const openPage = () => window.open(REPO, "_blank", "noopener,noreferrer");
async function copyManifest() {
  await game.clipboard.copyPlainText(MANIFEST);
  ui.notifications.info("Manifest URL copied. Paste it into Install Module on Foundry's setup screen.");
}

/**
 * @param {object} options
 * @param {object | (() => object)} options.declaration  The module's pages (see declaration.md).
 *   A function may return null to stay out, in a game system the module does not support for example.
 * @param {string} options.packageId  The id the module is installed under.
 * @param {string} options.name       The module's name, as players know it.
 * @param {string} [options.menuKey]  The key of the settings menu the module had before. The button takes it over, so macros that
 *   people copied from the old one open the panel too.
 * @param {string} [options.icon]     Icon class for the button in Game Settings.
 * @param {boolean} [options.gmOnly]   Hides that button from players, for a module with nothing for them to set.
 * @returns {(section?: string) => unknown}  Opens the module's settings, at one page when named.
 */
export function connectOutpost({ declaration, packageId, name, icon = "fa-solid fa-gear", gmOnly = false, menuKey = "outpost" }) {
  const read = () => (typeof declaration === "function" ? declaration() : declaration);
  const openSettings = (section) => {
    if (gmOnly && !game.user.isGM) return void ui.notifications.warn(`Only a GM can change ${name} settings.`);
    if (active()) return active().api.open(read()?.id, section);
    if (game.user.isGM) return ask([name]);
    ui.notifications.warn(`${name} settings need Outrider's Outpost, which is not active here. Ask your GM to turn it on.`);
  };
  Hooks.once("outriderOutpost.register", (outpost) => {
    const pages = read();
    if (pages) outpost.register(pages);
  });

  Hooks.once("init", () => {
    // Foundry wants an application class for a menu button. These only run something.
    const button = (run) =>
      class extends foundry.applications.api.ApplicationV2 {
        async render() {
          await run();
          return this;
        }
      };
    const menu = (key, data, run) => game.settings.registerMenu(packageId, key, { restricted: true, ...data, type: button(run) });
    if (active()) {
      menu(menuKey, { name, label: "Open Settings Panel", hint: "Opens this module's page in the Outpost Panel.", icon, restricted: gmOnly }, () => openSettings());
      return;
    }
    const hint = "Settings are in Outrider's Outpost, which is not active here. The module keeps working on the settings it has.";
    menu("outpostPage", { name: "Outrider's Outpost is needed", label: "Open the GitHub page", hint, icon: "fa-brands fa-github" }, openPage);
    menu("outpostManifest", { name: "Install Outrider's Outpost", label: "Copy manifest URL", hint: "Paste it into Install Module on Foundry's setup screen, then turn the module on in this world.", icon: "fa-solid fa-copy" }, copyManifest);
  });

  Hooks.once("ready", () => {
    if (active() || !game.user.isGM) return;
    const waiting = (globalThis.outriderOutpostWaiting ??= []);
    waiting.push(name);
    if (waiting.length === 1) setTimeout(() => ask(waiting), 500); // by then every module has added its name
  });

  return openSettings;
}

/** One popup at a time, also when several modules carry this file. */
function ask(names) {
  if (globalThis.outriderOutpostAsking) return;
  globalThis.outriderOutpostAsking = true;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const list = [...names].sort((a, b) => a.localeCompare(b)).map((n) => `<li>${esc(n)}</li>`).join("");
  const installed = packages().length > 0;
  const buttons = [
    { action: "page", label: "Open the GitHub page", icon: "fa-brands fa-github", callback: openPage },
    { action: "copy", label: "Copy manifest URL", icon: "fa-solid fa-copy", default: !installed, callback: copyManifest },
  ];
  if (installed) buttons.push({ action: "on", label: "Open Manage Modules", icon: "fa-solid fa-cubes", default: true, callback: () => new foundry.applications.sidebar.apps.ModuleManagement().render({ force: true }) });
  return foundry.applications.api.DialogV2.wait({
    window: { title: "Outrider's Outpost is needed" },
    position: { width: 480 },
    rejectClose: false,
    content: `<p>These settings are now in Outrider's Outpost:</p><ul>${list}</ul>
      <p>${installed ? "It is installed, but turned off in this world. Turn it on in Manage Modules." : "Copy the manifest URL, paste it into Install Module on Foundry's setup screen, then turn it on in this world."}</p>
      <p>For now everything keeps working on the settings it has. A later update will not run without Outpost.</p>`,
    buttons,
  }).finally(() => (globalThis.outriderOutpostAsking = false));
}
