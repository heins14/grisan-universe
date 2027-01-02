import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const backend = await readFile(new URL("../supabase/functions/admin-player-management/index.ts", import.meta.url), "utf8");

const source = await readFile(new URL("../app/admin/player-manager.tsx", import.meta.url), "utf8");
const loadStart = source.indexOf("const loadPlayers=useCallback");
const loadEnd = source.indexOf("useEffect(()=>{void loadPlayers()", loadStart);
const loadPlayers = source.slice(loadStart, loadEnd);

test("player list refresh does not reload classes after the initial successful read", () => {
  assert.match(source, /classesLoaded=useRef\(false\)/);
  assert.match(loadPlayers, /classesLoaded\.current\?Promise\.resolve\(null\):client\.functions\.invoke<Result>\("admin-player-management",\{body:\{action:"list-classes"\}\}\)/);
  assert.match(loadPlayers, /if\(c\)\{[\s\S]*?classesLoaded\.current=true\}/);
});

test("player list remains paginated and class assignment keeps local class data", () => {
  assert.match(loadPlayers, /action:"list",page,search:query/);
  assert.match(source, /setClasses\(current=>\[\.\.\.current,data\.class!\]/);
  assert.match(source, /await loadPlayers\(playerPage,search\)/);
});

test("class-list failures remain retryable instead of marking the cache loaded", () => {
  assert.match(loadPlayers, /if\(c&&\(c\.error\|\|c\.data\?\.error\)\)/);
  assert.ok(!/classesLoaded\.current=true/.test(loadPlayers.slice(0, loadPlayers.indexOf("if(c){"))));
});


test("bulk player input accepts spreadsheet tabs and legacy pipe separators", () => {
  assert.ok(source.includes("line.split(/[|\\t]/)"));
  assert.match(source, /PIN otomatis 8 angka/);
  assert.match(source, /filter\(row=>!\(\["username","kode","kode_pemain"\]/);
  assert.match(source, /Cetak atau salin kartu sebelum menutup halaman/);
});

test("school metadata is hidden from player manager and class API projections", () => {
  assert.doesNotMatch(source, /school_name|school-name|schoolName/);
  assert.match(source, /body:\{action:"create-class",className\}/);
  assert.match(backend, /select\("id,name,created_at"\)\.order\("name"\)/);
  assert.match(backend, /class:game_classes\(name\)/);
  assert.match(backend, /select\("school_name"\)\.order\("created_at",\{ascending:true\}\)/);
  assert.match(backend, /const schoolName=existingClass\?\.school_name\?\?"Sekolah Utama"/);
});


test("selected player reset uses the existing targeted PIN endpoint and supports up to 100 selected codes", () => {
  assert.ok(source.includes("selectedUsernames,setSelectedUsernames]=useState<string[]>([])"));
  assert.ok(source.includes("Pilih semua di halaman ini"));
  assert.ok(source.includes("Reset PIN peserta terpilih"));
  assert.ok(source.includes('action:"reset-passwords",players:selectedUsernames.map(username=>({username}))'));
  assert.ok(source.includes("selectedUsernames.length>=100"));
});


test("additional administrators are provisioned server-side with an admin profile and rollback on profile failure", () => {
  assert.ok(source.includes("Tambah pengelola / admin"));
  assert.ok(source.includes('action:"create-admin"'));
  assert.ok(backend.includes('if(body.action==="create-admin")'));
  assert.ok(backend.includes('role:"admin",class_id:null'));
  assert.ok(backend.includes('account_type:"admin"'));
  assert.ok(backend.includes('await admin.auth.admin.deleteUser(created.user.id)'));
});
