"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import * as THREE from "three";
import { buildAvatarModel, DEFAULT_AVATAR_CONFIG } from "./avatar-model";
import type { AvatarConfig } from "./avatar-model";
export type { AvatarConfig } from "./avatar-model";

type LoungePlayer = { display_name: string; avatar_key: string; avatar_config?: AvatarConfig };

export default function ThreeWorldScene({ players = [], localAvatarKey = "explorer-01", localAvatarConfig, onEnter }: { players?: LoungePlayer[]; localAvatarKey?: string; localAvatarConfig?: AvatarConfig; onEnter?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState(true);
  const playersRef = useRef(players);
  const playerSignatureRef = useRef("");
  const joystick = useRef({ x: 0, z: 0 });
  const joystickPointer = useRef<number | null>(null);
  playersRef.current = players;

  function updateJoystick(event: ReactPointerEvent<HTMLDivElement>) {
    if (joystickPointer.current !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const radius = Math.max(1, Math.min(rect.width, rect.height) * 0.34);
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(dx, dy);
    const scale = length > radius ? radius / length : 1;
    const x = dx * scale;
    const y = dy * scale;
    joystick.current = { x: x / radius, z: y / radius };
    event.currentTarget.style.setProperty("--stick-x", x + "px");
    event.currentTarget.style.setProperty("--stick-y", y + "px");
  }

  function resetJoystick(event: ReactPointerEvent<HTMLDivElement>) {
    if (joystickPointer.current !== event.pointerId) return;
    joystickPointer.current = null;
    joystick.current = { x: 0, z: 0 };
    event.currentTarget.style.setProperty("--stick-x", "0px");
    event.currentTarget.style.setProperty("--stick-y", "0px");
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  useEffect(() => {
    const mount = host.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "low-power" });
    } catch {
      setSupported(false);
      return;
    }
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.1 : 1.25));
    const initialWidth = Math.max(1, mount.clientWidth || window.innerWidth);
    const initialHeight = Math.max(1, mount.clientHeight || window.innerHeight);
    renderer.setSize(initialWidth, initialHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#8ccfe8");
    scene.fog = new THREE.Fog("#b7e5e9", 25, 62);
    const camera = new THREE.PerspectiveCamera(48, initialWidth / initialHeight, 0.1, 120);
    camera.position.set(0, 15, 34);
    camera.lookAt(0, 2.35, 0);

    scene.add(new THREE.HemisphereLight("#f2fbff", "#668b69", 2.1));
    const sun = new THREE.DirectionalLight("#fff0ce", 2.2);
    sun.position.set(-8, 15, 10);
    scene.add(sun);

    const mat = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
    const grass = mat("#69b96b");
    const grassLight = mat("#8bd58a");
    const sand = mat("#e8c995");
    const wood = mat("#a66f4c");
    const leafA = mat("#369e65");
    const leafB = mat("#79c978");
    const white = mat("#fffdf7");
    const blue = mat("#28b8b0", 0.35);
    const purple = mat("#f6c85f", 0.35);
    const orange = mat("#f28d68");
    const dark = mat("#24465b");
    const ivory = mat("#f4f0e5");
    const glass = new THREE.MeshStandardMaterial({ color: "#b9edf0", roughness: 0.22, metalness: 0.08, transparent: true, opacity: 0.5 });
    const gold = new THREE.MeshStandardMaterial({ color: "#e8b84f", roughness: 0.35, metalness: 0.4 });

    const ground = new THREE.Mesh(new THREE.CircleGeometry(42, 64), mat("#8bd9c0"));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.72;
    scene.add(ground);

    const islandBase = new THREE.Mesh(new THREE.CylinderGeometry(16.2, 17, 1.4, 64), sand);
    islandBase.position.y = -0.05;
    scene.add(islandBase);
    const islandTop = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.65, 64), grass);
    islandTop.position.y = 0.78;
    scene.add(islandTop);
    const islandInner = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 13.2, 0.12, 64), grassLight);
    islandInner.position.y = 1.17;
    scene.add(islandInner);

    // Clubhouse floor trim and rear facade match the Lounge discovery scene.
    // All live labels, room data, and ranks remain in React rather than textures.
    const plazaTrim = new THREE.Mesh(new THREE.TorusGeometry(7.8, 0.1, 8, 80), blue);
    plazaTrim.rotation.x = Math.PI / 2;
    plazaTrim.position.y = 1.24;
    scene.add(plazaTrim);

    const facade = new THREE.Mesh(new THREE.BoxGeometry(14.2, 4.25, 0.52), ivory);
    facade.position.set(0, 3.25, -8.2);
    scene.add(facade);
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.28, 0.82), wood);
    roofTrim.position.set(0, 5.45, -8.17);
    scene.add(roofTrim);
    const roofAccent = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.12, 0.86), blue);
    roofAccent.position.set(0, 5.63, -8.17);
    scene.add(roofAccent);
    for (const x of [-5, -2.5, 0, 2.5, 5]) {
      const windowPane = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.65, 0.08), glass);
      windowPane.position.set(x, 3.85, -7.91);
      scene.add(windowPane);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.18), wood);
      sill.position.set(x, 4.72, -7.85);
      scene.add(sill);
      for (const edge of [-1, 1]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.78, 0.16), wood);
        frame.position.set(x + edge * 1.08, 3.85, -7.83);
        scene.add(frame);
      }
    }

    // Physical trophy wall and room board; React owns their changing information.
    const trophyFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.7, 0.32), wood);
    trophyFrame.position.set(-5.2, 3.15, -7.95);
    scene.add(trophyFrame);
    const trophyPanel = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.38, 0.1), dark);
    trophyPanel.position.set(-5.2, 3.15, -7.75);
    scene.add(trophyPanel);
    for (let i = 0; i < 3; i++) {
      const x = -4.9 + i * 0.8;
      const height = [0.55, 0.82, 0.66][i];
      const podium = new THREE.Mesh(new THREE.BoxGeometry(0.7, height, 0.48), sand);
      podium.position.set(x - 1.1, 1.3 + height / 2, -6.9);
      scene.add(podium);
      const cupStem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.34, 12), gold);
      cupStem.position.set(x - 1.1, 2.02 + height, -6.9);
      scene.add(cupStem);
      const cupRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.055, 8, 16), gold);
      cupRing.position.set(x - 1.1, 2.25 + height, -6.9);
      scene.add(cupRing);
    }

    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(3.7, 2.7, 0.32), wood);
    boardFrame.position.set(5.2, 3.15, -7.95);
    scene.add(boardFrame);
    const boardScreen = new THREE.Mesh(new THREE.BoxGeometry(3.35, 2.38, 0.1), dark);
    boardScreen.position.set(5.2, 3.15, -7.75);
    scene.add(boardScreen);
    for (let i = 0; i < 3; i++) {
      const boardLine = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.11, 0.08), i === 1 ? purple : blue);
      boardLine.position.set(5.2, 3.8 - i * 0.56, -7.62);
      scene.add(boardLine);
    }

    // A chat kiosk and welcome arch frame the front without blocking avatar movement.
    const kioskTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 1.15), sand);
    kioskTop.position.set(5.8, 1.65, 3.1);
    scene.add(kioskTop);
    const kioskPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.9, 0.22), wood);
    kioskPost.position.set(5.8, 1.1, 3.1);
    scene.add(kioskPost);
    const kioskLamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), blue);
    kioskLamp.position.set(5.8, 2.0, 3.1);
    scene.add(kioskLamp);
    const path = new THREE.Mesh(new THREE.TorusGeometry(7.8, 0.48, 8, 96), sand);
    path.rotation.x = Math.PI / 2;
    path.position.y = 1.22;
    scene.add(path);

    function tree(x: number, z: number, scale = 1) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.26 * scale, 1.2 * scale, 7), wood);
      trunk.position.set(x, 1.65 * scale, z);
      scene.add(trunk);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(1.0 * scale, 2.2 * scale, 7), leafA);
      crown.position.set(x, 2.85 * scale, z);
      scene.add(crown);
      const crown2 = new THREE.Mesh(new THREE.SphereGeometry(0.72 * scale, 8, 7), leafB);
      crown2.position.set(x + 0.2 * scale, 3.3 * scale, z - 0.12 * scale);
      scene.add(crown2);
    }
    tree(-6.5, -2.5, 1.05); tree(6.4, -2.2, 0.9); tree(-5.6, 4.8, 0.75); tree(5.2, 5.1, 0.8);

    function portal(x: number, z: number, color: THREE.Material, ringColor: THREE.ColorRepresentation) {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 0.28, 24), dark);
      base.position.set(x, 1.36, z);
      scene.add(base);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.16, 12, 36), color);
      ring.position.set(x, 2.8, z);
      scene.add(ring);
      const inner = new THREE.Mesh(new THREE.CircleGeometry(0.88, 32), new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
      inner.position.set(x, 2.8, z);
      scene.add(inner);
      return ring;
    }
    const portalA = portal(-6.5, -6.2, purple, "#ffe18b");
    const portalB = portal(6.5, -6.2, blue, "#8ce7df");
    const portalEntry = { x: 6.5, z: -6.2 };


    const bench = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 0.72), orange);
    seat.position.y = 1.4; bench.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.85, 0.2), orange);
    back.position.set(0, 1.88, -0.26); bench.add(back);
    for (const x of [-0.85, 0.85]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.16), wood);
      leg.position.set(x, 1.0, 0.12); bench.add(leg);
    }
    bench.position.set(0, 0, 4.4);
    scene.add(bench);
    const sideSofa = (x: number, z: number, material: THREE.Material) => {
      const group = new THREE.Group();
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.4, 0.82), material);
      cushion.position.y = 1.38;
      group.add(cushion);
      const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.78, 0.2), material);
      backrest.position.set(0, 1.82, -0.3);
      group.add(backrest);
      group.position.set(x, 0, z);
      scene.add(group);
    };
    sideSofa(-5.25, 2.9, blue);
    sideSofa(-5.25, 4.9, orange);

    // Avatar 3D memakai avatar_key yang sama dengan profil; bentuk dan aksesori ikut berubah.
    const avatarLayer = new THREE.Group();
    scene.add(avatarLayer);
    const avatarColors: Record<string, { shirt: string; hair: string; accent: string; style: string }> = {
      "explorer-01": { shirt: "#ff875f", hair: "#49352e", accent: "#ffd45c", style: "cap" },
      "comet-02": { shirt: "#4f9cff", hair: "#49352e", accent: "#b7e7ff", style: "comet" },
      "leaf-03": { shirt: "#39bd83", hair: "#315b48", accent: "#a8f06b", style: "leaf" },
      "star-04": { shirt: "#a27aff", hair: "#40365f", accent: "#ffe16b", style: "star" },
    };
    const makeExplorer = (key: string, index: number, config?: AvatarConfig) => {
      const presets: Record<string, Partial<AvatarConfig>> = {
        "explorer-01": { shirtColor:"#ff875f", hairColor:"#49352e", accessory:"cap", accessoryColor:"#ffd45c" },
        "comet-02": { shirtColor:"#4f9cff", hairColor:"#49352e", accessory:"comet", accessoryColor:"#b7e7ff" },
        "leaf-03": { shirtColor:"#39bd83", hairColor:"#315b48", accessory:"leaf", accessoryColor:"#a8f06b" },
        "star-04": { shirtColor:"#a27aff", hairColor:"#40365f", accessory:"star", accessoryColor:"#ffe16b" },
      };
      return buildAvatarModel({ ...DEFAULT_AVATAR_CONFIG, ...presets[key], ...config }, index);
    };
    function syncLoungeAvatars() {
      const current = playersRef.current;
      const signature = current.map((p) => p.display_name + ":" + p.avatar_key + ":" + JSON.stringify(p.avatar_config ?? null)).join("|");
      if (signature === playerSignatureRef.current) return;
      playerSignatureRef.current = signature;
      while (avatarLayer.children.length) {
        const old = avatarLayer.children[0] as THREE.Group;
        avatarLayer.remove(old);
        old.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => material.dispose());
          }
        });
      }
      current.slice(0, 14).forEach((participant, index) => {
        const avatar = makeExplorer(participant.avatar_key, index, participant.avatar_config);
        const angle = (index / Math.max(1, Math.min(current.length, 14))) * Math.PI * 2;
        avatar.position.set(Math.cos(angle) * 3.2, 1.22, Math.sin(angle) * 2.7);
        avatarLayer.add(avatar);
      });
    }

    // Karakter lokal memakai model 3D yang sama dengan pemain lain.
    const localAvatar = makeExplorer(localAvatarKey, 0, localAvatarConfig);
    localAvatar.position.set(0, 1.22, 7);
    scene.add(localAvatar);
    const heldKeys = new Set<string>();
    const onKeyDown = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
      heldKeys.add(event.key.toLowerCase());
      if (event.key.toLowerCase() === "e" && Math.hypot(localAvatar.position.x - portalEntry.x, localAvatar.position.z - portalEntry.z) < 2.6) onEnter?.();
    };
    const onKeyUp = (event: KeyboardEvent) => heldKeys.delete(event.key.toLowerCase());
    const onPointerDown = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const pointer = new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      const raycaster = new THREE.Raycaster(); raycaster.setFromCamera(pointer, camera);
      if (raycaster.intersectObjects([portalB], false).length && Math.hypot(localAvatar.position.x - portalEntry.x, localAvatar.position.z - portalEntry.z) < 4.2) onEnter?.();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    const clouds: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const cloud = new THREE.Group();
      for (let j = 0; j < 3; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.72 + (j === 1 ? 0.2 : 0), 10, 8), white);
        puff.position.set((j - 1) * 0.75, j === 1 ? 0.25 : 0, 0);
        cloud.add(puff);
      }
      cloud.position.set(-12 + i * 6, 8 + (i % 2) * 2, -9 - (i % 3) * 2);
      scene.add(cloud); clouds.push(cloud as unknown as THREE.Mesh);
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let raf = 0;
    let visible = !document.hidden;
    const clock = new THREE.Clock();
    const resize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    const animate = () => {
      raf = 0;
      if (!visible) return;
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      syncLoungeAvatars();
      const speed = 0.11;
      let moveX = 0;
      let moveZ = 0;
      if (heldKeys.has("a") || heldKeys.has("arrowleft")) moveX -= 1;
      if (heldKeys.has("d") || heldKeys.has("arrowright")) moveX += 1;
      if (heldKeys.has("w") || heldKeys.has("arrowup")) moveZ -= 1;
      if (heldKeys.has("s") || heldKeys.has("arrowdown")) moveZ += 1;
      moveX += joystick.current.x;
      moveZ += joystick.current.z;
      const moving = moveX !== 0 || moveZ !== 0;
      if (moving) {
        const length = Math.hypot(moveX, moveZ);
        moveX /= length;
        moveZ /= length;
        localAvatar.position.x += moveX * speed;
        localAvatar.position.z += moveZ * speed;
        // Model menghadap sumbu +Z; putar ke vektor gerak agar tidak tampak berjalan mundur.
        const targetRotation = Math.atan2(moveX, moveZ);
        const turnDelta = Math.atan2(
          Math.sin(targetRotation - localAvatar.rotation.y),
          Math.cos(targetRotation - localAvatar.rotation.y),
        );
        localAvatar.rotation.y += turnDelta * 0.24;
      }
      localAvatar.position.x = THREE.MathUtils.clamp(localAvatar.position.x, -14.5, 14.5);
      localAvatar.position.z = THREE.MathUtils.clamp(localAvatar.position.z, -14.5, 14.5);
      if (!reducedMotion) {
        avatarLayer.children.forEach((avatar) => {
          const phase = t * 2.8 + Number(avatar.userData.bobOffset || 0);
          avatar.position.y = 1.22 + Math.sin(phase) * 0.055;
          const arms = avatar.userData.arms as THREE.Group[] | undefined;
          arms?.forEach((arm, index) => { arm.rotation.x = Math.sin(phase + index * Math.PI) * 0.16; });
        });
        const localArms = localAvatar.userData.arms as THREE.Group[] | undefined;
        const localLegs = localAvatar.userData.legs as THREE.Group[] | undefined;
        localArms?.forEach((arm, index) => {
          arm.rotation.x = moving ? Math.sin(t * 11 + index * Math.PI) * 0.55 : Math.sin(t * 1.8 + index) * 0.05;
        });
        localLegs?.forEach((leg, index) => {
          leg.rotation.x = moving ? Math.sin(t * 11 + index * Math.PI + Math.PI) * 0.48 : 0;
        });
        localAvatar.position.y = 1.22 + (moving ? Math.abs(Math.sin(t * 11)) * 0.07 : Math.sin(t * 2) * 0.025);
        portalA.rotation.z = Math.sin(t * 0.9) * 0.08;
        portalB.rotation.z = -Math.sin(t * 0.8) * 0.08;
        portalA.rotation.y = t * 0.18;
        portalB.rotation.y = -t * 0.16;
        clouds.forEach((cloud, i) => { cloud.position.x = -12 + ((t * 0.32 + i * 6) % 30); });
        camera.position.x = Math.sin(t * 0.12) * 0.35;
        camera.lookAt(0, 2.2, 0);
      }
      renderer.render(scene, camera);
      frame++;
    };
    const onVisibilityChange = () => {
      visible = !document.hidden;
      if (visible && !raf) raf = requestAnimationFrame(animate);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (visible) raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      observer.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="three-scene-host three-world-scene" ref={host} role="application" aria-label="Sunny Garden Clubhouse 3D. Gunakan joystick sentuh atau tombol WASD dan panah untuk menggerakkan avatar.">
    {!supported && <div className="three-fallback">Perangkat ini belum mendukung tampilan 3D. Gunakan menu permainan di bawah.</div>}
    <div className="three-scene-caption"><span>SUNNY GARDEN CLUBHOUSE</span><b>JOYSTICK / WASD · DEKATI PORTAL TURQUOISE + E</b></div>
    <div className="lounge-virtual-joystick" role="group" aria-label="Joystick untuk menggerakkan avatar"
      onPointerDown={(event) => { event.preventDefault(); joystickPointer.current = event.pointerId; event.currentTarget.setPointerCapture(event.pointerId); updateJoystick(event); }}
      onPointerMove={updateJoystick} onPointerUp={resetJoystick} onPointerCancel={resetJoystick} onLostPointerCapture={(event) => { joystickPointer.current = null; joystick.current = { x: 0, z: 0 }; event.currentTarget.style.setProperty("--stick-x", "0px"); event.currentTarget.style.setProperty("--stick-y", "0px"); }}>
      <span className="lounge-joystick-stick" />
    </div>
  </div>;
}
