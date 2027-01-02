import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const model = read("../app/components/avatar-model.ts");
const editor = read("../app/components/avatar-customizer.tsx");
const action = read("../app/profile/actions.ts");
const thumbnail = read("../app/components/avatar-thumbnail.tsx");

const wearableOptions = ["none", "scarf", "backpack", "wings", "necklace", "armband", "utility-belt", "earrings"];

test("wearable accessory slot stays synchronized across editor, model, save allowlist, and thumbnail", () => {
  assert.match(model, /wearable\?:\s*"none"[\s\S]*?"utility-belt"/);
  assert.match(model, /wearable:\s*"none"/);
  assert.match(model, /c\.wearable\s*\?\?\s*"none"/);
  for (const option of wearableOptions) {
    assert.ok(editor.includes(`["${option}"`), `editor is missing ${option}`);
    assert.ok(action.includes(`"${option}"`), `server allowlist is missing ${option}`);
    assert.ok(thumbnail.includes(`c.wearable === "${option}"`) || option === "none", `thumbnail is missing ${option}`);
    if (option !== "none") assert.ok(model.includes(`wearable === "${option}"`), `3D model is missing ${option}`);
  }
});

test("preview rotation supports pointer drag, capture, cancellation, and accessible reset controls", () => {
  assert.match(editor, /rotation\s*=\s*useRef\(0\)/);
  assert.match(editor, /onPointerDown=/);
  assert.match(editor, /setPointerCapture\(event\.pointerId\)/);
  assert.match(editor, /onPointerMove=/);
  assert.match(editor, /onPointerCancel=/);
  assert.match(editor, /rotation\.current\s*=\s*0/);
  assert.match(editor, /Putar avatar ke kiri/);
  assert.match(editor, /Putar avatar ke kanan/);
  assert.match(editor, /avatar\.rotation\.y\s*=\s*rotation\.current/);
  assert.doesNotMatch(editor, /Math\.sin\(performance\.now\(\)\s*\*\s*0\.0004\)/);
});

test("second accessory slot remains optional for old saved avatar configurations", () => {
  assert.match(model, /wearable\?:/);
  assert.match(model, /const wearable = c\.wearable \?\? "none"/);
  assert.match(editor, /\.\.\.DEFAULT_AVATAR_CONFIG, \.\.\.initialConfig/);
  assert.match(thumbnail, /\.\.\.DEFAULT_AVATAR_CONFIG, \.\.\.presets\[avatarKey\], \.\.\.config/);
});

test("gender silhouette, full-direction hair, ears, and integrated lower-body options stay synchronized", () => {
  assert.match(model, /const feminine = c\.genderStyle === "feminine"/);
  assert.match(model, /feminine \? 0\.78 : 0\.68/);
  assert.match(model, /Ears have outer and inner surfaces/);
  assert.match(model, /back of head/);
  assert.match(model, /Side panels are oriented as true left\/right walls/);
  assert.doesNotMatch(model, /Side panels begin slightly inside the crown/);
  assert.match(model, /leg\.position\.set\([^;]+0\.57/);
  assert.match(model, /bottomStyle === "skirt"/);
  for (const style of ["braids", "undercut", "wavy"]) {
    assert.ok(editor.includes(`["${style}"`), `editor missing hair style ${style}`);
    assert.ok(action.includes(`"${style}"`), `server allowlist missing hair style ${style}`);
    assert.ok(model.includes(`c.hairStyle === "${style}"`), `3D model missing hair style ${style}`);
  }
  for (const style of ["pants", "joggers", "shorts", "skirt", "leggings", "cargo"]) {
    assert.ok(editor.includes(`["${style}"`), `editor missing bottom style ${style}`);
    assert.ok(action.includes(`"${style}"`), `server allowlist missing bottom style ${style}`);
  }
  assert.match(editor, /Tampak belakang avatar/);
  assert.match(editor, /Tampak kiri avatar/);
  assert.match(editor, /Tampak kanan avatar/);
  assert.match(thumbnail, /c\.genderStyle === "feminine"/);
  assert.match(model, /bottomStyle === "shorts"[\s\S]*?const shorts = new THREE\.Mesh/);
  assert.match(model, /wearable === "earrings"/);
});


test("facial customization stays synchronized across editor, 3D model, server validation, and thumbnail", () => {
  const options = {
    eyeStyle: ["round", "wide", "sleepy", "anime"],
    eyebrowStyle: ["soft", "straight", "arched", "thick"],
    noseStyle: ["button", "small", "wide"],
    mouthStyle: ["smile", "grin", "neutral", "open"],
    expression: ["happy", "calm", "excited", "curious", "serious", "surprised"],
    faceShape: ["round", "oval", "square", "heart"],
  };
  for (const [field, values] of Object.entries(options)) {
    assert.ok(model.includes(field + ":") , "model type/default missing " + field);
    assert.ok(action.includes(field + ":["), "server allowlist missing " + field);
    assert.ok(editor.includes(field + ": { label:"), "editor group missing " + field);
    for (const value of values) {
      assert.ok(editor.includes(`["${value}"`), `editor missing ${field}=${value}`);
      assert.ok(action.includes(`"${value}"`), `server allowlist missing ${field}=${value}`);
    }
  }
  for (const marker of ["c.eyeStyle", "c.eyebrowStyle", "c.noseStyle", "c.mouthStyle", "c.expression"]) assert.ok(model.includes(marker), `3D face missing ${marker}`);
  for (const marker of ["c.eyeStyle", "c.eyebrowStyle", "c.noseStyle", "c.mouthStyle", "c.expression", "c.faceShape"]) assert.ok(thumbnail.includes(marker), `thumbnail missing ${marker}`);
  assert.match(editor, /id: "face", label: "Wajah"/);
});


test("voxel face choices produce distinct geometry and every hairstyle has top, side and/or back construction", () => {
  for (const style of ["short", "curly", "long", "spiky", "bob", "ponytail", "bun", "afro", "mohawk", "sidepart", "twinbun", "braids", "undercut", "wavy"]) {
    assert.ok(model.includes(`c.hairStyle === "${style}"`), `missing 3D hairstyle branch ${style}`);
  }
  for (const style of ["round", "wide", "sleepy", "anime"]) assert.ok(model.includes(`c.eyeStyle === "${style}"`), `missing eye geometry ${style}`);
  for (const style of ["soft", "straight", "arched", "thick"]) assert.ok(model.includes(`c.eyebrowStyle === "${style}"`), `missing eyebrow geometry ${style}`);
  for (const style of ["small", "button", "wide"]) assert.ok(model.includes(`c.noseStyle === "${style}"`), `missing nose geometry ${style}`);
  for (const style of ["smile", "grin", "neutral", "open"]) assert.ok(model.includes(`c.mouthStyle === "${style}"`), `missing mouth geometry ${style}`);
  for (const style of ["happy", "calm", "excited", "curious", "serious", "surprised"]) assert.ok(model.includes(`c.expression === "${style}"`), `missing expression geometry ${style}`);
  for (const style of ["oval", "round", "square", "heart"]) assert.ok(model.includes(`c.faceShape === "${style}"`), `missing head silhouette ${style}`);
  for (const style of ["block", "mitten", "fingers", "glove"]) {
    assert.ok(editor.includes(`["${style}"`), `editor missing hand style ${style}`);
    assert.ok(action.includes(`"${style}"`), `server allowlist missing hand style ${style}`);
    assert.ok(thumbnail.includes(`c.handStyle === "${style}"`), `thumbnail missing hand style ${style}`);
    assert.ok(model.includes(`handStyle === "${style}"`), `3D model missing hand style ${style}`);
  }
  assert.match(model, /const hairBack = \(\) => \{/);
  assert.match(model, /const hairSides = \(length: number/);
  assert.match(model, /for \(let finger = 0; finger < 4; finger\+\+\)/);
  assert.match(model, /const thumb = new THREE\.Mesh/);
  assert.match(model, /root\.userData\.arms = arms/);
  assert.match(model, /root\.userData\.legs = legs/);
});


test("classic and slim pixel arm models stay synchronized across editor, server, model and thumbnail", () => {
  for (const style of ["classic", "slim"]) {
    assert.ok(editor.includes(`["${style}"`), `editor missing arm style ${style}`);
    assert.ok(action.includes(`"${style}"`), `server allowlist missing arm style ${style}`);
    assert.ok(model.includes(`armStyle === "${style}"`), `3D model missing arm style ${style}`);
    assert.ok(thumbnail.includes(`c.armStyle === "${style}"`), `thumbnail missing arm style ${style}`);
  }
});
