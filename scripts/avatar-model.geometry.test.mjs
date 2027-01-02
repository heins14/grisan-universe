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


test("every hairstyle uses side walls oriented across the head depth and joined to crown/rear panels", () => {
  for (const style of visualOptions.hairStyle) {
    const avatar = buildAvatarModel({ ...DEFAULT_AVATAR_CONFIG, hairStyle: style });
    const named = new Map();
    avatar.traverse((object) => {
      if (object.isMesh && object.name) named.set(object.name, object);
    });
    const rear = named.get("avatar-hair-back-panel");
    assert.ok(rear, `${style}: missing rear panel`);
    for (const side of [-1, 1]) {
      const panel = named.get(`avatar-hair-side-panel-${side}`);
      assert.ok(panel, `${style}: missing side panel ${side}`);
      const { width, height, depth } = panel.geometry.parameters;
      assert.ok(depth > width * 3, `${style}: side panel must run front-to-back, not across the face`);
      assert.ok(panel.position.y + height / 2 >= 2.38, `${style}: side panel must overlap the crown`);
      assert.ok(panel.position.x * side > 0, `${style}: side panel must be on the correct side`);
      const sideRearEdge = panel.position.z - depth / 2;
      const rearSideEdge = rear.position.z + rear.geometry.parameters.depth / 2;
      assert.ok(sideRearEdge < rearSideEdge, `${style}: side and rear panels must overlap`);
    }
  }
});

test("shoe color is applied to the front, side, heel/back and sole as one consistent set", () => {
  const shoeColor = "#ff875c";
  const avatar = buildAvatarModel({ ...DEFAULT_AVATAR_CONFIG, shoeColor });
  const shoes = [];
  avatar.traverse((object) => {
    if (object.isMesh && object.name.startsWith("avatar-shoe-")) shoes.push(object);
  });
  const expectedParts = ["avatar-shoe-heel-back", "avatar-shoe-main", "avatar-shoe-sole", "avatar-shoe-toe"];
  assert.equal(shoes.length, expectedParts.length * 2, "both feet must contain all four shoe pieces");
  for (const part of expectedParts) {
    assert.equal(shoes.filter((shoe) => shoe.name === part).length, 2, `${part} must exist once per foot`);
  }
  for (const shoe of shoes) {
    assert.equal(shoe.material.color.getHexString(), "ff875c", `${shoe.name} must use the selected shoe color`);
  }
  const heel = shoes.find((shoe) => shoe.name === "avatar-shoe-heel-back");
  const toe = shoes.find((shoe) => shoe.name === "avatar-shoe-toe");
  assert.ok(heel.position.z < 0, "heel/back piece must face the rear");
  assert.ok(toe.position.z > 0, "toe piece must face the front");
});
