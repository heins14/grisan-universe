export type VisualPreset = "normal" | "high" | "maximum" | "custom";
export type VisualSettings = {
  preset: VisualPreset;
  pixelRatio: number;
  detailModels: boolean;
  textures: boolean;
  contactShadows: boolean;
  distanceFog: boolean;
  waterGlint: boolean;
};
export const DEFAULT_VISUAL_SETTINGS: VisualSettings = {
  preset: "normal",
  pixelRatio: 1,
  detailModels: true,
  textures: true,
  contactShadows: true,
  distanceFog: true,
  waterGlint: true,
};
const PRESETS: Record<Exclude<VisualPreset, "custom">, VisualSettings> = {
  normal: { ...DEFAULT_VISUAL_SETTINGS },
  high: { preset: "high", pixelRatio: 1.35, detailModels: true, textures: true, contactShadows: true, distanceFog: true, waterGlint: true },
  maximum: { preset: "maximum", pixelRatio: 1.75, detailModels: true, textures: true, contactShadows: true, distanceFog: true, waterGlint: true },
};
export function getVisualPreset(preset: Exclude<VisualPreset, "custom">): VisualSettings {
  return { ...PRESETS[preset] };
}
export function normalizeVisualSettings(value: unknown): VisualSettings {
  if (!value || typeof value !== "object") return { ...DEFAULT_VISUAL_SETTINGS };
  const v = value as Partial<VisualSettings>;
  const preset: VisualPreset = ["normal", "high", "maximum", "custom"].includes(String(v.preset)) ? v.preset! : "normal";
  const pixelRatio = Number.isFinite(v.pixelRatio) ? Math.max(0.75, Math.min(2, Number(v.pixelRatio))) : 1;
  return {
    preset,
    pixelRatio,
    detailModels: typeof v.detailModels === "boolean" ? v.detailModels : true,
    textures: typeof v.textures === "boolean" ? v.textures : true,
    contactShadows: typeof v.contactShadows === "boolean" ? v.contactShadows : true,
    distanceFog: typeof v.distanceFog === "boolean" ? v.distanceFog : true,
    waterGlint: typeof v.waterGlint === "boolean" ? v.waterGlint : true,
  };
}
export function updateVisualOption(settings: VisualSettings, key: keyof Omit<VisualSettings, "preset">, value: boolean | number): VisualSettings {
  return normalizeVisualSettings({ ...settings, preset: "custom", [key]: value });
}
