import test from "node:test";
import assert from "node:assert/strict";
import { buildAvatarModel, DEFAULT_AVATAR_CONFIG } from "../app/components/avatar-model.ts";

function geometrySignature(overrides = {}) {
  const avatar = buildAvatarModel({ ...DEFAULT_AVATAR_CONFIG, ...overrides });
  const parts = [];
  avatar.updateMatrixWorld(true);
  avatar.traverse((object) => {
    if (!object.isMesh) return;
    const position = object.geometry.attributes.position;
    const vertices = position ? Array.from(position.array, (value) => Number(value.toFixed(4))).join(",") : "";
    const vector = (value) => [value.x, value.y, value.z].map((part) => Number(part.toFixed(4))).join(",");
    parts.push([
      object.geometry.type,
      vector(object.position),
      vector(object.scale),
      vector(object.rotation),
      vertices,
    ].join("|"));
  });
  return parts.join("\n");
}

const visualOptions = {
  hairStyle: ["short", "curly", "long", "spiky", "bob", "ponytail", "bun", "afro", "mohawk", "sidepart", "twinbun", "braids", "undercut", "wavy"],
  eyeStyle: ["round", "wide", "sleepy", "anime"],
  eyebrowStyle: ["soft", "straight", "arched", "thick"],
  noseStyle: ["small", "button", "wide"],
  mouthStyle: ["smile", "grin", "neutral", "open"],
  expression: ["happy", "calm", "excited", "curious", "serious", "surprised"],
  faceShape: ["oval", "round", "square", "heart"],
  handStyle: ["block", "mitten", "fingers", "glove"],
  armStyle: ["classic", "slim"],
};

for (const [field, values] of Object.entries(visualOptions)) {
  test(`3D avatar geometry visibly changes for every ${field} option`, () => {
    const signatures = values.map((value) => geometrySignature({ [field]: value }));
    assert.equal(new Set(signatures).size, values.length, `${field} options must not render identical geometry`);
  });
}

test("masculine and feminine avatars have distinct voxel body silhouettes", () => {
  assert.notEqual(
    geometrySignature({ genderStyle: "masculine" }),
    geometrySignature({ genderStyle: "feminine" }),
  );
});

test("voxel hands retain the animated arm groups and each arm has its own hand geometry", () => {
  const avatar = buildAvatarModel({ ...DEFAULT_AVATAR_CONFIG, handStyle: "fingers" });
  assert.equal(avatar.userData.arms.length, 2);
  for (const arm of avatar.userData.arms) {
    assert.ok(arm.children.length >= 7, "each arm contains sleeve, cuff, palm, four pixel fingers and thumb");
  }
});
