"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Decorative, self-contained clubhouse environment for the Lounge browser.
 * UI and all text remain in React; this scene only supplies spatial geometry.
 */
export default function LoungeClubhouseScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = host.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "low-power" });
    } catch {
      mount.dataset.webgl = "unavailable";
      return;
    }

    const mobile = window.matchMedia("(max-width: 767px)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.1 : 1.25));
    renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#8ccfe8");
    scene.fog = new THREE.Fog("#b7e5e9", 28, 72);
    const camera = new THREE.PerspectiveCamera(mobile ? 50 : 42, 1, 0.1, 100);
    camera.position.set(0, 12.2, 29.5);
    camera.lookAt(0, 2.35, 0);

    scene.add(new THREE.HemisphereLight("#f2fbff", "#668b69", 2.15));
    const sun = new THREE.DirectionalLight("#fff0ce", 2.25);
    sun.position.set(-9, 17, 11);
    scene.add(sun);

    const transientMaterials: THREE.Material[] = [];
    const materials = {
      sky: new THREE.MeshStandardMaterial({ color: "#8ccfe8", roughness: 1 }),
      grass: new THREE.MeshStandardMaterial({ color: "#69b96b", roughness: 1 }),
      grassLight: new THREE.MeshStandardMaterial({ color: "#8bd58a", roughness: 1 }),
      ivory: new THREE.MeshStandardMaterial({ color: "#f4f0e5", roughness: 0.88 }),
      sand: new THREE.MeshStandardMaterial({ color: "#e8c995", roughness: 0.95 }),
      navy: new THREE.MeshStandardMaterial({ color: "#24465b", roughness: 0.82 }),
      wood: new THREE.MeshStandardMaterial({ color: "#a66f4c", roughness: 0.9 }),
      woodLight: new THREE.MeshStandardMaterial({ color: "#d69a62", roughness: 0.86 }),
      turquoise: new THREE.MeshStandardMaterial({ color: "#28b8b0", roughness: 0.55, metalness: 0.05 }),
      yellow: new THREE.MeshStandardMaterial({ color: "#f6c85f", roughness: 0.62, metalness: 0.08 }),
      coral: new THREE.MeshStandardMaterial({ color: "#f28d68", roughness: 0.72 }),
      leaf: new THREE.MeshStandardMaterial({ color: "#369e65", roughness: 1 }),
      leafLight: new THREE.MeshStandardMaterial({ color: "#79c978", roughness: 1 }),
      glass: new THREE.MeshStandardMaterial({ color: "#b9edf0", roughness: 0.22, metalness: 0.08, transparent: true, opacity: 0.48 }),
      gold: new THREE.MeshStandardMaterial({ color: "#e8b84f", roughness: 0.35, metalness: 0.45 }),
    };

    const add = <T extends THREE.Object3D>(object: T, parent: THREE.Object3D = scene) => {
      parent.add(object);
      return object;
    };
    const box = (w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.set(x, y, z);
      return add(mesh, parent);
    };
    const cylinder = (radiusTop: number, radiusBottom: number, height: number, material: THREE.Material, x: number, y: number, z: number, segments = 20, parent: THREE.Object3D = scene) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
      mesh.position.set(x, y, z);
      return add(mesh, parent);
    };
    const sphere = (radius: number, material: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), material);
      mesh.position.set(x, y, z);
      return add(mesh, parent);
    };

    // Floating garden platform, layered lawn and a broad central plaza.
    cylinder(17.2, 17.8, 1.15, materials.sand, 0, -0.15, 0, 64);
    cylinder(17.1, 17.1, 0.42, materials.grass, 0, 0.55, 0, 64);
    cylinder(12.8, 12.8, 0.12, materials.grassLight, 0, 0.83, 0, 64);
    cylinder(9.2, 9.2, 0.08, materials.ivory, 0, 0.93, 0, 64);
    const plazaRing = new THREE.Mesh(new THREE.TorusGeometry(8.1, 0.12, 8, 80), materials.turquoise);
    plazaRing.rotation.x = Math.PI / 2;
    plazaRing.position.y = 1;
    add(plazaRing);

    // Rear clubhouse facade with broad windows and roof trim.
    box(27, 5.4, 0.65, materials.ivory, 0, 3.5, -10.2);
    box(27.5, 0.32, 0.95, materials.wood, 0, 6.25, -10.15);
    box(27.2, 0.18, 0.9, materials.turquoise, 0, 6.48, -10.15);
    for (const x of [-10, -5, 0, 5, 10]) {
      box(2.65, 2.25, 0.12, materials.glass, x, 3.9, -8.72);
      box(2.82, 0.12, 0.22, materials.woodLight, x, 5.08, -8.62);
      box(0.12, 2.35, 0.22, materials.woodLight, x - 1.42, 3.9, -8.62);
      box(0.12, 2.35, 0.22, materials.woodLight, x + 1.42, 3.9, -8.62);
    }
    box(4.2, 3.5, 0.28, materials.navy, 0, 3.05, -8.65);
    box(3.65, 2.85, 0.12, materials.turquoise, 0, 3.18, -8.45);

    // Physical game portals on the left wing.
    const portal = (x: number, z: number, accent: THREE.Material, baseColor: THREE.Material, scale = 1) => {
      const group = new THREE.Group();
      add(group);
      group.position.set(x, 0.95, z);
      cylinder(1.22 * scale, 1.35 * scale, 0.28, materials.navy, 0, 0.14, 0, 28, group);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.92 * scale, 0.18 * scale, 12, 36), accent);
      ring.position.y = 1.58 * scale;
      add(ring, group);
      const innerMaterial = new THREE.MeshBasicMaterial({ color: (accent as THREE.MeshStandardMaterial).color, transparent: true, opacity: 0.22, side: THREE.DoubleSide });
      transientMaterials.push(innerMaterial);
      const inner = new THREE.Mesh(new THREE.CircleGeometry(0.73 * scale, 32), innerMaterial);
      inner.position.set(0, 1.58 * scale, -0.04);
      add(inner, group);
      box(1.15 * scale, 0.18, 0.28, baseColor, 0, 0.42, 0.9 * scale, group);
      return group;
    };
    const portals = [
      portal(-10.2, -2.4, materials.yellow, materials.woodLight, 0.95),
      portal(-10.5, 2.1, materials.turquoise, materials.woodLight, 0.88),
      portal(-7.8, 6.6, materials.coral, materials.woodLight, 0.78),
    ];

    // Central social seating: rounded benches, low tables and planters.
    const sofa = (x: number, z: number, color: THREE.Material, rotation = 0) => {
      const group = new THREE.Group();
      add(group);
      group.position.set(x, 0.95, z);
      group.rotation.y = rotation;
      box(2.8, 0.48, 0.95, color, 0, 0.45, 0, group);
      box(2.8, 0.95, 0.28, color, 0, 0.95, -0.34, group);
      for (const sx of [-1.18, 1.18]) box(0.3, 0.78, 0.95, color, sx, 0.72, 0, group);
    };
    sofa(-2.3, 3.3, materials.turquoise, 0.25);
    sofa(2.3, 3.3, materials.coral, -0.25);
    cylinder(0.72, 0.82, 0.24, materials.woodLight, 0, 1.08, 4.2, 28);
    cylinder(0.13, 0.13, 0.7, materials.wood, 0, 0.68, 4.2, 16);
    for (const x of [-5.4, 5.4]) {
      cylinder(0.62, 0.78, 0.52, materials.ivory, x, 1.2, 4.1, 20);
      sphere(0.5, materials.leafLight, x, 1.78, 4.1);
    }

    // Trophy wall and three low podiums; all lettering is supplied by the HTML layer.
    box(5.8, 3.55, 0.42, materials.wood, -7.7, 3.5, -8.55);
    box(5.35, 3.12, 0.16, materials.navy, -7.7, 3.5, -8.28);
    box(4.8, 0.1, 0.18, materials.gold, -7.7, 5.15, -8.15);
    for (let i = 0; i < 3; i++) {
      const x = -9.1 + i * 1.4;
      const height = [0.55, 0.8, 0.65][i];
      box(0.92, height, 0.8, materials.woodLight, x, 1 + height / 2, -6.5);
      cylinder(0.18, 0.23, 0.36, materials.gold, x, 2.05 + height, -6.5, 16);
      const cup = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 8, 18), materials.gold);
      cup.position.set(x, 2.35 + height, -6.5);
      add(cup);
    }

    // Room Board and a compact chat kiosk on the right wing.
    box(5.6, 3.7, 0.42, materials.wood, 7.6, 3.55, -8.5);
    box(5.12, 3.2, 0.14, materials.navy, 7.6, 3.55, -8.24);
    box(4.65, 2.75, 0.06, materials.glass, 7.6, 3.62, -8.12);
    box(1.8, 0.22, 1.15, materials.woodLight, 7.6, 1.25, -5.7);
    box(0.18, 0.9, 0.18, materials.wood, 7.6, 0.72, -5.7);
    sphere(0.24, materials.turquoise, 7.6, 1.95, -5.7);

    // Welcome arch shifted to the outer-right edge so it never cuts across the central player view.
    box(0.42, 3.6, 0.5, materials.turquoise, 9.4, 1.8, 9.8);
    box(0.42, 3.6, 0.5, materials.turquoise, 15.6, 1.8, 9.8);
    box(6.6, 0.48, 0.6, materials.yellow, 12.5, 3.55, 9.8);
    box(5.9, 0.18, 0.2, materials.woodLight, 12.5, 3.2, 9.8);

    // Garden depth: repeated low-poly trees and flower clusters around the perimeter.
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const x = Math.cos(angle) * 15.5;
      const z = Math.sin(angle) * 14;
      cylinder(0.16, 0.24, 1.35, materials.wood, x, 1.35, z, 8);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.2, 7), i % 2 ? materials.leaf : materials.leafLight);
      crown.position.set(x, 3.15, z);
      add(crown);
      sphere(0.68, materials.leafLight, x + 0.28, 3.5, z - 0.18);
    }
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const x = Math.cos(angle) * 13.2;
      const z = Math.sin(angle) * 11.8;
      sphere(0.16, i % 2 ? materials.yellow : materials.coral, x, 1.12, z);
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let elapsed = 0;
    let last = 0;
    let visible = !document.hidden;
    const resize = () => {
      const width = mount.clientWidth || window.innerWidth;
      const height = mount.clientHeight || window.innerHeight;
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    const onVisibility = () => { visible = !document.hidden; if (visible && !raf) raf = requestAnimationFrame(animate); };
    const animate = (time: number) => {
      raf = 0;
      if (!visible) return;
      if (!reducedMotion && time - last > 28) {
        const delta = Math.min(0.05, (time - last) / 1000);
        elapsed += delta;
        portals[0].rotation.y = Math.sin(elapsed * 0.55) * 0.045;
        portals[1].rotation.y = -Math.sin(elapsed * 0.48) * 0.04;
        portals[2].rotation.y = Math.sin(elapsed * 0.42) * 0.035;
        last = time;
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    resize();
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      Object.values(materials).forEach((material) => material.dispose());
      transientMaterials.forEach((material) => material.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="lounge-clubhouse-scene" ref={host} aria-hidden="true" data-scene="sunny-garden-clubhouse" />;
}
