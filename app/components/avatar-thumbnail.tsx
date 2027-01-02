import { DEFAULT_AVATAR_CONFIG, type AvatarConfig } from "./avatar-model";

const presets: Record<string, Partial<AvatarConfig>> = {
  "explorer-01": { shirtColor: "#ff875f", hairColor: "#49352e", accessory: "cap", accessoryColor: "#ffd45c" },
  "comet-02": { shirtColor: "#4f9cff", hairColor: "#49352e", accessory: "comet", accessoryColor: "#b7e7ff" },
  "leaf-03": { shirtColor: "#39bd83", hairColor: "#315b48", accessory: "leaf", accessoryColor: "#a8f06b" },
  "star-04": { shirtColor: "#a27aff", hairColor: "#40365f", accessory: "star", accessoryColor: "#ffe16b" },
};

export default function AvatarThumbnail({ config, avatarKey = "explorer-01", name = "Avatar" }: { config?: AvatarConfig; avatarKey?: string; name?: string }) {
  const c = { ...DEFAULT_AVATAR_CONFIG, ...presets[avatarKey], ...config };
  return (
    <svg className="avatar-thumbnail" viewBox="0 0 96 96" role="img" aria-label={"Avatar " + name}>
      <rect x="7" y="7" width="82" height="82" rx="23" fill="#dff2ff" />
      <ellipse cx="48" cy="84" rx="27" ry="5" fill="#66839a" opacity=".2" />
      {c.wearable === "backpack" ? <><rect x="27" y="49" width="10" height="25" rx="3" fill={c.accessoryColor} /><rect x="59" y="49" width="10" height="25" rx="3" fill={c.accessoryColor} /></> : null}
      {c.wearable === "wings" ? <><path d="M34 54 L16 40 L19 63 L34 70 Z" fill={c.accessoryColor} /><path d="M62 54 L80 40 L77 63 L62 70 Z" fill={c.accessoryColor} /></> : null}
      <rect x={c.genderStyle === "feminine" ? 32 : 29} y="48" width={c.genderStyle === "feminine" ? 32 : 38} height="27" rx="4" fill={c.shirtColor} />
      {c.outfitStyle === "jacket" ? <><rect x="31" y="48" width="7" height="27" fill={c.accessoryColor} /><rect x="58" y="48" width="7" height="27" fill={c.accessoryColor} /></> : null}
      {c.outfitStyle === "hoodie" ? <rect x="39" y="45" width="18" height="8" rx="3" fill={c.shirtColor} stroke="#ffffff66" /> : null}
      {c.outfitStyle === "overalls" ? <><rect x="36" y="58" width="24" height="17" fill="#4c79b9" /><rect x="37" y="49" width="5" height="12" fill="#4c79b9" /><rect x="54" y="49" width="5" height="12" fill="#4c79b9" /></> : null}
      {c.outfitStyle === "varsity" || c.outfitStyle === "robe" ? <><rect x="31" y="48" width="7" height="27" fill={c.accessoryColor} /><rect x="58" y="48" width="7" height="27" fill={c.accessoryColor} /><rect x="47" y="48" width="2" height="27" fill="#34415f" /></> : null}
      {c.outfitStyle === "dress" ? <path d="M34 57 L62 57 L68 78 L28 78 Z" fill={c.shirtColor} /> : null}
      {c.outfitStyle === "spacesuit" ? <><rect x="37" y="53" width="22" height="17" rx="3" fill={c.accessoryColor} /><rect x="44" y="57" width="8" height="7" fill="#34415f" /></> : null}
      {c.bottomStyle === "skirt" ? <path d="M34 67 L62 67 L68 83 L28 83 Z" fill={c.pantsColor} /> : null}
      <rect x="34" y={c.bottomStyle === "shorts" ? 72 : 72} width="12" height={c.bottomStyle === "shorts" ? 7 : 11} fill={c.bottomStyle === "skirt" ? c.skinColor : c.pantsColor} />
      <rect x="50" y={c.bottomStyle === "shorts" ? 72 : 72} width="12" height={c.bottomStyle === "shorts" ? 7 : 11} fill={c.bottomStyle === "skirt" ? c.skinColor : c.pantsColor} />
      <rect x="31" y="81" width="17" height="6" rx="2" fill={c.shoeColor} />
      <rect x="48" y="81" width="17" height="6" rx="2" fill={c.shoeColor} />
      <rect x={c.armStyle === "slim" ? 19 : 18} y="50" width={c.armStyle === "classic" ? 13 : c.armStyle === "slim" ? 11 : 13} height="22" rx="3" fill={c.shirtColor} />
      <rect x="65" y="50" width={c.armStyle === "slim" ? 11 : 13} height="22" rx="3" fill={c.shirtColor} />
      {c.handStyle === "fingers" ? <><rect x="17" y="67" width="14" height="9" fill={c.skinColor} /><rect x="17" y="75" width="3" height="5" fill={c.skinColor} /><rect x="21" y="75" width="3" height="6" fill={c.skinColor} /><rect x="25" y="75" width="3" height="5" fill={c.skinColor} /><rect x="29" y="72" width="4" height="3" fill={c.skinColor} /><rect x="65" y="67" width="14" height="9" fill={c.skinColor} /><rect x="76" y="75" width="3" height="5" fill={c.skinColor} /><rect x="72" y="75" width="3" height="6" fill={c.skinColor} /><rect x="68" y="75" width="3" height="5" fill={c.skinColor} /><rect x="63" y="72" width="4" height="3" fill={c.skinColor} /></> : <><rect x="17" y="68" width={c.handStyle === "block" ? 13 : c.handStyle === "mitten" ? 16 : 14} height="12" rx={c.handStyle === "glove" ? 2 : 0} fill={c.handStyle === "glove" ? c.accessoryColor : c.skinColor} /><rect x="65" y="68" width={c.handStyle === "mitten" ? 16 : 14} height="12" rx={c.handStyle === "glove" ? 2 : 0} fill={c.handStyle === "glove" ? c.accessoryColor : c.skinColor} /></>}
      {c.wearable === "utility-belt" ? <rect x="31" y="65" width="34" height="5" fill={c.accessoryColor} /> : null}
      <rect x="42" y="39" width="12" height="12" fill={c.skinColor} />
      {c.wearable === "armband" ? <><rect x="18" y="60" width="12" height="4" fill={c.accessoryColor} /><rect x="66" y="60" width="12" height="4" fill={c.accessoryColor} /></> : null}
      {c.wearable === "earrings" ? <><circle cx="24" cy="38" r="2.5" fill={c.accessoryColor} /><circle cx="72" cy="38" r="2.5" fill={c.accessoryColor} /></> : null}
      {c.faceShape === "heart" ? <path d="M30 22 Q39 15 48 22 Q57 15 66 22 L64 39 L48 55 L32 39 Z" fill={c.skinColor} /> : <rect x={c.faceShape === "square" ? 27 : c.genderStyle === "feminine" ? 30 : 28} y={c.faceShape === "round" ? 19 : 18} width={c.faceShape === "square" ? 42 : c.genderStyle === "feminine" ? 36 : 40} height={c.faceShape === "round" ? 34 : c.faceShape === "oval" ? 38 : 36} rx={c.faceShape === "round" ? 15 : c.faceShape === "square" ? 3 : c.genderStyle === "feminine" ? 9 : 5} fill={c.skinColor} />}
      <rect x="23" y="31" width="6" height="10" rx="2" fill={c.skinColor} />
      <rect x="67" y="31" width="6" height="10" rx="2" fill={c.skinColor} />
      {c.wearable === "scarf" ? <><rect x="34" y="47" width="28" height="6" fill={c.accessoryColor} /><rect x="54" y="50" width="5" height="12" fill={c.accessoryColor} /></> : null}
      {c.wearable === "necklace" ? <><path d="M38 47 Q48 59 58 47" fill="none" stroke={c.accessoryColor} strokeWidth="2.5" /><rect x="46" y="56" width="4" height="5" fill={c.accessoryColor} /></> : null}
      <rect x="27" y="15" width="42" height="12" rx="4" fill={c.hairColor} />
      {c.hairStyle === "short" ? <><rect x="29" y="23" width="6" height="9" fill={c.hairColor} /><rect x="61" y="23" width="6" height="9" fill={c.hairColor} /></> : null}
      {c.hairStyle === "spiky" ? <path d="M28 22 L30 8 L39 17 L44 4 L51 17 L61 7 L67 23 Z" fill={c.hairColor} /> : null}
      {c.hairStyle === "long" ? <><rect x="24" y="25" width="7" height="37" fill={c.hairColor} /><rect x="65" y="25" width="7" height="37" fill={c.hairColor} /><rect x="31" y="55" width="34" height="7" fill={c.hairColor} /></> : null}
      {c.hairStyle === "bob" ? <><rect x="25" y="25" width="8" height="25" fill={c.hairColor} /><rect x="63" y="25" width="8" height="25" fill={c.hairColor} /><rect x="31" y="46" width="34" height="7" fill={c.hairColor} /></> : null}
      {c.hairStyle === "sidepart" ? <path d="M27 25 L30 12 L62 14 L69 25 L49 22 L37 29 Z" fill={c.hairColor} /> : null}
      {c.hairStyle === "mohawk" ? <path d="M43 18 L44 2 L53 2 L54 18 Z" fill={c.hairColor} /> : null}
      {c.hairStyle === "afro" ? <><rect x="24" y="8" width="48" height="17" rx="8" fill={c.hairColor} /><rect x="29" y="3" width="10" height="10" fill={c.hairColor} /><rect x="44" y="1" width="10" height="10" fill={c.hairColor} /><rect x="59" y="5" width="10" height="10" fill={c.hairColor} /></> : null}
      {c.hairStyle === "bun" ? <rect x="40" y="5" width="16" height="13" rx="4" fill={c.hairColor} /> : null}
      {c.hairStyle === "ponytail" ? <><rect x="64" y="24" width="8" height="22" fill={c.hairColor} /><rect x="67" y="42" width="7" height="13" fill={c.hairColor} /></> : null}
      {c.hairStyle === "curly" ? <><rect x="27" y="11" width="10" height="10" fill={c.hairColor} /><rect x="39" y="6" width="10" height="11" fill={c.hairColor} /><rect x="51" y="7" width="10" height="11" fill={c.hairColor} /><rect x="62" y="12" width="8" height="9" fill={c.hairColor} /></> : null}
      {c.hairStyle === "undercut" ? <><rect x="27" y="24" width="6" height="12" fill="#34415f" /><rect x="63" y="24" width="6" height="12" fill="#34415f" /><path d="M30 19 L37 8 L66 14 L63 22 Z" fill={c.hairColor} /></> : null}
      {c.hairStyle === "braids" ? <><rect x="25" y="27" width="7" height="30" fill={c.hairColor} /><rect x="64" y="27" width="7" height="30" fill={c.hairColor} /><rect x="24" y="54" width="9" height="4" fill={c.accessoryColor} /><rect x="63" y="54" width="9" height="4" fill={c.accessoryColor} /></> : null}
      {c.hairStyle === "wavy" ? <><path d="M27 25 Q20 34 28 43 Q20 52 28 59" fill="none" stroke={c.hairColor} strokeWidth="7" /><path d="M69 25 Q76 34 68 43 Q76 52 68 59" fill="none" stroke={c.hairColor} strokeWidth="7" /></> : null}
      {c.hairStyle === "undercut" ? <><rect x="27" y="24" width="6" height="9" fill={c.hairColor} /><rect x="63" y="24" width="6" height="9" fill={c.hairColor} /></> : null}
      <rect x="27" y="23" width="8" height="8" fill={c.hairColor} />
      {c.hairStyle === "long" || c.hairStyle === "bob" ? <><rect x="26" y="28" width="8" height={c.hairStyle === "long" ? 30 : 20} fill={c.hairColor} /><rect x="62" y="28" width="8" height={c.hairStyle === "long" ? 30 : 20} fill={c.hairColor} /></> : null}
      {c.hairStyle === "curly" ? <><rect x="31" y="12" width="9" height="9" fill={c.hairColor} /><rect x="43" y="10" width="10" height="10" fill={c.hairColor} /><rect x="56" y="12" width="9" height="9" fill={c.hairColor} /></> : null}
      {c.hairStyle === "ponytail" ? <rect x="64" y="25" width="9" height="20" fill={c.hairColor} /> : null}
      {c.hairStyle === "bun" ? <rect x="42" y="7" width="13" height="10" fill={c.hairColor} /> : null}
      {c.hairStyle === "afro" ? <><rect x="25" y="9" width="46" height="15" rx="7" fill={c.hairColor} /><rect x="29" y="5" width="10" height="10" fill={c.hairColor} /><rect x="45" y="3" width="10" height="10" fill={c.hairColor} /><rect x="58" y="7" width="10" height="10" fill={c.hairColor} /></> : null}
      {c.hairStyle === "mohawk" ? <rect x="43" y="4" width="10" height="19" fill={c.hairColor} /> : null}
      {c.hairStyle === "sidepart" ? <rect x="27" y="14" width="28" height="8" fill={c.hairColor} /> : null}
      {c.hairStyle === "twinbun" ? <><rect x="25" y="6" width="13" height="13" rx="4" fill={c.hairColor} /><rect x="58" y="6" width="13" height="13" rx="4" fill={c.hairColor} /></> : null}
      <rect x="37" y={c.expression === "serious" ? 33 : 32} width={c.eyeStyle === "wide" || c.eyeStyle === "anime" ? 7 : 5} height={c.eyeStyle === "sleepy" ? 2 : c.eyeStyle === "anime" ? 8 : c.eyeStyle === "wide" ? 6 : 5} rx={c.eyeStyle === "round" ? 3 : 0} fill={c.eyeColor} />
      <rect x="54" y={c.expression === "curious" ? 30 : c.expression === "serious" ? 33 : 32} width={c.eyeStyle === "wide" || c.eyeStyle === "anime" ? 7 : 5} height={c.eyeStyle === "sleepy" ? 2 : c.eyeStyle === "anime" ? 8 : c.eyeStyle === "wide" ? 6 : 5} rx={c.eyeStyle === "round" ? 3 : 0} fill={c.eyeColor} />
      {c.eyeStyle === "anime" ? <><rect x="38" y="33" width="2" height="3" fill="#ffffff" /><rect x="55" y="33" width="2" height="3" fill="#ffffff" /></> : null}
      <path d={c.eyebrowStyle === "straight" ? "M35 28 H44 M52 28 H61" : c.eyebrowStyle === "arched" ? "M35 29 Q40 22 44 29 M52 29 Q57 22 61 29" : c.eyebrowStyle === "thick" ? "M35 27 H44 M52 27 H61" : "M35 29 Q40 26 44 29 M52 29 Q57 26 61 29"} fill="none" stroke={c.hairColor} strokeWidth={c.eyebrowStyle === "thick" ? 3.6 : c.eyebrowStyle === "straight" ? 1.8 : 2.3} />
      {c.noseStyle === "button" ? <rect x="46" y="37" width="4" height="4" rx="2" fill="#bd8c70" /> : <path d={c.noseStyle === "wide" ? "M48 35 L42 41 H54 Z" : "M48 35 L47 41"} fill="none" stroke="#bd8c70" strokeWidth={c.noseStyle === "wide" ? 2 : 1.2} />}
      <path d={c.expression === "surprised" || c.mouthStyle === "open" ? "M48 41 a3 4 0 1 0 0.1 0" : c.mouthStyle === "grin" ? "M40 42 Q48 51 56 42 Z" : c.mouthStyle === "neutral" || c.expression === "serious" || c.expression === "calm" ? "M42 45 H54" : "M41 42 Q48 49 55 42"} fill={c.mouthStyle === "open" || c.expression === "surprised" || c.mouthStyle === "grin" ? "#714b45" : "none"} stroke="#714b45" strokeWidth={c.mouthStyle === "grin" ? 1.3 : 1.8} />
      {c.accessory === "cap" ? <><rect x="25" y="15" width="46" height="8" rx="2" fill={c.accessoryColor} /><rect x="24" y="21" width="49" height="5" rx="2" fill={c.accessoryColor} /></> : null}
      {c.accessory === "beanie" ? <><rect x="26" y="13" width="44" height="12" rx="5" fill={c.accessoryColor} /><rect x="27" y="23" width="42" height="4" fill="#34415f" /></> : null}
      {c.accessory === "headphones" ? <><path d="M25 34 V25 Q48 2 71 25 V34" fill="none" stroke="#34415f" strokeWidth="5" /><rect x="22" y="31" width="7" height="13" rx="2" fill={c.accessoryColor} /><rect x="67" y="31" width="7" height="13" rx="2" fill={c.accessoryColor} /></> : null}
      {c.accessory === "glasses" ? <><rect x="32" y="30" width="13" height="10" rx="2" fill="none" stroke={c.accessoryColor} strokeWidth="2.5" /><rect x="51" y="30" width="13" height="10" rx="2" fill="none" stroke={c.accessoryColor} strokeWidth="2.5" /><path d="M45 34 H51" stroke={c.accessoryColor} strokeWidth="2" /></> : null}
      {c.accessory === "bow" ? <><path d="M31 15 L43 20 L31 25 Z M43 20 L55 15 L55 25 Z" fill={c.accessoryColor} /></> : null}
      {c.accessory === "crown" ? <path d="M29 23 L32 12 L43 19 L48 8 L54 19 L65 12 L68 23 Z" fill={c.accessoryColor} /> : null}
      {c.accessory === "comet" ? <><path d="M58 9 L65 16 L58 23 L51 16 Z" fill={c.accessoryColor} /><path d="M52 20 L46 28" stroke={c.accessoryColor} strokeWidth="4" /></> : null}
      {c.accessory === "leaf" ? <path d="M57 17 Q72 7 68 26 Q57 29 57 17" fill={c.accessoryColor} /> : null}
      {c.accessory === "star" ? <path d="M48 5 L52 13 L61 14 L54 20 L56 29 L48 24 L40 29 L42 20 L35 14 L44 13 Z" fill={c.accessoryColor} /> : null}
    </svg>
  );
}
