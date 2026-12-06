"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScrollStore } from "@/lib/scroll-store";
import { CLOUD_SWAP_P } from "./tour-keyframes";

interface CloudWisp {
  basePos: [number, number, number];
  scale: [number, number, number];
  baseOpacity: number;
  driftSpeed: number;
  driftAmp: number;
  phase: number;
  tint: string;
}

/**
 * Menghasilkan tekstur awan cumulus yang sangat halus (feathered multi-lobe radial gradient)
 * tanpa tepi tajam atau sudut poligon.
 */
function createSoftCloudTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);

  // Komposisi 8 lobe gradien radial super halus yang semua radiusnya aman di dalam batas kanvas
  // sehingga tidak pernah menimbulkan tepi kotak maupun garis potong saat berdekatan dengan peta 3D.
  const lobes: Array<{
    x: number;
    y: number;
    r: number;
    inner: string;
    mid: string;
  }> = [
    // Bayangan dasar tipis bernuansa biru langit
    { x: 128, y: 142, r: 84, inner: "rgba(222, 238, 255, 0.24)", mid: "rgba(232, 244, 255, 0.08)" },
    // Inti awan utama (paling lembut)
    { x: 128, y: 124, r: 78, inner: "rgba(255, 255, 255, 0.62)", mid: "rgba(255, 255, 255, 0.22)" },
    // Lobe kiri & kanan melebar alami
    { x: 86, y: 134, r: 58, inner: "rgba(255, 255, 255, 0.46)", mid: "rgba(248, 252, 255, 0.14)" },
    { x: 170, y: 136, r: 56, inner: "rgba(255, 255, 255, 0.44)", mid: "rgba(248, 252, 255, 0.14)" },
    // Lobe puncak awan
    { x: 110, y: 102, r: 52, inner: "rgba(255, 255, 255, 0.50)", mid: "rgba(255, 255, 255, 0.16)" },
    { x: 148, y: 106, r: 48, inner: "rgba(255, 255, 255, 0.46)", mid: "rgba(255, 255, 255, 0.14)" },
    // Kabut luar tipis
    { x: 68, y: 142, r: 44, inner: "rgba(244, 249, 255, 0.22)", mid: "rgba(244, 249, 255, 0.05)" },
    { x: 188, y: 142, r: 44, inner: "rgba(244, 249, 255, 0.20)", mid: "rgba(244, 249, 255, 0.05)" },
  ];

  for (const lobe of lobes) {
    const grad = ctx.createRadialGradient(lobe.x, lobe.y, 1, lobe.x, lobe.y, lobe.r);
    grad.addColorStop(0, lobe.inner);
    grad.addColorStop(0.42, lobe.mid);
    grad.addColorStop(0.78, "rgba(255, 255, 255, 0.02)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(lobe.x, lobe.y, lobe.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

const CLOUD_WISPS: CloudWisp[] = [
  // Lapisan kabut lebar (belakang / tinggi)
  { basePos: [-3.4, 5.8, 5.8], scale: [8.4, 4.6, 1], baseOpacity: 0.42, driftSpeed: 0.22, driftAmp: 0.45, phase: 0.2, tint: "#F5FAFF" },
  { basePos: [3.2, 6.2, 5.2], scale: [8.8, 4.8, 1], baseOpacity: 0.40, driftSpeed: 0.20, driftAmp: 0.50, phase: 1.4, tint: "#F3F9FF" },
  { basePos: [0.0, 5.4, 4.9], scale: [9.6, 5.2, 1], baseOpacity: 0.48, driftSpeed: 0.18, driftAmp: 0.35, phase: 2.5, tint: "#FFFFFF" },

  // Lapisan awan tengah (menyelimuti transisi Riau)
  { basePos: [-2.4, 4.2, 4.1], scale: [7.6, 4.2, 1], baseOpacity: 0.56, driftSpeed: 0.28, driftAmp: 0.42, phase: 0.7, tint: "#FFFFFF" },
  { basePos: [2.2, 4.4, 3.8], scale: [7.8, 4.3, 1], baseOpacity: 0.54, driftSpeed: 0.25, driftAmp: 0.38, phase: 2.1, tint: "#F8FCFF" },
  { basePos: [0.3, 4.0, 3.5], scale: [8.6, 4.6, 1], baseOpacity: 0.62, driftSpeed: 0.23, driftAmp: 0.30, phase: 3.3, tint: "#FFFFFF" },
  { basePos: [-4.2, 3.8, 3.2], scale: [6.8, 3.8, 1], baseOpacity: 0.36, driftSpeed: 0.30, driftAmp: 0.48, phase: 4.1, tint: "#EEF6FF" },
  { basePos: [4.0, 3.9, 3.1], scale: [6.6, 3.7, 1], baseOpacity: 0.34, driftSpeed: 0.27, driftAmp: 0.44, phase: 5.0, tint: "#EEF6FF" },

  // Lapisan awan rendah (dekat permukaan peta Riau, halus & menyatu)
  { basePos: [-1.8, 3.0, 2.7], scale: [7.0, 3.8, 1], baseOpacity: 0.58, driftSpeed: 0.31, driftAmp: 0.36, phase: 1.1, tint: "#FFFFFF" },
  { basePos: [1.7, 2.9, 2.4], scale: [7.2, 3.9, 1], baseOpacity: 0.55, driftSpeed: 0.29, driftAmp: 0.34, phase: 2.9, tint: "#F7FBFF" },
  { basePos: [0.0, 2.5, 2.0], scale: [8.4, 4.5, 1], baseOpacity: 0.64, driftSpeed: 0.24, driftAmp: 0.28, phase: 0.5, tint: "#FFFFFF" },
  { basePos: [-2.8, 2.4, 1.9], scale: [6.2, 3.4, 1], baseOpacity: 0.38, driftSpeed: 0.33, driftAmp: 0.40, phase: 3.8, tint: "#F2F8FF" },
  { basePos: [2.9, 2.3, 1.7], scale: [6.0, 3.4, 1], baseOpacity: 0.36, driftSpeed: 0.32, driftAmp: 0.38, phase: 4.7, tint: "#F2F8FF" },
  { basePos: [0.2, 1.9, 1.4], scale: [7.6, 4.0, 1], baseOpacity: 0.50, driftSpeed: 0.26, driftAmp: 0.26, phase: 1.9, tint: "#FFFFFF" },
];

export const CloudTransition3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const spriteRefs = useRef<Array<THREE.Sprite | null>>([]);

  const cloudTexture = useMemo(() => createSoftCloudTexture(), []);

  const materials = useMemo(
    () =>
      CLOUD_WISPS.map(
        (wisp) =>
          new THREE.SpriteMaterial({
            map: cloudTexture ?? undefined,
            color: new THREE.Color(wisp.tint),
            transparent: true,
            opacity: 0,
            depthWrite: false,
            depthTest: false,
            fog: true,
          })
      ),
    [cloudTexture]
  );

  useEffect(() => {
    return () => {
      materials.forEach((m) => m.dispose());
      cloudTexture?.dispose();
    };
  }, [materials, cloudTexture]);

  useFrame(({ clock }) => {
    const p = useScrollStore.getState().progress;
    const active = p > 0.19 && p < CLOUD_SWAP_P + 0.02;
    if (groupRef.current) {
      groupRef.current.visible = active;
    }
    if (!active) return;

    const t = clock.getElapsedTime();
    // Smoothstep fade-in saat kamera mulai menukik ke Riau
    const rawIn = Math.max(0, Math.min(1, (p - 0.19) / 0.11));
    const fadeIn = rawIn * rawIn * (3 - 2 * rawIn);
    // Sedikit melembut di ujung swap agar transisi ke Kota Pekanbaru terasa menyatu
    const rawOut = p > CLOUD_SWAP_P - 0.02 ? Math.max(0, Math.min(1, (CLOUD_SWAP_P + 0.02 - p) / 0.04)) : 1;
    const fade = fadeIn * rawOut;

    CLOUD_WISPS.forEach((wisp, i) => {
      const mat = materials[i];
      if (mat) {
        mat.opacity = fade * wisp.baseOpacity;
      }
      const sprite = spriteRefs.current[i];
      if (sprite) {
        sprite.position.x =
          wisp.basePos[0] + Math.sin(t * wisp.driftSpeed + wisp.phase) * wisp.driftAmp;
        sprite.position.y =
          wisp.basePos[1] + Math.cos(t * wisp.driftSpeed * 0.7 + wisp.phase) * 0.12;
      }
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {CLOUD_WISPS.map((wisp, i) => (
        <sprite
          key={i}
          ref={(el) => {
            spriteRefs.current[i] = el;
          }}
          position={wisp.basePos}
          scale={wisp.scale}
          renderOrder={10}
          material={materials[i]}
        />
      ))}
    </group>
  );
};
