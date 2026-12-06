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
    cloned.updateMatrixWorld(true);
    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const vC = new THREE.Vector3();
    const e1 = new THREE.Vector3();
    const e2 = new THREE.Vector3();
    const faceNormal = new THREE.Vector3();

    // Cari material trotoar/beton bersih (Marcapiede) sebagai pengganti polygon UV pelangi (Colore)
    let cleanPavingMat: THREE.MeshStandardMaterial | null = null;
    cloned.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (m && m.name.toLowerCase().includes("marcapiede") && !cleanPavingMat) {
          const clonedMat = (m as THREE.MeshStandardMaterial).clone();
          clonedMat.side = THREE.DoubleSide;
          cleanPavingMat = clonedMat;
        }
      });
    });

    const fallbackParkingMat =
      cleanPavingMat ||
      new THREE.MeshStandardMaterial({
        color: "#DCE3EC",
        roughness: 0.88,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });

    cloned.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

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
        // DoubleSide menutup dinding yang berlubang (inverted normal) pada bangunan kota
        std.side = THREE.DoubleSide;
      });

      // Bersihkan 2 artefak pada material atlas "Colore":
      // 1) Awan & asap cerobong icosphere melayang -> hapus SATU KOMPONEN UTUH via Union-Find
      //    (minY > 10 & proporsi segitiga miring > 30%) agar tidak menyisakan serpihan poligon
      // 2) Polygon UV lebar (pelangi) di area parkiran & trotoar -> diganti material beton bersih
      const singleMat = !Array.isArray(mesh.material) ? mesh.material : null;
      if (singleMat && singleMat.name.toLowerCase().includes("colore")) {
        const geom = mesh.geometry;
        const pos = geom.getAttribute("position") as THREE.BufferAttribute | undefined;
        const uv = geom.getAttribute("uv") as THREE.BufferAttribute | undefined;
        if (pos && uv) {
          const index = geom.getIndex();
          const triCount = index ? index.count / 3 : pos.count / 3;

          // Union-Find berdasarkan posisi spasial vertex (dibulatkan 0.05) untuk mengelompokkan komponen tersambung
          const keyToId = new Map<string, number>();
          const parent: number[] = [];
          const findRoot = (x: number): number => {
            let r = x;
            while (parent[r] !== r) r = parent[r];
            let cur = x;
            while (parent[cur] !== r) {
              const next = parent[cur];
              parent[cur] = r;
              cur = next;
            }
            return r;
          };
          const unionIds = (a: number, b: number) => {
            const ra = findRoot(a);
            const rb = findRoot(b);
            if (ra !== rb) parent[rb] = ra;
          };
          const getSpatialId = (vx: number, vy: number, vz: number): number => {
            const k = `${Math.round(vx * 20)},${Math.round(vy * 20)},${Math.round(vz * 20)}`;
            let id = keyToId.get(k);
            if (id === undefined) {
              id = parent.length;
              parent.push(id);
              keyToId.set(k, id);
            }
            return id;
          };

          const triCompSeed = new Int32Array(triCount);
          const triMinY = new Float32Array(triCount);
          const triIsDiag = new Uint8Array(triCount);

          for (let t = 0; t < triCount; t++) {
            const a = index ? index.getX(t * 3) : t * 3;
            const b = index ? index.getX(t * 3 + 1) : t * 3 + 1;
            const c = index ? index.getX(t * 3 + 2) : t * 3 + 2;

            vA.fromBufferAttribute(pos, a).applyMatrix4(mesh.matrixWorld);
            vB.fromBufferAttribute(pos, b).applyMatrix4(mesh.matrixWorld);
            vC.fromBufferAttribute(pos, c).applyMatrix4(mesh.matrixWorld);

            const idA = getSpatialId(vA.x, vA.y, vA.z);
            const idB = getSpatialId(vB.x, vB.y, vB.z);
            const idC = getSpatialId(vC.x, vC.y, vC.z);
            unionIds(idA, idB);
            unionIds(idB, idC);
            triCompSeed[t] = idA;
            triMinY[t] = Math.min(vA.y, vB.y, vC.y);

            e1.subVectors(vB, vA);
            e2.subVectors(vC, vA);
            faceNormal.crossVectors(e1, e2);
            const len = faceNormal.length();
            const absNy = len > 1e-6 ? Math.abs(faceNormal.y / len) : 1;
            triIsDiag[t] = absNy > 0.14 && absNy < 0.92 ? 1 : 0;
          }

          // Hitung statistik per komponen tersambung
          const compStats = new Map<number, { minY: number; total: number; diag: number }>();
          for (let t = 0; t < triCount; t++) {
            const root = findRoot(triCompSeed[t]);
            let st = compStats.get(root);
            if (!st) {
              st = { minY: Infinity, total: 0, diag: 0 };
              compStats.set(root, st);
            }
            if (triMinY[t] < st.minY) st.minY = triMinY[t];
            st.total += 1;
            st.diag += triIsDiag[t];
          }

          const narrowIndices: number[] = [];
          const wideIndices: number[] = [];
          let removedCloudTris = 0;

          for (let t = 0; t < triCount; t++) {
            const root = findRoot(triCompSeed[t]);
            const st = compStats.get(root);
            // Hapus utuh komponen icosphere melayang (awan langit & asap cerobong)
            if (st && st.minY > 10.0 && st.diag / st.total > 0.3) {
              removedCloudTris++;
              continue;
            }

            const a = index ? index.getX(t * 3) : t * 3;
            const b = index ? index.getX(t * 3 + 1) : t * 3 + 1;
            const c = index ? index.getX(t * 3 + 2) : t * 3 + 2;

            const uMin = Math.min(uv.getX(a), uv.getX(b), uv.getX(c));
            const uMax = Math.max(uv.getX(a), uv.getX(b), uv.getX(c));
            const vMin = Math.min(uv.getY(a), uv.getY(b), uv.getY(c));
            const vMax = Math.max(uv.getY(a), uv.getY(b), uv.getY(c));

            if (uMax - uMin > 0.16 || vMax - vMin > 0.16) {
              wideIndices.push(a, b, c);
            } else {
              narrowIndices.push(a, b, c);
            }
          }

          if (wideIndices.length > 0 || removedCloudTris > 0) {
            const splitGeom = geom.clone();
            const combined = new Uint32Array(narrowIndices.length + wideIndices.length);
            combined.set(narrowIndices, 0);
            combined.set(wideIndices, narrowIndices.length);
            splitGeom.setIndex(new THREE.BufferAttribute(combined, 1));
            splitGeom.clearGroups();
            if (wideIndices.length === 0) {
              splitGeom.addGroup(0, narrowIndices.length, 0);
              mesh.geometry = splitGeom;
            } else if (narrowIndices.length === 0) {
              splitGeom.addGroup(0, wideIndices.length, 0);
              mesh.geometry = splitGeom;
              mesh.material = fallbackParkingMat;
            } else {
              splitGeom.addGroup(0, narrowIndices.length, 0);
              splitGeom.addGroup(narrowIndices.length, wideIndices.length, 1);
              mesh.geometry = splitGeom;
              mesh.material = [singleMat, fallbackParkingMat];
            }
          }
        }
      }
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
