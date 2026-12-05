"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import Link from "next/link";
import { ArrowUpRight, Users } from "lucide-react";
import { useScrollStore } from "@/lib/scroll-store";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { CLOUD_SWAP_P } from "./tour-keyframes";
import { formatCompactNumber } from "@/lib/utils";

const CITY_OFFSET: [number, number, number] = [-21, 0, 39];

export const PekanbaruCity3D: React.FC = () => {
  const { scene } = useGLTF("/models/city.glb");
  const rootRef = useRef<THREE.Group>(null);
  const [showPins, setShowPins] = useState(false);

  const communities = useBlocorexStore((s) => s.communities);
  const selectedSlug = useScrollStore((s) => s.selectedMarkerSlug);
  const setSelectedSlug = useScrollStore((s) => s.setSelectedMarkerSlug);

  const cityScene = useMemo(() => {
    const cloned = scene.clone(true);
    const tempBox = new THREE.Box3();

    cloned.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      tempBox.setFromObject(mesh);
      const isSkyCloud =
        mesh.name.toLowerCase().includes("icosphere") && tempBox.min.y > 14;

      if (isSkyCloud) {
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        mesh.position.y += 18;
        mesh.material = new THREE.MeshStandardMaterial({
          color: "#FFFFFF",
          roughness: 1,
          metalness: 0,
          transparent: true,
          opacity: 0.55,
        });
        return;
      }

      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        const std = m as THREE.MeshStandardMaterial;
        if (!std) return;
        if (std.map) {
          std.map.colorSpace = THREE.SRGBColorSpace;
          std.map.needsUpdate = true;
        }
        std.metalness = 0.04;
        std.roughness = Math.max(0.55, std.roughness ?? 0.75);
      });
    });

    return cloned;
  }, [scene]);

  const pinnedCommunities = useMemo(() => {
    return communities
      .filter((c) => c.status === "approved" && c.cityPos)
      .map((c) => {
        const [rx, ry, rz] = c.cityPos!;
        return {
          ...c,
          worldPos: [
            rx + CITY_OFFSET[0],
            ry + CITY_OFFSET[1],
            rz + CITY_OFFSET[2],
          ] as [number, number, number],
        };
      });
  }, [communities]);

  useFrame(() => {
    const p = useScrollStore.getState().progress;
    const visible = p > CLOUD_SWAP_P - 0.008;
    if (rootRef.current) {
      rootRef.current.visible = visible;
    }
    const nextShowPins = p > CLOUD_SWAP_P + 0.045;
    if (nextShowPins !== showPins) {
      setShowPins(nextShowPins);
    }
  });

  useEffect(() => {
    return () => {
      setSelectedSlug(null);
    };
  }, [setSelectedSlug]);

  return (
    <group ref={rootRef} visible={false}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -7.2, 0]} receiveShadow>
        <circleGeometry args={[320, 48]} />
        <meshStandardMaterial color="#DCEBFF" roughness={0.95} metalness={0} />
      </mesh>

      <primitive object={cityScene} position={CITY_OFFSET} />

      {pinnedCommunities.map((comm) => {
        const isSelected = selectedSlug === comm.slug;
        return (
          <group key={comm.id} position={comm.worldPos}>
            <Html position={[0, 1.4, 0]} center distanceFactor={88} zIndexRange={[8, 0]}>
              <div
                className={`relative flex flex-col items-center transition-opacity duration-200 ${
                  showPins ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedSlug(isSelected ? null : comm.slug)}
                  className={`inline-flex items-center px-3 py-1.5 rounded-full bg-white hover:bg-[var(--brand-600)] text-[var(--brand-950)] hover:text-white border border-[var(--line-200)] shadow-sm text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    showPins ? "pointer-events-auto" : "pointer-events-none"
                  }`}
                >
                  {comm.name}
                </button>

                {isSelected && showPins && (
                  <div className="pointer-events-auto mt-2 w-60 rounded-xl bg-white p-3.5 shadow-lg border border-[var(--line-200)] text-left">
                    <div className="text-[11px] font-medium text-[var(--ink-500)]">
                      {comm.categoryName}, {comm.district}
                    </div>
                    <div className="font-display font-bold text-sm text-[var(--brand-950)] mt-0.5">
                      {comm.name}
                    </div>
                    <p className="text-[11px] text-[var(--ink-700)] line-clamp-2 mt-1">
                      {comm.tagline}
                    </p>
                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[var(--line-200)]">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ink-500)]">
                        <Users className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                        {formatCompactNumber(comm.memberCount)} anggota
                      </span>
                      <Link
                        href={`/komunitas/${comm.slug}`}
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--brand-600)] hover:underline"
                      >
                        Lihat profil
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
};

useGLTF.preload("/models/city.glb");
