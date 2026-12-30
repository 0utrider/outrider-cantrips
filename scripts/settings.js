import { DATA_ID } from "./constants.js";
import { activeFeatures } from "./features/index.js";
import { featureSettings } from "./feature-settings.js";

export function registerSettings() {
  game.settings.register(DATA_ID, "syncedVersion", {
    scope: "world",
    config: false,
    type: String,
    default: "",
  });

  // Each feature is one page in the Outpost Panel (settings-declaration.js). A
  // setting takes its default from the feature (`defaultEnabled`) unless it names
  // its own. `systems` is for the panel alone and is not part of the registration.
  for (const feature of activeFeatures()) {
    const settings = featureSettings(feature.id, feature.i18nKey);
    for (const [key, { systems, ...data }] of Object.entries(feature.settings ?? {})) {
      settings.register(key, { default: feature.defaultEnabled ?? false, ...data });
    }
  }
}
