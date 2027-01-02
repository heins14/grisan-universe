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
  handStyle?: "block" | "mitten" | "fingers" | "glove";
  armStyle?: "classic" | "slim";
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
  noseStyle: "small", mouthStyle: "smile", expression: "happy", faceShape: "oval", handStyle: "fingers", armStyle: "classic", shirtColor: "#ff875f",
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
  const handStyle = c.handStyle ?? "fingers";
  const armStyle = c.armStyle ?? "classic";
  const armWidth = armStyle === "classic" ? 0.25 : armStyle === "slim" ? 0.2 : 0.25;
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
    // The complete shoe is assembled from overlapping same-color voxel pieces.
    // This keeps the heel/back, side walls, toe and sole consistent in every view.
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.48), shoes);
    foot.name = "avatar-shoe-main";
    foot.position.set(0, -0.57, 0.075);
    leg.add(foot);
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.16), shoes);
    heel.name = "avatar-shoe-heel-back";
    heel.position.set(0, -0.57, -0.13);
    leg.add(heel);
    const toe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.13), shoes);
    toe.name = "avatar-shoe-toe";
    toe.position.set(0, -0.55, 0.27);
    leg.add(toe);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.055, 0.5), shoes);
    sole.name = "avatar-shoe-sole";
    sole.position.set(0, -0.66, 0.075);
    leg.add(sole);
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

  // Papercraft/voxel head: six-sided head with separately modeled face planes.
  block(0.22, 0.18, 0.2, skin, 0, 1.59, 0);
  const faceWidth = c.faceShape === "round" ? 0.72 : c.faceShape === "heart" ? 0.78 : c.faceShape === "square" ? 0.8 : feminine ? 0.68 : 0.72;
  const faceHeight = c.faceShape === "round" ? 0.7 : c.faceShape === "oval" || c.faceShape === "heart" ? 0.78 : 0.72;
  const head = block(faceWidth, faceHeight, 0.64, skin, 0, 2.02, 0);
  const headVertices = head.geometry.attributes.position;
  for (let vertex = 0; vertex < headVertices.count; vertex++) {
    const y = headVertices.getY(vertex);
    const taper = c.faceShape === "heart"
      ? (y < 0 ? 0.58 : y < 0.2 ? 0.86 : 1)
      : c.faceShape === "oval"
        ? (y < 0 ? 0.84 : 1)
        : c.faceShape === "round" ? 0.94 : 1;
    headVertices.setX(vertex, headVertices.getX(vertex) * taper);
  }
  headVertices.needsUpdate = true;
  head.geometry.computeVertexNormals();
  if (c.faceShape === "square") head.scale.set(1.04, 1, 1.05);
  // Ears have outer and inner surfaces for clear side and three-quarter views.
  const earInner = mat(c.skinColor);
  earInner.color.multiplyScalar(0.72);
  for (const side of [-1, 1]) {
    block(0.14, 0.2, 0.18, skin, side * (faceWidth / 2 + 0.005), 2.0, -0.005);
    block(0.045, 0.1, 0.045, earInner, side * (faceWidth / 2 + 0.075), 2.0, 0.075);
  }

  // Pixel eyes and eyebrows: each option changes shape, scale and/or construction.
  for (const side of [-1, 1]) {
    const eyeX = side * 0.16;
    const eyeY = c.expression === "calm" ? 2.055 : 2.075;
    if (c.eyeStyle === "round") {
      block(0.085, c.expression === "surprised" ? 0.12 : c.expression === "serious" ? 0.035 : 0.085, 0.05, eyes, eyeX, eyeY, 0.345);
    } else if (c.eyeStyle === "wide") {
      block(0.13, c.expression === "surprised" ? 0.11 : c.expression === "serious" ? 0.035 : 0.075, 0.05, eyes, eyeX, eyeY, 0.345);
      block(0.035, 0.025, 0.02, mat("#ffffff"), eyeX - 0.025, 2.09, 0.374);
    } else if (c.eyeStyle === "sleepy") {
      block(0.12, c.expression === "surprised" ? 0.07 : 0.035, 0.055, eyes, eyeX, eyeY, 0.345);
      block(0.13, 0.018, 0.035, hair, eyeX, 2.092, 0.36);
    } else if (c.eyeStyle === "anime") {
      block(0.11, c.expression === "surprised" ? 0.17 : 0.14, 0.055, eyes, eyeX, eyeY, 0.345);
      block(0.04, 0.055, 0.025, mat("#ffffff"), eyeX - 0.02, 2.105, 0.377);
      block(0.025, 0.035, 0.02, dark, eyeX + 0.015, 2.045, 0.377);
    }
    const browY = c.expression === "curious" && side === 1 ? 2.23 : c.expression === "surprised" ? 2.235 : c.expression === "excited" ? 2.22 : 2.19;
    if (c.eyebrowStyle === "straight") block(0.13, 0.022, 0.045, hair, eyeX, browY, 0.345);
    else if (c.eyebrowStyle === "thick") block(0.15, 0.055, 0.05, hair, eyeX, browY, 0.345);
    else if (c.eyebrowStyle === "arched") {
      block(0.045, 0.035, 0.045, hair, eyeX - side * 0.045, browY, 0.345);
      block(0.045, 0.055, 0.045, hair, eyeX, browY + 0.018, 0.345);
      block(0.045, 0.035, 0.045, hair, eyeX + side * 0.045, browY, 0.345);
    } else if (c.eyebrowStyle === "soft") {
      block(0.04, 0.025, 0.045, hair, eyeX - side * 0.045, browY - 0.008, 0.345);
      block(0.06, 0.035, 0.045, hair, eyeX, browY + 0.008, 0.345);
      block(0.04, 0.025, 0.045, hair, eyeX + side * 0.045, browY - 0.008, 0.345);
    }
  }

  // Nose styles are readable from the front and three-quarter views.
  if (c.noseStyle === "small") block(0.045, 0.07, 0.065, skin, 0, 1.96, 0.365);
  else if (c.noseStyle === "button") {
    block(0.09, 0.07, 0.09, skin, 0, 1.955, 0.39);
    block(0.025, 0.02, 0.018, earInner, -0.018, 1.94, 0.438);
    block(0.025, 0.02, 0.018, earInner, 0.018, 1.94, 0.438);
  } else if (c.noseStyle === "wide") {
    block(0.14, 0.065, 0.08, skin, 0, 1.95, 0.39);
    block(0.035, 0.025, 0.02, earInner, -0.045, 1.93, 0.435);
    block(0.035, 0.025, 0.02, earInner, 0.045, 1.93, 0.435);
  }

  // Pixel mouth: smile, grin, neutral and open have visibly different silhouettes.
  const mouthY = c.expression === "surprised" ? 1.79 : c.expression === "excited" ? 1.81 : 1.82;
  if (c.mouthStyle === "open" || c.expression === "surprised" || c.expression === "excited") {
    block(c.expression === "surprised" ? 0.09 : 0.16, c.expression === "surprised" ? 0.13 : 0.1, 0.045, dark, 0, mouthY, 0.365);
    if (c.expression === "excited") block(0.09, 0.025, 0.02, mat("#f28b9a"), 0, mouthY - 0.025, 0.392);
  } else if (c.mouthStyle === "grin") {
    block(0.24, 0.075, 0.045, dark, 0, mouthY, 0.365);
    block(0.17, 0.025, 0.02, mat("#fff5e8"), 0, mouthY + 0.022, 0.392);
    block(0.025, 0.045, 0.02, dark, -0.12, mouthY + 0.015, 0.392);
    block(0.025, 0.045, 0.02, dark, 0.12, mouthY + 0.015, 0.392);
  } else if (c.mouthStyle === "neutral" || c.expression === "serious" || c.expression === "calm") {
    block(0.15, 0.025, 0.04, dark, 0, mouthY, 0.365);
  } else if (c.mouthStyle === "smile") {
    block(0.16, 0.025, 0.04, dark, 0, mouthY, 0.365);
    block(0.04, 0.025, 0.04, dark, -0.06, mouthY + 0.018, 0.365);
    block(0.04, 0.025, 0.04, dark, 0.06, mouthY + 0.018, 0.365);
  }
  if (c.expression === "happy") {
    const blush = mat("#e99b87");
    block(0.07, 0.035, 0.025, blush, -0.25, 1.91, 0.345);
    block(0.07, 0.035, 0.025, blush, 0.25, 1.91, 0.345);
  }

  // Hair volumes follow the papercraft head faces: top, left/right sides and back.
  // back of head: a separate rear hair panel for side and rear views.
  const hairBack = () => {
    const panel = block(0.78, 0.62, 0.2, hair, 0, 2.08, -0.35);
    panel.name = "avatar-hair-back-panel";
    return panel;
  };
  // Side panels begin slightly inside the crown and overlap the rear panel.
  // Their front-facing strips overlap the main side volume to avoid floating seams.
  const hairSides = (length: number, depth = 0.34) => {
    for (const side of [-1, 1]) {
      const panel = block(0.18, length, depth, hair, side * 0.34, 2.34 - length / 2, -0.02);
      panel.name = `avatar-hair-side-panel-${side}`;
      const sideFront = block(0.14, length * 0.78, 0.18, hair, side * 0.39, 2.34 - length / 2, 0.13);
      sideFront.name = `avatar-hair-side-front-${side}`;
    }
  };
  const fringe = (style: "flat" | "swept" | "spiky" = "flat") => {
    if (style === "flat") block(0.74, 0.12, 0.18, hair, 0, 2.31, 0.29);
    if (style === "swept") {
      block(0.48, 0.14, 0.2, hair, -0.13, 2.32, 0.29);
      block(0.2, 0.12, 0.18, hair, 0.2, 2.28, 0.29);
    }
    if (style === "spiky") for (const x of [-0.25, -0.08, 0.1, 0.27]) block(0.13, 0.22, 0.16, hair, x, 2.36, 0.24);
  };
  if (c.hairStyle === "short") {
    hairBack(); hairSides(0.28, 0.18);
    block(0.76, 0.2, 0.68, hair, 0, 2.43, -0.005); fringe("flat");
  } else if (c.hairStyle === "spiky") {
    hairBack(); hairSides(0.22, 0.16);
    block(0.72, 0.16, 0.58, hair, 0, 2.42, -0.02); fringe("spiky");
  } else if (c.hairStyle === "curly" || c.hairStyle === "wavy") {
    hairBack(); hairSides(c.hairStyle === "wavy" ? 0.58 : 0.34, 0.2);
    for (const x of [-0.3, -0.1, 0.1, 0.3]) for (const z of [-0.2, 0.02, 0.22]) {
      if (c.hairStyle === "curly" || z >= 0.02) block(0.2, 0.2, 0.2, hair, x, 2.48 + (x === 0 ? 0.035 : 0), z);
    }
    if (c.hairStyle === "wavy") for (const side of [-1, 1]) {
      block(0.16, 0.18, 0.18, hair, side * 0.36, 2.34, 0.2);
      block(0.16, 0.18, 0.18, hair, side * 0.36, 2.12, 0.2);
    }
  } else if (c.hairStyle === "long") {
    hairBack(); hairSides(1.0, 0.24);
    block(0.78, 0.22, 0.68, hair, 0, 2.43, -0.01); fringe("swept");
    block(0.58, 0.26, 0.18, hair, 0, 1.56, -0.35);
  } else if (c.hairStyle === "bob") {
    hairBack(); hairSides(0.52, 0.25);
    block(0.78, 0.22, 0.68, hair, 0, 2.43, -0.01); fringe("flat");
    block(0.58, 0.18, 0.22, hair, 0, 1.83, -0.34);
  } else if (c.hairStyle === "ponytail") {
    hairBack(); hairSides(0.3, 0.34);
    block(0.72, 0.2, 0.66, hair, 0, 2.43, -0.02); fringe("swept");
    block(0.28, 0.26, 0.25, hair, 0.28, 2.2, -0.42);
    block(0.22, 0.62, 0.22, hair, 0.3, 1.78, -0.5);
    block(0.25, 0.1, 0.24, accent, 0.3, 2.06, -0.5);
  } else if (c.hairStyle === "bun") {
    hairBack(); hairSides(0.28, 0.18);
    block(0.78, 0.2, 0.68, hair, 0, 2.43, -0.01); fringe("flat");
    block(0.34, 0.3, 0.32, hair, 0, 2.66, -0.28);
  } else if (c.hairStyle === "afro") {
    hairBack();
    for (const x of [-0.34, -0.17, 0, 0.17, 0.34]) for (const z of [-0.2, 0, 0.2]) block(0.2, 0.2, 0.2, hair, x, 2.47, z);
    hairSides(0.34, 0.2);
  } else if (c.hairStyle === "mohawk") {
    hairBack(); hairSides(0.2, 0.15);
    block(0.22, 0.34, 0.68, hair, 0, 2.58, -0.01);
    for (const z of [-0.24, -0.06, 0.12, 0.28]) block(0.2, 0.14, 0.18, hair, 0, 2.78, z);
  } else if (c.hairStyle === "sidepart") {
    hairBack(); hairSides(0.25, 0.16);
    block(0.78, 0.2, 0.68, hair, 0, 2.43, -0.01); fringe("swept");
    block(0.24, 0.12, 0.32, hair, 0.27, 2.31, 0.12);
  } else if (c.hairStyle === "twinbun") {
    hairBack(); hairSides(0.38, 0.2);
    block(0.76, 0.18, 0.66, hair, 0, 2.42, -0.01); fringe("flat");
    for (const x of [-0.3, 0.3]) {
      block(0.28, 0.28, 0.28, hair, x, 2.64, -0.2);
      block(0.12, 0.1, 0.12, accent, x, 2.78, -0.2);
    }
  } else if (c.hairStyle === "braids") {
    hairBack(); hairSides(0.42, 0.34);
    block(0.76, 0.2, 0.68, hair, 0, 2.43, -0.01); fringe("flat");
    for (const side of [-1, 1]) {
      for (let segment = 0; segment < 5; segment++) block(0.17, 0.2, 0.19, hair, side * 0.37, 2.17 - segment * 0.19, 0.02);
      block(0.2, 0.1, 0.2, accent, side * 0.37, 1.16, 0.02);
    }
  } else if (c.hairStyle === "undercut") {
    hairBack(); hairSides(0.2, 0.34);
    for (const side of [-1, 1]) block(0.11, 0.18, 0.58, dark, side * 0.35, 2.36, -0.01);
    block(0.52, 0.22, 0.68, hair, -0.1, 2.48, -0.01); fringe("swept");
  }

  // Pixel sleeves, cuffs and hands. Fingers are individual voxel blocks.
  const arms: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * (feminine ? 0.41 : 0.43), 1.37, 0);
    const sleeveMaterial = c.outfitStyle === "jacket" ? accent : shirt;
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(armWidth, 0.58, 0.34), sleeveMaterial);
    sleeve.position.y = -0.24; arm.add(sleeve);
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(armWidth + 0.02, 0.08, 0.36), c.outfitStyle === "jacket" ? dark : shirt);
    cuff.position.y = -0.5; arm.add(cuff);
    if (handStyle === "mitten") {
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.23, 0.25), skin);
      hand.position.set(side * 0.015, -0.64, 0.015); arm.add(hand);
    } else if (handStyle === "glove") {
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.22, 0.25), accent);
      hand.position.set(side * 0.015, -0.64, 0.015); arm.add(hand);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.1, 0.26), skin);
      palm.position.set(side * 0.015, -0.69, 0.025); arm.add(palm);
    } else {
      const palm = new THREE.Mesh(new THREE.BoxGeometry(handStyle === "block" ? 0.22 : 0.2, 0.18, 0.25), skin);
      palm.position.set(side * 0.015, -0.64, 0.015); arm.add(palm);
      if (handStyle === "fingers") {
        for (let finger = 0; finger < 4; finger++) {
          const digit = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11 + (finger % 2) * 0.02, 0.12), skin);
          digit.position.set(-0.07 + finger * 0.047, -0.77 - (finger % 2) * 0.01, 0.06); arm.add(digit);
        }
        const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.12), skin);
        thumb.position.set(side * 0.13, -0.67, 0.04); arm.add(thumb);
      }
    }
    root.add(arm); arms.push(arm);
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
