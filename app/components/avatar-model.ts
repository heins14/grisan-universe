import * as THREE from "three";

export type AvatarConfig = {
  genderStyle: "masculine" | "feminine";
  skinColor: string;
  hairStyle: "short" | "curly" | "long" | "spiky" | "bob" | "ponytail" | "bun" | "afro" | "mohawk" | "sidepart" | "twinbun" | "braids" | "undercut" | "wavy";
  hairColor: string;
  eyeColor: string;
  eyeStyle: "round" | "wide" | "sleepy" | "anime";
  eyebrowStyle: "soft" | "straight" | "arched" | "thick";
  noseStyle: "button" | "small" | "wide";
  mouthStyle: "smile" | "grin" | "neutral" | "open";
  expression: "happy" | "calm" | "excited" | "curious" | "serious" | "surprised";
  faceShape: "round" | "oval" | "square" | "heart";
  shirtColor: string;
  pantsColor: string;
  shoeColor: string;
  outfitStyle: "tee" | "hoodie" | "jacket" | "overalls" | "varsity" | "dress" | "spacesuit" | "robe";
  accessory: "none" | "cap" | "beanie" | "headphones" | "glasses" | "bow" | "crown" | "comet" | "leaf" | "star";
  accessoryColor: string;
  bottomStyle?: "pants" | "joggers" | "shorts" | "skirt" | "leggings" | "cargo";
  wearable?: "none" | "scarf" | "backpack" | "wings" | "necklace" | "armband" | "utility-belt" | "earrings";
};

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  genderStyle: "masculine", skinColor: "#f5c49e", hairStyle: "short",
  hairColor: "#49352e", eyeColor: "#3b5273", eyeStyle: "round", eyebrowStyle: "soft",
  noseStyle: "small", mouthStyle: "smile", expression: "happy", faceShape: "oval", shirtColor: "#ff875f",
  pantsColor: "#344b70", shoeColor: "#f7f8ff", outfitStyle: "tee",
  accessory: "cap", accessoryColor: "#ffd45c", bottomStyle: "pants", wearable: "none",
};

// Low-poly voxel character: shared by the editor preview and Lounge scene.
export function buildAvatarModel(c: AvatarConfig, index = 0) {
  const root = new THREE.Group();
  const mat = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.78 });
  const skin = mat(c.skinColor), hair = mat(c.hairColor), shirt = mat(c.shirtColor);
  const pants = mat(c.pantsColor), shoes = mat(c.shoeColor), eyes = mat(c.eyeColor);
  const accent = mat(c.accessoryColor), dark = mat("#34415f");
  const bottomStyle = c.bottomStyle ?? "pants";
  const lowerMaterial = bottomStyle === "skirt" || bottomStyle === "shorts" ? skin : pants;
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    root.add(mesh);
    return mesh;
  };
  const block = (w: number, h: number, d: number, material: THREE.Material, x = 0, y = 0, z = 0) =>
    add(new THREE.BoxGeometry(w, h, d), material, x, y, z);

  // Leg pivots remain separate for Lounge animation; upper edges overlap the hip piece.
  const legs: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * (c.genderStyle === "feminine" ? 0.18 : 0.19), 0.57, 0);
    const legHeight = 0.72;
    const legWidth = bottomStyle === "leggings" ? 0.25 : 0.29;
    const trousers = new THREE.Mesh(new THREE.BoxGeometry(legWidth, legHeight, 0.34), lowerMaterial);
    trousers.position.y = -0.21;
    leg.add(trousers);
    if (bottomStyle === "shorts") {
      const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.32, 0.37), pants);
      shorts.position.set(0, -0.04, 0);
      leg.add(shorts);
    }
    if (bottomStyle === "joggers") {
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(legWidth + 0.025, 0.09, 0.37), pants);
      cuff.position.y = -0.53;
      leg.add(cuff);
    }
    if (bottomStyle === "cargo") {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.12), accent);
      pocket.position.set(side * 0.13, -0.24, 0.2);
      leg.add(pocket);
    }
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.48), shoes);
    foot.position.set(0, -0.57, 0.075);
    leg.add(foot);
    root.add(leg);
    legs.push(leg);
  }

  // Gender styles alter the complete silhouette: shoulder width, waist, and hip profile.
  const feminine = c.genderStyle === "feminine";
  block(feminine ? 0.64 : 0.76, 0.78, 0.42, shirt, 0, 1.12, 0);
  block(feminine ? 0.56 : 0.68, 0.25, 0.43, shirt, 0, 0.82, 0);
  block(feminine ? 0.78 : 0.68, 0.3, 0.44, pants, 0, 0.68, 0);
  if (bottomStyle === "skirt") {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.48, 0.42, 4), pants);
    skirt.position.y = 0.57;
    skirt.rotation.y = Math.PI / 4;
    root.add(skirt);
  }
  if (c.outfitStyle === "hoodie") {
    block(0.43, 0.23, 0.16, shirt, 0, 1.61, -0.17); // hood behind neck
    block(0.46, 0.22, 0.035, accent, 0, 0.93, 0.23); // front pocket
    block(0.035, 0.42, 0.025, dark, 0, 1.18, 0.226);
  }
  if (c.outfitStyle === "jacket") {
    block(0.16, 0.76, 0.055, accent, -0.25, 1.12, 0.23);
    block(0.16, 0.76, 0.055, accent, 0.25, 1.12, 0.23);
    block(0.035, 0.7, 0.035, dark, 0, 1.12, 0.26);
  }
  if (c.outfitStyle === "varsity") {
    block(0.18, 0.76, 0.06, accent, -0.25, 1.12, 0.23);
    block(0.18, 0.76, 0.06, accent, 0.25, 1.12, 0.23);
    block(0.045, 0.7, 0.04, dark, 0, 1.12, 0.27);
    block(0.76, 0.08, 0.45, accent, 0, 1.48, 0);
  }
  if (c.outfitStyle === "dress") {
    block(0.82, 0.52, 0.5, shirt, 0, 0.58, 0);
    block(0.84, 0.08, 0.52, accent, 0, 0.83, 0);
  }
  if (c.outfitStyle === "spacesuit") {
    block(0.5, 0.48, 0.06, accent, 0, 1.12, 0.24);
    block(0.16, 0.16, 0.04, dark, 0, 1.14, 0.28);
    for (const side of [-1, 1]) block(0.16, 0.2, 0.46, accent, side * 0.3, 1.42, 0);
  }
  if (c.outfitStyle === "robe") {
    block(0.18, 0.78, 0.08, accent, -0.25, 1.12, 0.23);
    block(0.18, 0.78, 0.08, accent, 0.25, 1.12, 0.23);
    block(0.5, 0.1, 0.06, accent, 0, 0.91, 0.25);
  }
  if (c.outfitStyle === "overalls") {
    block(0.49, 0.43, 0.08, mat("#4c79b9"), 0, 0.96, 0.245);
    block(0.09, 0.34, 0.075, mat("#4c79b9"), -0.19, 1.34, 0.23);
    block(0.09, 0.34, 0.075, mat("#4c79b9"), 0.19, 1.34, 0.23);
    block(0.055, 0.055, 0.025, accent, -0.19, 1.25, 0.28);
    block(0.055, 0.055, 0.025, accent, 0.19, 1.25, 0.28);
  }

  // Head, neck and face use square geometry for a consistent Roblox/voxel read.
  block(0.22, 0.18, 0.2, skin, 0, 1.59, 0);
  const faceWidth = c.faceShape === "round" ? 0.74 : c.faceShape === "heart" ? 0.69 : c.faceShape === "square" ? 0.76 : feminine ? 0.68 : 0.72;
  const faceHeight = c.faceShape === "round" ? 0.68 : c.faceShape === "oval" ? 0.76 : 0.72;
  const head = block(faceWidth, faceHeight, 0.64, skin, 0, 2.02, 0);
  if (c.faceShape === "heart") block(faceWidth * 0.82, 0.2, 0.66, skin, 0, 1.78, 0.015);
  if (c.faceShape === "square") head.scale.set(1, 1, 1.04);
  // Ears have outer and inner surfaces so they read from front, side, and three-quarter views.
  const earInner = mat(c.skinColor);
  earInner.color.multiplyScalar(0.78);
  for (const side of [-1, 1]) {
    block(0.13, 0.2, 0.16, skin, side * 0.39, 2.0, -0.005);
    block(0.035, 0.09, 0.04, earInner, side * 0.455, 2.0, 0.075);
  }
  // Facial features are separate meshes so each option changes the actual 3D face.
  for (const side of [-1, 1]) {
    const eyeY = c.expression === "sleepy" ? 2.075 : 2.08;
    const eyeWidth = c.eyeStyle === "wide" || c.eyeStyle === "anime" ? 0.105 : 0.075;
    const eyeHeight = c.eyeStyle === "sleepy" || c.expression === "serious" ? 0.035 : c.eyeStyle === "anime" ? 0.12 : 0.075;
    block(eyeWidth, eyeHeight, 0.045, eyes, side * 0.16, eyeY, 0.337);
    if (c.eyeStyle === "anime") block(0.035, 0.045, 0.018, mat("#ffffff"), side * 0.16 - 0.018, eyeY + 0.018, 0.364);
    const browWidth = c.eyebrowStyle === "thick" ? 0.14 : 0.11;
    const browY = c.expression === "curious" && side === 1 ? 2.22 : 2.2;
    const brow = block(browWidth, c.eyebrowStyle === "thick" ? 0.045 : 0.025, 0.04, hair, side * 0.16, browY, 0.34);
    if (c.eyebrowStyle === "arched" || (c.expression === "excited" && side === 1)) brow.rotation.z = side * -0.16;
    if (c.eyebrowStyle === "soft") brow.scale.x = 0.9;
  }
  if (c.noseStyle === "button") {
    const nose = add(new THREE.SphereGeometry(0.055, 8, 6), skin, 0, 1.96, 0.36);
    nose.scale.set(1, 0.8, 0.7);
  } else if (c.noseStyle === "wide") {
    block(0.12, 0.06, 0.07, skin, 0, 1.95, 0.36);
  } else {
    block(0.055, 0.08, 0.05, skin, 0, 1.96, 0.36);
  }
  const mouthY = c.expression === "surprised" ? 1.8 : 1.82;
  if (c.mouthStyle === "open" || c.expression === "excited" || c.expression === "surprised") {
    const mouth = add(new THREE.SphereGeometry(c.expression === "surprised" ? 0.075 : 0.065, 8, 6), dark, 0, mouthY, 0.35);
    mouth.scale.set(c.expression === "surprised" ? 0.75 : 1.35, c.expression === "surprised" ? 1.3 : 0.8, 0.35);
  } else {
    const smile = add(new THREE.BoxGeometry(c.mouthStyle === "grin" ? 0.23 : 0.17, 0.025, 0.035), dark, 0, mouthY, 0.35);
    if (c.mouthStyle === "smile" || c.expression === "happy") smile.rotation.z = Math.PI;
    if (c.mouthStyle === "neutral" || c.expression === "serious" || c.expression === "calm") smile.rotation.z = 0;
  }
  if (c.expression === "curious") block(0.06, 0.025, 0.025, dark, 0.12, 1.82, 0.35);

  // Full hair cap, side locks, and rear panel create a real silhouette from every angle.
  const cap = block(0.78, 0.2, 0.7, hair, 0, 2.43, -0.01);
  block(0.78, 0.12, 0.16, hair, 0, 2.31, 0.28);
  block(0.68, 0.56, 0.16, hair, 0, 2.08, -0.34); // back of head
  for (const side of [-1, 1]) {
    block(0.12, 0.25, 0.18, hair, side * 0.34, 2.28, 0.02); // sideburn
  }
  if (c.hairStyle === "curly" || c.hairStyle === "wavy") {
    for (const x of [-0.3, -0.1, 0.1, 0.3]) {
      block(0.18, 0.18, 0.2, hair, x, 2.53, 0.12);
      if (c.hairStyle === "wavy") {
        block(0.16, 0.34, 0.22, hair, x * 1.12, 2.17, -0.02);
      }
    }
  }
  if (c.hairStyle === "long" || c.hairStyle === "bob") {
    const length = c.hairStyle === "long" ? 0.88 : 0.42;
    for (const side of [-1, 1]) {
      block(0.18, length, 0.62, hair, side * 0.34, 2.06 - length / 2, -0.02);
      block(0.17, length, 0.2, hair, side * 0.34, 2.06 - length / 2, 0.22);
    }
    if (c.hairStyle === "long") block(0.62, 0.42, 0.18, hair, 0, 1.68, -0.34);
  }
  if (c.hairStyle === "ponytail") {
    block(0.22, 0.22, 0.2, hair, 0.28, 2.18, -0.35);
    block(0.2, 0.62, 0.2, hair, 0.3, 1.82, -0.42);
    block(0.24, 0.12, 0.22, accent, 0.3, 2.12, -0.42);
    block(0.16, 0.3, 0.55, hair, -0.34, 2.08, -0.02);
  }
  if (c.hairStyle === "bun") block(0.25, 0.22, 0.25, hair, 0, 2.64, -0.22);
  if (c.hairStyle === "afro") {
    for (const x of [-0.3, -0.1, 0.1, 0.3]) for (const z of [-0.18, 0.08]) block(0.2, 0.2, 0.2, hair, x, 2.53, z);
    block(0.76, 0.18, 0.66, hair, 0, 2.45, -0.02);
  }
  if (c.hairStyle === "mohawk") {
    block(0.18, 0.34, 0.62, hair, 0, 2.58, -0.02);
    block(0.18, 0.18, 0.2, hair, 0, 2.79, -0.02);
  }
  if (c.hairStyle === "sidepart") {
    block(0.42, 0.12, 0.58, hair, -0.17, 2.52, 0.02);
    block(0.18, 0.1, 0.3, hair, 0.2, 2.48, 0.12);
    block(0.14, 0.22, 0.2, hair, 0.34, 2.23, 0.02);
  }
  if (c.hairStyle === "twinbun") {
    for (const x of [-0.28, 0.28]) {
      block(0.24, 0.22, 0.24, hair, x, 2.62, -0.16);
      block(0.12, 0.08, 0.12, accent, x, 2.73, -0.16);
      block(0.12, 0.32, 0.16, hair, x, 2.16, -0.04);
    }
  }
  if (c.hairStyle === "braids") {
    for (const side of [-1, 1]) {
      for (let segment = 0; segment < 4; segment++) {
        block(0.16, 0.2, 0.18, hair, side * 0.36, 2.12 - segment * 0.2, 0.02);
      }
      block(0.18, 0.1, 0.18, accent, side * 0.36, 1.28, 0.02);
      block(0.16, 0.22, 0.18, hair, side * 0.36, 2.34, -0.02);
    }
  }
  if (c.hairStyle === "undercut") {
    for (const side of [-1, 1]) block(0.12, 0.12, 0.56, dark, side * 0.34, 2.35, -0.02);
    block(0.38, 0.2, 0.62, hair, -0.08, 2.55, 0.0);
  }
  // "spiky" is deliberately a short block haircut for old saved profiles.
  if (c.hairStyle === "spiky") cap.scale.set(1, 0.8, 1);

  // Arms include full sleeves and hands; style changes affect sleeves as well as torso.
  const arms: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * (c.genderStyle === "feminine" ? 0.41 : 0.43), 1.37, 0);
    const sleeveMaterial = c.outfitStyle === "jacket" ? accent : shirt;
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.58, 0.34), sleeveMaterial);
    sleeve.position.y = -0.24;
    arm.add(sleeve);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.24), skin);
    hand.position.set(side * 0.015, -0.61, 0.015);
    arm.add(hand);
    root.add(arm);
    arms.push(arm);
  }

  // Optional second slot: wearable accessories can combine with head/face accessories.
  const wearable = c.wearable ?? "none";
  if (wearable === "backpack") {
    block(0.48, 0.55, 0.2, accent, 0, 1.13, -0.31);
    block(0.12, 0.62, 0.12, dark, -0.29, 1.13, -0.19);
    block(0.12, 0.62, 0.12, dark, 0.29, 1.13, -0.19);
  }
  if (wearable === "wings") {
    for (const side of [-1, 1]) {
      const wing = block(0.42, 0.56, 0.1, accent, side * 0.48, 1.4, -0.29);
      wing.rotation.z = side * -0.28;
      block(0.22, 0.22, 0.1, accent, side * 0.62, 1.67, -0.28);
    }
  }
  if (wearable === "scarf") {
    block(0.5, 0.13, 0.48, accent, 0, 1.58, 0.02);
    block(0.13, 0.42, 0.08, accent, 0.18, 1.34, 0.25);
  }
  if (wearable === "necklace") {
    block(0.36, 0.06, 0.06, accent, 0, 1.55, 0.25);
    block(0.1, 0.13, 0.06, accent, 0, 1.43, 0.27);
  }
  if (wearable === "armband") {
    for (const side of [-1, 1]) block(0.27, 0.09, 0.36, accent, side * 0.43, 1.26, 0);
  }
  if (wearable === "utility-belt") {
    block(0.76, 0.12, 0.48, accent, 0, 0.78, 0);
    block(0.13, 0.16, 0.08, dark, 0.25, 0.78, 0.27);
  }
  if (wearable === "earrings") {
    for (const side of [-1, 1]) {
      const earring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 6, 10), accent);
      earring.position.set(side * 0.47, 1.9, 0.09);
      root.add(earring);
    }
  }

  // Accessories sit on the block head and stay inside its silhouette.
  if (c.accessory === "cap") {
    block(0.82, 0.12, 0.76, accent, 0, 2.53, 0);
    block(0.9, 0.08, 0.38, accent, 0, 2.45, 0.29);
  }
  if (c.accessory === "beanie") {
    block(0.78, 0.25, 0.68, accent, 0, 2.52, 0);
    block(0.8, 0.09, 0.7, dark, 0, 2.39, 0);
    block(0.14, 0.12, 0.14, accent, 0, 2.7, -0.02);
  }
  if (c.accessory === "headphones") {
    block(0.12, 0.48, 0.14, dark, -0.4, 2.15, 0);
    block(0.12, 0.48, 0.14, dark, 0.4, 2.15, 0);
    block(0.14, 0.22, 0.18, accent, -0.42, 2.02, 0.02);
    block(0.14, 0.22, 0.18, accent, 0.42, 2.02, 0.02);
    block(0.76, 0.1, 0.12, dark, 0, 2.45, -0.2);
  }
  if (c.accessory === "glasses") {
    for (const side of [-1, 1]) {
      const lens = add(new THREE.BoxGeometry(0.22, 0.14, 0.035), dark, side * 0.15, 2.08, 0.37);
      lens.material = dark;
      block(0.08, 0.035, 0.035, accent, side * 0.15, 2.08, 0.395);
    }
    block(0.12, 0.035, 0.035, dark, 0, 2.08, 0.37);
  }
  if (c.accessory === "bow") {
    block(0.19, 0.16, 0.08, accent, -0.23, 2.5, 0.22);
    block(0.19, 0.16, 0.08, accent, -0.04, 2.5, 0.22);
    block(0.07, 0.07, 0.08, dark, -0.14, 2.5, 0.28);
  }
  if (c.accessory === "crown") {
    block(0.48, 0.1, 0.32, accent, 0, 2.48, 0);
    for (const x of [-0.18, 0, 0.18]) block(0.1, 0.18, 0.1, accent, x, 2.61, 0);
  }
  if (c.accessory === "comet") {
    block(0.12, 0.44, 0.12, accent, 0.38, 2.52, 0.12);
    block(0.2, 0.12, 0.12, accent, 0.38, 2.76, 0.12);
  }
  if (c.accessory === "leaf") {
    const leaf = block(0.16, 0.32, 0.1, accent, 0.3, 2.57, 0.08);
    leaf.rotation.z = -0.35;
  }
  if (c.accessory === "star") block(0.22, 0.22, 0.12, accent, 0, 2.69, 0.12);

  root.userData.bobOffset = index * 0.7;
  root.userData.arms = arms;
  root.userData.legs = legs;
  return root;
}
