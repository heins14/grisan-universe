import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {CAMERA_FOLLOW_CONFIG,stepCameraFollow} from "../lib/games/misi-pulau-camera.mjs";
import {withMissionResultTimeout} from "../lib/games/misi-pulau-result-save.mjs";
import {cameraRelativeMovement,cameraViewYaw,normalizeJoystickInput,resumeStartedAt,stepCameraOrbit,stepTapMovement} from "../lib/games/misi-pulau-controls.mjs";
import {getMissionCheckpointTrigger,getMissionExitBearing,calculateMissionScore,createMissionRun,activateMissionQuestion,answerMissionQuestion,getActiveMissionActivity,advanceMissionActivity,finishMissionRun} from "../lib/games/misi-pulau-free-roam.mjs";
const read=p=>readFileSync(fileURLToPath(new URL(p,import.meta.url)),"utf8");
const world=read("../app/games/misi-pulau/world.tsx"),room=read("../app/games/misi-pulau/client.tsx"),solo=read("../app/games/misi-pulau/solo-client.tsx"),view=read("../app/games/misi-pulau/game-view.tsx"),css=read("../app/globals.css"),sql=read("../supabase/migrations/20261224094247_misi_pulau_free_roam_records.sql"),roomPolicy=read("../supabase/migrations/20261226043754_misi_pulau_room_broadcast_game_scope.sql");



test("result save timeout releases the UI path when the network promise never settles",async()=>{
 const started=Date.now();
 const result=await withMissionResultTimeout(new Promise(()=>{}),12);
 assert.equal(result,null);
 assert.ok(Date.now()-started<500);
});
test("result save timeout preserves successful responses and propagates RPC errors",async()=>{
 const response={data:{pointsAwarded:25},error:null};
 assert.equal(await withMissionResultTimeout(Promise.resolve(response),100),response);
 await assert.rejects(()=>withMissionResultTimeout(Promise.reject(new Error("network")),100),/network/);
});
test("solo result RPC is bounded and failed saves remain retryable without restarting the run",()=>{
 assert.match(solo,/record_misi_pulau_result[\s\S]{0,500}8000/);
 assert.match(solo,/Hasil belum tersimpan\. Tekan COBA SIMPAN LAGI; petualangan tidak perlu diulang\./);
 assert.match(solo,/const retrySave=\(\)=>\{savedRun\.current="";void saveResult\(\);\}/);
});


test("Misi Pulau uses lightweight PBR-style procedural ground detail, warm lighting, fog, and water highlights",()=>{
 assert.match(world,/new THREE\.CanvasTexture\(noiseCanvas\)/);
 assert.match(world,/meadowMat\.map=null/);
 assert.match(world,/meadowMat\.bumpMap=null/);
 assert.match(world,/const mat=\(color:string,roughness=\.86\)=>new THREE\.MeshStandardMaterial\(\{color,roughness\}\)/);
 assert.match(world,/graphics\.fog\?new THREE\.FogExp2\("#bdeaff",\.012\):null/);
 assert.match(world,/new THREE\.DirectionalLight\("#fff1d8",1\.7\)/);
 assert.match(world,/new THREE\.HemisphereLight\("#eafaff","#55734f",1\.35\)/);
 assert.match(world,/new THREE\.CircleGeometry\(1\.15\*s,20\)/);
 assert.match(world,/waterGlint\.material\.opacity=/);
 assert.match(world,/renderer\.setPixelRatio\(Math\.min\(window\.devicePixelRatio\|\|1,1\)\)/);
 assert.match(world,/antialias:false/);
 assert.match(world,/preset==="maximum"\?1\.5:graphics\.preset==="high"\?1\.25:1/);
 assert.match(world,/graphicsSettingsRef\.current=next/);
 assert.match(world,/localStorage\.setItem\("misi-pulau-graphics-v1"/);
 assert.match(world,/decor\.visible=graphics\.detail/);
 assert.match(world,/meadowMat\.map=graphics\.textures\?noiseTexture:null/);
 assert.match(world,/waterGlint\.visible=graphics\.water/);
 assert.match(world,/scene\.fog=graphics\.fog\?/);
});

test("touch camera supports one-finger orbit, two-finger pinch zoom, and safe yaw wrapping",()=>{
 const start=0;
 const rotated=stepCameraOrbit(start,120,.008);
 assert.ok(rotated>0.9&&rotated<1);
 const wrapped=stepCameraOrbit(Math.PI-.02,20,.008);
 assert.ok(wrapped< -2.9&&wrapped> -Math.PI);
 assert.equal(stepCameraOrbit(1,NaN,.008),1);
 assert.equal(stepCameraOrbit(1,20,-1),1);
 assert.match(world,/renderer\.domElement\.style\.touchAction="none"/);
 assert.match(world,/cameraPointers\.size===1|points\.length===1/);
 assert.match(world,/cameraOrbitTarget\.current=stepCameraOrbit\(cameraOrbitTarget\.current,dx,cameraSettingsRef\.current\.sensitivity\*\.008\)/);
 assert.match(world,/cameraZoomTarget\.current=clamp\(cameraZoomTarget\.current-\(distance-cameraGesture\.distance\)\*\.035,6,28\)/);
 assert.match(world,/Math\.hypot\(dx,dy\)>3\)tapTarget=null/);
});

test("Misi Pulau uses continuous Lounge-style held-key movement and animated avatar limbs",()=>{
 assert.match(world,/held\.add\(key\)/);assert.match(world,/held\.delete\(key\)/);
 assert.match(world,/local\.position\.x\s*\+=|const nx=local\.position\.x/);
 assert.match(world,/userData\.arms/);assert.match(world,/userData\.legs/);
 assert.match(world,/camera\.position\.lerp/);assert.match(world,/camera\.lookAt/);
 assert.doesNotMatch(world,/onMove|turnIndex|worldPoint/);
});

test("virtual joystick maps touch displacement through a radial dead zone and preserves analog strength",()=>{
 assert.deepEqual(normalizeJoystickInput(0,0),{x:0,y:0});
 assert.deepEqual(normalizeJoystickInput(.08,0),{x:0,y:0});
 const half=normalizeJoystickInput(.57,0);
 assert.ok(half.x>0&&half.x<.5);assert.equal(half.y,0);
 const right=normalizeJoystickInput(1,0);
 assert.deepEqual(right,{x:1,y:0});
 const diagonal=normalizeJoystickInput(1,1);
 assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.y)-1)<1e-9);
 assert.deepEqual(normalizeJoystickInput(NaN,Infinity),{x:0,y:0});
 assert.deepEqual(normalizeJoystickInput(1,1,1),{x:0,y:0});
});
test("mobile joystick supports pointer capture, continuous drag, cancellation, and release reset",()=>{
 assert.match(world,/data-misi-joystick/);assert.match(world,/data-misi-joystick-knob/);
 assert.match(world,/joystickZone\?\.addEventListener\("pointerdown",joystickDown\)/);
 assert.match(world,/joystickZone\?\.addEventListener\("pointermove",joystickMove\)/);
 assert.match(world,/joystickZone\?\.addEventListener\("pointerup",joystickEnd\)/);
 assert.match(world,/joystickZone\?\.addEventListener\("pointercancel",joystickEnd\)/);
 assert.match(world,/joystickZone\.setPointerCapture\(e\.pointerId\)/);
 assert.match(world,/releasePointerCapture\(activePointer\)/);
 assert.match(world,/resetJoystick\(\)/);
 assert.match(world,/removeEventListener\("pointermove",joystickMove\)/);
});
test("joystick movement stays camera-relative, cancels tap-to-move, and preserves keyboard alternatives",()=>{
 assert.match(world,/mx\+=joystickInput\.x;mz\+=joystickInput\.y/);
 assert.match(world,/tapTarget=null;const l=Math\.hypot\(mx,mz\),strength=Math\.min\(1,l\)/);
 assert.match(world,/cameraRelativeMovement\(\{x:mx,y:mz\},cameraViewYaw\(viewDirection\)\)/);
 assert.match(world,/keyMap:Record<string,string>=\{arrowup:"w",arrowdown:"s",arrowleft:"a",arrowright:"d"\}/);
 assert.match(world,/const moving=held\.size>0\|\|Math\.hypot\(joystickInput\.x,joystickInput\.y\)>1e-4\|\|tapTarget!==null/);
});

test("world is expanded and displays question stations, an exit, and room roster support",()=>{
 assert.match(world,/buildStations/);assert.match(world,/remoteRef\.current/);assert.match(world,/exitRing/);assert.match(world,/onCheckpoint/);assert.match(world,/onFinish/);
 assert.doesNotMatch(room,/event:"player_move"/);assert.match(room,/event:"player_finished"/);
 assert.doesNotMatch(room,/turn_action|state_sync|turnIndex|pendingActionRef/);
});

test("movement stays local and UI snapshots are coarse to protect Realtime quotas",()=>{
 assert.match(world,/t\*1000-lastLocalSync>1000/);assert.doesNotMatch(room,/channel\.send\(\{type:"broadcast",event:"player_move"/);assert.match(room,/channel\.send\(\{type:"broadcast",event:"player_finished"/);
});

test("solo gameplay progress is local-first and never waits for Supabase checkpoint RPC",()=>{
 assert.match(solo,/localStorage\.setItem\("misi-pulau-solo:"\+current\.playerId\+":latest"/);
 assert.match(solo,/restoreLocal\(JSON\.parse\(localStorage\.getItem/);
 assert.doesNotMatch(solo,/get_misi_pulau_checkpoint|save_misi_pulau_checkpoint|checkpoint\(/);
 assert.doesNotMatch(solo,/completedQuestionIds\.length%5===0/);
});

test("solo and room use the same shared free-roam HUD with twenty-question progress and timer",()=>{
 assert.match(solo,/MisiPulauGameView/);assert.match(room,/MisiPulauGameView/);
 assert.match(view,/run\.questions\.length/);assert.match(view,/run\.startedAt/);assert.match(view,/misi-pulau-minimap-large/);
 assert.match(view,/not harus masuk 7 besar|tidak harus masuk 7 besar/i);
});

test("every completed run records its speed and contributes points independently of top-list rank",()=>{
 assert.match(solo,/record_misi_pulau_result/);assert.match(room,/record_misi_pulau_result/);
 assert.match(sql,/create table if not exists public\.misi_pulau_records/);
 assert.match(sql,/unique \(player_id, run_id\)/);
 assert.match(sql,/player_point_events/);
 assert.match(roomPolicy,/event = 'player_move'/);assert.match(roomPolicy,/event = 'player_finished'/);
 assert.match(sql,/create or replace function public\.save_misi_pulau_checkpoint/);
});

test("camera keeps the configured 3.5-unit dead zone before following the avatar",()=>{
 const state={x:0,z:0,yaw:0};
 const inside=stepCameraFollow(state,{x:1.8,z:0,yaw:0},1/60);
 assert.equal(inside.x,0);assert.equal(inside.z,0);
 assert.equal(CAMERA_FOLLOW_CONFIG.deadZone,3.5);
});
test("camera waits for a wider 3.5-unit dead zone before following",()=>{
 const state={x:0,z:0,yaw:0};
 const before=stepCameraFollow(state,{x:3.4,z:0,yaw:0},1/60);
 assert.deepEqual(before,state);
 assert.equal(CAMERA_FOLLOW_CONFIG.deadZone,3.5);
});
test("camera follows excess distance smoothly and never exceeds its speed cap",()=>{
 const state={x:0,z:0,yaw:0};
 const next=stepCameraFollow(state,{x:8,z:0,yaw:0},1/60);
 const moved=Math.hypot(next.x-state.x,next.z-state.z);
 assert.ok(moved>0);assert.ok(moved<=CAMERA_FOLLOW_CONFIG.maxFollowSpeed/60+1e-9);
 assert.ok(Math.hypot(8-next.x,0)>=CAMERA_FOLLOW_CONFIG.deadZone-1e-9);
});
test("camera yaw takes the shortest route and is angular-speed limited",()=>{
 const state={x:0,z:0,yaw:Math.PI-0.02};
 const next=stepCameraFollow(state,{x:0,z:0,yaw:-Math.PI+0.02},1/60);
 const delta=Math.atan2(Math.sin(next.yaw-state.yaw),Math.cos(next.yaw-state.yaw));
 assert.ok(delta>0);assert.ok(Math.abs(delta)<=CAMERA_FOLLOW_CONFIG.maxRotationSpeed/60+1e-9);
});
test("camera follow is frame-rate bounded and ignores invalid negative delta time",()=>{
 const state={x:0,z:0,yaw:0};
 const noTime=stepCameraFollow(state,{x:10,z:0,yaw:1},-1);
 assert.deepEqual(noTime,state);
 const largeFrame=stepCameraFollow(state,{x:10,z:0,yaw:1},1);
 const cappedFrame=stepCameraFollow(state,{x:10,z:0,yaw:1},0.05);
 assert.deepEqual(largeFrame,cappedFrame);
});
test("3D camera uses the smoothed anchor and bounded yaw, not raw avatar position",()=>{
 assert.match(world,/stepCameraFollow\(cameraFollow/);
 assert.match(world,/cameraFollow\.x-forwardX\*liveHorizontal/);
 assert.match(world,/camera\.position\.lerp\(camTarget,Math\.min\(1,dt\*3\.5\*settings\.sensitivity\)\)/);
});

test("WASD movement is camera-relative and cardinal directions remain stable",()=>{
 const forward=cameraRelativeMovement({x:0,y:-1},0);
 const right=cameraRelativeMovement({x:1,y:0},0);
 assert.ok(Math.abs(forward.x)<1e-9);assert.ok(Math.abs(forward.z-1)<1e-9);
 assert.ok(Math.abs(right.x+1)<1e-9);assert.ok(Math.abs(right.z)<1e-9);
 const turnedForward=cameraRelativeMovement({x:0,y:-1},Math.PI/2);
 const turnedRight=cameraRelativeMovement({x:1,y:0},Math.PI/2);
 assert.ok(Math.abs(turnedForward.x-1)<1e-9);assert.ok(Math.abs(turnedForward.z)<1e-9);
 assert.ok(Math.abs(turnedRight.x)<1e-9);assert.ok(Math.abs(turnedRight.z-1)<1e-9);
 assert.deepEqual(cameraRelativeMovement({x:0,y:0},0),{x:0,z:0});
});
test("pause/resume preserves elapsed time by shifting the run start timestamp",()=>{
 assert.equal(resumeStartedAt(12500,50000),37500);
 assert.throws(()=>resumeStartedAt(-1,50000),/Invalid pause timing/);
 assert.match(solo,/onPauseSave/);assert.match(room,/onPauseSave/);
 assert.match(view,/PERMAINAN DIJEDA/);assert.match(view,/startMissionMusic/);assert.match(view,/playMissionSound/);
 assert.match(solo,/localStorage\.setItem\("misi-pulau-solo:"\+current\.playerId\+":latest",JSON\.stringify\(\{version:1,run:pausedRun\}\)\)/);
 assert.match(room,/sessionStorage\.setItem\("misi-pulau-room:/);
});
test("audio is generated locally and does not call Supabase or remote media",()=>{
 const audio=read("../lib/games/misi-pulau-audio.mjs");
 assert.match(audio,/AudioContext/);assert.match(audio,/setInterval/);
 assert.doesNotMatch(audio,/fetch\(|supabase|https?:\/\//i);
});

test("camera follow heading is independent from avatar yaw and movement reads the actual view",()=>{
 assert.match(world,/stepCameraFollow\(cameraFollow,\{x:local\.position\.x,z:local\.position\.z,yaw:cameraFollow\.yaw\},dt\)/);
 assert.match(world,/camera\.getWorldDirection\(viewDirection\)/);
 assert.match(world,/cameraRelativeMovement\(\{x:mx,y:mz\},cameraViewYaw\(viewDirection\)\)/);
});

test("movement uses the actual camera view yaw and never reads avatar yaw",()=>{
 const forward=cameraRelativeMovement({x:0,y:-1},cameraViewYaw({x:0.6,y:0.8,z:0.8}));
 assert.ok(Math.abs(forward.x-0.6)<1e-9);
 assert.ok(Math.abs(forward.z-0.8)<1e-9);
 const right=cameraRelativeMovement({x:1,y:0},cameraViewYaw({x:0,y:0,z:1}));
 assert.equal(right.x,-1);assert.ok(Math.abs(right.z)<1e-9);
  assert.match(world,/camera\.getWorldDirection\(viewDirection\);const relative=cameraRelativeMovement/);
  assert.match(world,/direction=\{x:relative\.x\*strength,z:relative\.z\*strength\}/);
 assert.ok(Math.abs(cameraRelativeMovement({x:-1,y:0},0).x-1)<1e-9);
 assert.ok(Math.abs(cameraRelativeMovement({x:1,y:0},0).x+1)<1e-9);
 assert.doesNotMatch(world,/cameraRelativeMovement\(\{x:mx,y:mz\},local\.rotation\.y\)/);
});
test("camera follow continues while movement is disabled by pause or question panel",()=>{
 const follow=world.indexOf("const nextCamera=stepCameraFollow");
 const remote=world.indexOf("for(const item of remotes.values())");
 const gate=world.indexOf("if(!disabledRef.current)");
 assert.ok(follow>gate);
 assert.ok(follow<remote);
 assert.match(world,/camera\.lookAt\(look\.set\(cameraFollow\.x/);
});
test("checkpoint trigger re-arms after a correct answer and can open the next station",()=>{
 let run=createMissionRun("checkpoint-trigger","solo",1700000000000);
 const first=run.questions[0];
 assert.deepEqual(getMissionCheckpointTrigger(run,{x:first.x,z:first.z},null),{questionId:first.id,resetTriggered:false});
 run=activateMissionQuestion(run,first.id).run;
 assert.deepEqual(getMissionCheckpointTrigger(run,{x:first.x,z:first.z},first.id),{questionId:null,resetTriggered:false});
 run=answerMissionQuestion(run,first.answer).run;
 assert.deepEqual(getMissionCheckpointTrigger(run,{x:first.x,z:first.z},first.id),{questionId:null,resetTriggered:true});
 const second=run.questions[1];
 assert.deepEqual(getMissionCheckpointTrigger(run,{x:second.x,z:second.z},null),{questionId:second.id,resetTriggered:false});
});
test("checkpoint trigger does not retrigger on wrong answer or completed station",()=>{
 let run=createMissionRun("checkpoint-retry","solo",1700000000000);
 const first=run.questions[0];
 run=activateMissionQuestion(run,first.id).run;
 const wrong=answerMissionQuestion(run,(first.answer+1)%101).run;
 assert.deepEqual(getMissionCheckpointTrigger(wrong,{x:first.x,z:first.z},first.id),{questionId:null,resetTriggered:false});
 run=answerMissionQuestion(wrong,first.answer).run;
 assert.equal(getMissionCheckpointTrigger(run,{x:first.x,z:first.z},first.id).resetTriggered,true);
 assert.equal(getMissionCheckpointTrigger(run,{x:first.x,z:first.z},null).questionId,null);
});


test("manual camera buttons rotate in 15-degree steps, reset, and ease without changing avatar movement",()=>{
 assert.match(world,/cameraOrbitTarget\.current-=Math\.PI\/12/);
 assert.match(world,/cameraOrbitTarget\.current\+=Math\.PI\/12/);
 assert.match(world,/cameraOrbitTarget\.current=0/);
 assert.match(world,/cameraOrbit\+=clamp\(orbitDelta,-3\.2\*cameraSettingsRef\.current\.sensitivity\*dt,3\.2\*cameraSettingsRef\.current\.sensitivity\*dt\)/);
 assert.match(world,/const viewYaw=cameraFollow\.yaw\+cameraOrbit/);
 assert.match(world,/Putar kamera ke kiri/);assert.match(world,/Putar kamera ke kanan/);
});


test("provisional HUD score uses the exact final scoring formula without persistence",()=>{
 assert.equal(calculateMissionScore(0,0),400);
 assert.equal(calculateMissionScore(10000,2),388);
 assert.equal(calculateMissionScore(2000000,100),0);
 assert.match(view,/calculateMissionScore\(elapsed,run\.wrongAnswers\)/);
 assert.match(view,/POIN SEMENTARA/);assert.match(view,/Jika selesai sekarang/);
 assert.doesNotMatch(view,/supabase|\.rpc\(/i);
});

test("exit guide appears only after every question and points camera toward the actual exit",()=>{
 assert.equal(getMissionExitBearing({x:0,z:0},0),0);
 const bearing=getMissionExitBearing({x:5,z:0},0);
 assert.ok(bearing<0);assert.ok(Math.abs(bearing-Math.atan2(-5,27))<1e-9);
 assert.equal(getMissionExitBearing({x:0,z:27},0),0);
 assert.throws(()=>getMissionExitBearing({x:NaN,z:0},0),/posisi arah gerbang/);
 assert.match(view,/allQuestionsComplete&&run\.status==="playing"/);
 assert.match(view,/TUNJUKKAN ARAH GERBANG/);
 assert.match(world,/getMissionExitBearing\(local\.position,cameraFollow\.yaw\)/);
 assert.match(world,/guideExitRef\.current!==lastGuideExitRequest/);
});


test("camera settings popup exposes live distance, angle, sensitivity and FOV controls",()=>{
 assert.ok(world.includes("DEFAULT_CAMERA_SETTINGS:CameraSettings={distance:17,angle:32,sensitivity:1.8,fov:52}"));
 assert.ok(world.includes("cameraZoomTarget=useRef(DEFAULT_CAMERA_SETTINGS.distance)"));
 assert.ok(world.includes("const cameraSettingsRef=useRef<CameraSettings>(DEFAULT_CAMERA_SETTINGS)"));
 assert.ok(world.includes("const updateCameraSetting=(key:keyof CameraSettings,value:number)=>"));
 assert.ok(world.includes("cameraZoomTarget.current=value"));
 assert.ok(world.includes('min="6" max="28"'));
 assert.ok(world.includes('min="15" max="65"'));
 assert.ok(world.includes('min="0.5" max="3.5"'));
 assert.ok(world.includes('min="40" max="75"'));
 assert.ok(world.includes('aria-label="Buka pengaturan kamera"'));
 assert.ok(world.includes('role="dialog" aria-label="Pengaturan kamera"'));
 assert.ok(world.includes("cameraSettingsRef.current=next"));
 assert.ok(world.includes("cameraSettingsRef.current=DEFAULT_CAMERA_SETTINGS"));
 assert.ok(world.includes("camera.fov!==settings.fov"));
 assert.ok(world.includes("Math.cos(angle)*cameraDistance"));
 assert.ok(world.includes("Math.sin(angle)*cameraDistance"));
 assert.ok(world.includes("3.2*cameraSettingsRef.current.sensitivity*dt"));
 assert.ok(world.includes("Reset default"));
});

test("camera settings popup stays compact and touch-operable on mobile",()=>{
 assert.ok(css.includes(".misi-pulau-camera-settings{"));
 assert.ok(css.includes("max-height:min(76dvh,560px)"));
 assert.ok(css.includes("overflow:auto;overscroll-behavior:contain"));
 assert.ok(css.includes("width:min(292px,calc(100vw - 76px))"));
 assert.ok(css.includes("min-height:30px"));
});

test("mobile question card has a separate lane above touch controls and remains scrollable",()=>{
 assert.ok(css.includes(".misi-pulau-hud-challenge{left:10px;right:10px;bottom:calc(108px + env(safe-area-inset-bottom,0px))"));
 assert.ok(css.includes(".misi-pulau-joystick{left:10px;bottom:calc(12px + env(safe-area-inset-bottom,0px));width:112px;height:112px}"));
 assert.ok(css.includes("max-height:min(36dvh,280px)"));
 assert.ok(css.includes("overflow-y:auto;overscroll-behavior:contain"));
 assert.ok(css.includes("width:min(184px,calc(100vw - 20px))"));
 assert.ok(css.includes("height:100dvh"));
 assert.ok(css.includes("env(safe-area-inset-bottom,0px)"));
});

test("tap-to-move advances toward a destination without overshooting and safely handles invalid timing",()=>{
 const first=stepTapMovement({x:0,z:0},{x:10,z:0},1/60);
 assert.ok(first.x>0&&first.x<10);assert.equal(first.z,0);assert.equal(first.reached,false);
 const arrived=stepTapMovement({x:9.8,z:0},{x:10,z:0},1/60);
 assert.equal(arrived.reached,true);
 const capped=stepTapMovement({x:0,z:0},{x:10,z:0},1);
 assert.ok(capped.x<=7.2*.05+1e-9);
 assert.equal(stepTapMovement({x:1,z:2},{x:4,z:6},-1).reached,true);
});
test("Misi Pulau world accepts tap destinations on the walkable ground and keeps held controls authoritative",()=>{
 assert.match(world,/renderer\.domElement\.addEventListener\("pointerdown",onWorldTap\)/);
 assert.match(world,/tapRaycaster\.ray\.intersectPlane\(tapGround/);
 assert.match(world,/tapTarget=\{x:point\.x\*scale,z:point\.z\*scale\}/);
 assert.match(world,/if\(moving\)\{tapTarget=null;/);
 assert.match(world,/stepTapMovement\(\{x:local\.position\.x,z:local\.position\.z\},tapTarget,dt\)/);
 assert.match(world,/removeEventListener\("pointerdown",onWorldTap\)/);
});


test("activity title, progress, package notice and answer feedback stack without HUD overlap",()=>{
 assert.match(view,/misi-pulau-hud-notices/);
 assert.match(view,/misi-pulau-activity-banner/);
 assert.match(view,/misi-pulau-feedback-toast/);
 assert.match(view,/misi-pulau-question-info/);
 assert.match(css,/\.misi-pulau-hud-notices\{position:absolute;top:76px;left:50%;[^}]*display:flex;flex-direction:column/);
 assert.match(css,/\.misi-pulau-question-notice\{position:static/);
 assert.match(css,/\.misi-pulau-hud-notices\{top:66px/);
});

test("full solo mission completes all twenty questions, all three activities, and the exit result",()=>{
 let run=createMissionRun("full-solo-journey","solo",1700000000000);
 for(const question of run.questions){
  const opened=activateMissionQuestion(run,question.id);assert.equal(opened.ok,true);run=opened.run;
  const answered=answerMissionQuestion(run,question.answer);assert.equal(answered.ok,true);assert.equal(answered.correct,true);run=answered.run;
  if(run.completedQuestionIds.length%5===0&&run.completedQuestionIds.length<20){
   const activity=getActiveMissionActivity(run);assert.ok(activity);
   for(const item of activity.items){
    const advanced=advanceMissionActivity(run,item.id);assert.equal(advanced.ok,true);run=advanced.run;
   }
   assert.equal(getActiveMissionActivity(run),null);
  }
 }
 assert.equal(run.completedQuestionIds.length,20);
 assert.equal(run.completedActivityStages.length,3);
 const premature=finishMissionRun(run,999);assert.equal(premature.ok,false);assert.equal(premature.reason,"invalid_elapsed_time");
 const finished=finishMissionRun(run,5000);assert.equal(finished.ok,true);assert.equal(finished.run.status,"won");assert.equal(finished.run.elapsedMs,5000);assert.equal(finished.run.points,399);
});
test("exit completion is gated by enabled gameplay so pause/question overlays cannot finish a run",()=>{
 assert.match(world,/if\(!disabledRef\.current&&current\.completedQuestionIds\.length===current\.questions\.length&&current\.completedActivityStages\.length===3&&!getActiveMissionActivity\(current\)&&!finished&&Math\.hypot\(local\.position\.x,local\.position\.z-27\)<2\.4\)\{finished=true;finishCallback\.current\(\);\}/);
 assert.match(world,/if\(disabledRef\.current&&\(joystickPointerId!==null\|\|held\.size>0\)\)clearHeld\(\)/);
 assert.match(world,/if\(disabledRef\.current\|\|!joystickZone\|\|joystickPointerId!==null\)return/);
 assert.match(world,/if\(disabledRef\.current\|\|e\.pointerType==="mouse"&&e\.button!==0\|\|e\.pointerType==="touch"&&cameraPointers\.size>1\)return;const rect=renderer\.domElement\.getBoundingClientRect\(\)/);
 assert.match(view,/disabled=\{disabled\|\|Boolean\(active\)\|\|paused\}/);
});
test("mobile joystick remains translucent, visible, and large enough for touch",()=>{
 assert.match(css,/\.misi-pulau-joystick\{[^}]*background:radial-gradient/);
 assert.match(css,/\.misi-pulau-joystick-knob\{[^}]*width:54px/);
 assert.match(css,/\.misi-pulau-joystick\{left:10px;bottom:calc\(12px \+ env\(safe-area-inset-bottom,0px\)\);width:112px;height:112px\}/);
 assert.doesNotMatch(css,/misi-pulau-touch-pad/);
 assert.match(world,/Joystick gerak penjelajah/);
});


test("world portal requires all three activity stages in addition to all questions",()=>{
 assert.match(world,/current\.completedActivityStages\.length===3/);
 assert.match(world,/!getActiveMissionActivity\(current\)/);
 assert.match(world,/finished=true;finishCallback\.current\(\)/);
});


test("two-finger touch gesture pinches camera distance and rotates camera orbit",()=>{
 assert.match(world,/cameraPointers=new Map<number,\{x:number;y:number\}>\(\)/);
 assert.match(world,/cameraZoomTarget\.current=clamp\(cameraZoomTarget\.current-\(distance-cameraGesture\.distance\)\*\.035,6,28\)/);
 assert.match(world,/cameraOrbitTarget\.current=stepCameraOrbit\(cameraOrbitTarget\.current,centerX-cameraGesture\.centerX,cameraSettingsRef\.current\.sensitivity\*\.008\)/);
 assert.match(world,/cameraPointers\.size>=2/);
 assert.match(world,/tapTarget=null;held\.clear\(\);\}updateCameraGesture\(\)/);
 assert.match(world,/pointercancel",cameraPointerEnd/);
 assert.match(world,/removeEventListener\("pointermove",cameraPointerMove\)/);
});


test("camera gesture and joystick remain isolated across pointer ownership, pause, and teardown",()=>{
 const cameraDown=world.slice(world.indexOf("const cameraPointerDown="),world.indexOf("const cameraPointerMove="));
 const cameraMove=world.slice(world.indexOf("const cameraPointerMove="),world.indexOf("const cameraPointerEnd="));
 const cameraEnd=world.slice(world.indexOf("const cameraPointerEnd="),world.indexOf("const onWorldTap="));
 const joystickDown=world.slice(world.indexOf("const joystickDown="),world.indexOf("const joystickMove="));
 const joystickEnd=world.slice(world.indexOf("const joystickEnd="),world.indexOf("window.addEventListener(\"keydown\",keyDown)"));
 assert.match(cameraDown,/e\.pointerType!=="touch"/);
 assert.match(cameraDown,/cameraPointers\.size>=2/);
 assert.match(cameraDown,/tapTarget=null;held\.clear\(\)/);
 assert.match(cameraMove,/points\.length<2/);
 assert.match(cameraMove,/points\.length===1/);
 assert.match(cameraMove,/cameraZoomTarget\.current=clamp/);
 assert.match(cameraMove,/cameraOrbitTarget\.current=stepCameraOrbit/);
 assert.match(cameraEnd,/cameraPointers\.delete\(e\.pointerId\)/);
 assert.match(cameraEnd,/updateCameraGesture\(\)/);
 assert.match(joystickDown,/disabledRef\.current\|\|!joystickZone\|\|joystickPointerId!==null/);
 assert.match(joystickEnd,/joystickPointerId=null/);
 assert.match(world,/if\(disabledRef\.current&&\(joystickPointerId!==null\|\|held\.size>0\)\)clearHeld\(\)/);
 assert.match(world,/removeEventListener\("pointercancel",cameraPointerEnd\)/);
 assert.match(world,/removeEventListener\("pointercancel",joystickEnd\)/);
 assert.match(world,/cameraPointers\.clear\(\)/);
});
