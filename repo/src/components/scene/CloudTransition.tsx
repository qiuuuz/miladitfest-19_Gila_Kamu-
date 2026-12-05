"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScrollStore } from "@/lib/scroll-store";
import { CLOUD_SWAP_P } from "./tour-keyframes";

export const CloudTransition3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);

  const cloudMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#FFFFFF",
        emissive: "#E0F2FE",
        emissiveIntensity: 0.35,
        roughness: 1,
        metalness: 0,
        transparent: true,
        opacity: 0.82,
      }),
    []
  );

  const puffs = useMemo(
    () =>
      [
        { pos: [-2.2, 5.5, 5.5], scale: [3.2, 1.1, 2.4] },
        { pos: [2.4, 6.2, 4.8], scale: [3.6, 1.2, 2.8] },
        { pos: [0.2, 4.2, 3.6], scale: [4.2, 1.4, 3.2] },
        { pos: [-1.5, 3.2, 2.5], scale: [3.5, 1.2, 2.6] },
        { pos: [1.6, 3.0, 2.2], scale: [3.4, 1.1, 2.5] },
        { pos: [0.0, 2.4, 1.8], scale: [4.8, 1.5, 3.8] },
      ] as Array<{ pos: [number, number, number]; scale: [number, number, number] }>,
    []
  );

  useFrame(({ clock }) => {
    const p = useScrollStore.getState().progress;
    const active = p > 0.2 && p < CLOUD_SWAP_P + 0.01;
    if (groupRef.current) {
      groupRef.current.visible = active;
      groupRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.35) * 0.4;
    }
    if (active) {
      const fade = Math.min(1, (p - 0.2) / 0.1);
      cloudMat.opacity = fade * 0.88;
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      {puffs.map((puff, i) => (
        <mesh key={i} position={puff.pos} scale={puff.scale} material={cloudMat}>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      ))}
    </group>
  );
};
