export const DEFAULT_VISUAL_SETTINGS = Object.freeze({
  preset: "normal", pixelRatio: 1, detailModels: true, textures: true,
  contactShadows: true, distanceFog: true, waterGlint: true,
});
const PRESETS = {
  normal: DEFAULT_VISUAL_SETTINGS,
  high: { preset: "high", pixelRatio: 1.35, detailModels: true, textures: true, contactShadows: true, distanceFog: true, waterGlint: true },
  maximum: { preset: "maximum", pixelRatio: 1.75, detailModels: true, textures: true, contactShadows: true, distanceFog: true, waterGlint: true },
};
export function getVisualPreset(preset) {
  return { ...(PRESETS[preset] ?? PRESETS.normal) };
}
export function normalizeVisualSettings(value) {
  if (!value || typeof value !== "object") return { ...DEFAULT_VISUAL_SETTINGS };
  const v = value;
  const preset = ["normal", "high", "maximum", "custom"].includes(String(v.preset)) ? v.preset : "normal";
  const pixelRatio = Number.isFinite(v.pixelRatio) ? Math.max(0.75, Math.min(2, Number(v.pixelRatio))) : 1;
  return {
    preset, pixelRatio,
    detailModels: typeof v.detailModels === "boolean" ? v.detailModels : true,
    textures: typeof v.textures === "boolean" ? v.textures : true,
    contactShadows: typeof v.contactShadows === "boolean" ? v.contactShadows : true,
    distanceFog: typeof v.distanceFog === "boolean" ? v.distanceFog : true,
    waterGlint: typeof v.waterGlint === "boolean" ? v.waterGlint : true,
  };
}
export function updateVisualOption(settings, key, value) {
  const allowed = ["pixelRatio", "detailModels", "textures", "contactShadows", "distanceFog", "waterGlint"];
  if (!allowed.includes(key)) return normalizeVisualSettings(settings);
  return normalizeVisualSettings({ ...settings, preset: "custom", [key]: value });
}
