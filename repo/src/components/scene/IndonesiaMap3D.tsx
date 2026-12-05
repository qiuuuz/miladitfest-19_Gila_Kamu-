"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { MapPin } from "lucide-react";
import { geoTo3D } from "@/lib/geo";
import { useScrollStore } from "@/lib/scroll-store";
import { CLOUD_SWAP_P } from "./tour-keyframes";

interface ParsedProvince {
  id: string;
  name: string;
  isSumatra: boolean;
  isRiau: boolean;
  geometries: Array<{
    extrude: THREE.ExtrudeGeometry;
    edges: THREE.EdgesGeometry;
  }>;
}

interface RawGeoFeature {
  properties?: {
    id?: string | number;
    name?: string;
    isSumatra?: boolean;
    isRiau?: boolean;
  };
  geometry?: {
    type: "Polygon" | "MultiPolygon";
    coordinates: number[][][] | number[][][][];
  };
}

export const IndonesiaMap3D: React.FC = () => {
  const [rawFeatures, setRawFeatures] = useState<RawGeoFeature[]>([]);
  const rootRef = useRef<THREE.Group>(null);
  const riauGroupRef = useRef<THREE.Group>(null);
  const [showPinLabel, setShowPinLabel] = useState(true);

  const riauMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#1E78FF"),
        emissive: new THREE.Color("#0B63F6"),
        emissiveIntensity: 0.22,
        roughness: 0.3,
        metalness: 0.05,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const sumatraMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#FFFFFF"),
        roughness: 0.42,
        metalness: 0.04,
        transparent: true,
        opacity: 0.98,
      }),
    []
  );

  const otherMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#F8FBFF"),
        roughness: 0.48,
        metalness: 0.04,
        transparent: true,
        opacity: 0.95,
      }),
    []
  );

  const riauEdgeMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#7DD3FC"),
        transparent: true,
        opacity: 0.95,
      }),
    []
  );

  const islandEdgeMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#93C5FD"),
        transparent: true,
        opacity: 0.55,
      }),
    []
  );

  useEffect(() => {
    let active = true;
    fetch("/geo/id.topo.json")
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data?.features)) {
          setRawFeatures(data.features as RawGeoFeature[]);
        }
      })
      .catch((err) => console.error("Failed loading Indonesia geojson:", err));
    return () => {
      active = false;
    };
  }, []);

  const provinces = useMemo<ParsedProvince[]>(() => {
    return rawFeatures.map((feature, fIdx) => {
      const { isSumatra, isRiau, name, id } = feature.properties || {};
      const geom = feature.geometry;
      const geometries: Array<{
        extrude: THREE.ExtrudeGeometry;
        edges: THREE.EdgesGeometry;
      }> = [];

      if (geom) {
        const polys = (
          geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates
        ) as number[][][][];
        const depth = isRiau ? 0.85 : isSumatra ? 0.52 : 0.42;

        polys.forEach((poly) => {
          const exterior = poly[0];
          if (!exterior || exterior.length < 3) return;
          const shape = new THREE.Shape();
          exterior.forEach(([lng, lat], idx) => {
            const [x, , z] = geoTo3D(lng, lat);
            if (idx === 0) shape.moveTo(x, -z);
            else shape.lineTo(x, -z);
          });

          for (let h = 1; h < poly.length; h++) {
            const hole = poly[h];
            if (!hole || hole.length < 3) continue;
            const path = new THREE.Path();
            hole.forEach(([lng, lat], idx) => {
              const [x, , z] = geoTo3D(lng, lat);
              if (idx === 0) path.moveTo(x, -z);
              else path.lineTo(x, -z);
            });
            shape.holes.push(path);
          }

          const extrude = new THREE.ExtrudeGeometry(shape, {
            depth,
            bevelEnabled: true,
            bevelThickness: 0.06,
            bevelSize: 0.04,
            bevelSegments: 1,
          });
          const edges = new THREE.EdgesGeometry(extrude, 25);
          geometries.push({ extrude, edges });
        });
      }

      return {
        id: String(id ?? fIdx),
        name: String(name ?? ""),
        isSumatra: Boolean(isSumatra),
        isRiau: Boolean(isRiau),
        geometries,
      };
    });
  }, [rawFeatures]);

  useEffect(() => {
    return () => {
      provinces.forEach((prov) => {
        prov.geometries.forEach((g) => {
          g.extrude.dispose();
          g.edges.dispose();
        });
      });
    };
  }, [provinces]);

  useFrame(() => {
    const p = useScrollStore.getState().progress;
    const visible = p < CLOUD_SWAP_P + 0.008;
    if (rootRef.current) {
      rootRef.current.visible = visible;
    }
    const shouldShowPin = p < CLOUD_SWAP_P - 0.015;
    if (shouldShowPin !== showPinLabel) {
      setShowPinLabel(shouldShowPin);
    }
    if (!visible) return;

    const otherAlpha =
      p < 0.08 ? 0.96 : p < 0.22 ? THREE.MathUtils.lerp(0.96, 0.28, (p - 0.08) / 0.14) : 0.18;
    const sumatraAlpha =
      p < 0.18 ? 0.98 : THREE.MathUtils.lerp(0.98, 0.55, Math.min(1, (p - 0.18) / 0.14));

    otherMat.opacity = otherAlpha;
    sumatraMat.opacity = sumatraAlpha;
    islandEdgeMat.opacity = otherAlpha * 0.6;

    if (riauGroupRef.current) {
      const lift = p < 0.1 ? 1.0 : 1.0 + Math.min(1, (p - 0.1) / 0.16) * 0.85;
      riauGroupRef.current.scale.set(1, 1, lift);
    }
  });

  return (
    <group ref={rootRef}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30, -0.15, 5]} receiveShadow>
        <planeGeometry args={[420, 260]} />
        <meshStandardMaterial color="#DCEBFF" roughness={0.85} metalness={0.02} />
      </mesh>
      <gridHelper args={[360, 72, "#93C5FD", "#BFDBFE"]} position={[30, -0.1, 5]} />

      <group rotation={[-Math.PI / 2, 0, 0]}>
        {provinces.map((prov) => {
          const mat = prov.isRiau ? riauMat : prov.isSumatra ? sumatraMat : otherMat;
          const edgeMat = prov.isRiau ? riauEdgeMat : islandEdgeMat;

          if (prov.isRiau) {
            return (
              <group key={prov.id} ref={riauGroupRef}>
                {prov.geometries.map((g, idx) => (
                  <mesh key={idx} geometry={g.extrude} material={mat} castShadow receiveShadow>
                    <lineSegments geometry={g.edges} material={edgeMat} />
                  </mesh>
                ))}
              </group>
            );
          }

          return (
            <group key={prov.id}>
              {prov.geometries.map((g, idx) => (
                <mesh key={idx} geometry={g.extrude} material={mat} castShadow receiveShadow>
                  <lineSegments geometry={g.edges} material={edgeMat} />
                </mesh>
              ))}
            </group>
          );
        })}
      </group>

      <group position={[0, 1.4, 0]}>
        <Html center zIndexRange={[5, 0]}>
          <div
            className={`pointer-events-none flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[var(--line-200)] shadow-sm whitespace-nowrap transition-opacity duration-200 ${
              showPinLabel ? "opacity-100" : "opacity-0"
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-[var(--brand-600)]" />
            <span className="text-xs font-semibold text-[var(--brand-950)]">Pekanbaru</span>
          </div>
        </Html>
      </group>
    </group>
  );
};
