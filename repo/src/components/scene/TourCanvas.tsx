"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";
import { useScrollStore } from "@/lib/scroll-store";
import { getCloudVeilOpacity, sampleTourCamera } from "./tour-keyframes";
import { IndonesiaMap3D } from "./IndonesiaMap3D";
import { PekanbaruCity3D } from "./PekanbaruCity3D";
import { CloudTransition3D } from "./CloudTransition";

const CameraRigController: React.FC<{
  cloudOverlayRef: React.RefObject<HTMLDivElement | null>;
}> = ({ cloudOverlayRef }) => {
  const { camera, scene } = useThree();
  const smoothPos = useRef(new THREE.Vector3(22, 92, 96));
  const smoothTgt = useRef(new THREE.Vector3(32, 0, 10));
  const lastIsCity = useRef(false);

  useFrame(({ clock }, delta) => {
    const p = useScrollStore.getState().progress;
    const sampled = sampleTourCamera(p);

    if (sampled.isCity !== lastIsCity.current) {
      smoothPos.current.copy(sampled.position);
      smoothTgt.current.copy(sampled.target);
      lastIsCity.current = sampled.isCity;

      const fog = scene.fog as THREE.Fog | null;
      if (fog) {
        if (sampled.isCity) {
          fog.near = 95;
          fog.far = 260;
        } else {
          fog.near = 110;
          fog.far = 290;
        }
      }
    } else {
      const damp = 1 - Math.exp(-Math.min(delta, 0.05) * 10);
      smoothPos.current.lerp(sampled.position, damp);
      smoothTgt.current.lerp(sampled.target, damp);
    }

    const t = clock.getElapsedTime();
    const idleWeight = p < 0.03 ? 1 - p / 0.03 : p > 0.96 ? (p - 0.96) / 0.04 : 0;
    const swayX = Math.sin(t * 0.45) * 1.4 * idleWeight;
    const swayZ = Math.cos(t * 0.38) * 1.1 * idleWeight;

    camera.position.set(
      smoothPos.current.x + swayX,
      smoothPos.current.y,
      smoothPos.current.z + swayZ
    );
    camera.lookAt(smoothTgt.current);

    const persp = camera as THREE.PerspectiveCamera;
    if (Math.abs(persp.fov - sampled.fov) > 0.05) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, sampled.fov, 0.15);
      persp.updateProjectionMatrix();
    }

    if (cloudOverlayRef.current) {
      const veil = getCloudVeilOpacity(p);
      cloudOverlayRef.current.style.opacity = veil.toFixed(3);
    }
  });

  return null;
};

export const TourCanvas: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const cloudOverlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || prefersReduced || webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
        style={{
          background:
            "radial-gradient(circle at 70% 30%, rgba(11, 99, 246, 0.16), transparent 55%), linear-gradient(180deg, #EAF3FF 0%, #DCEBFF 55%, #F4F8FF 100%)",
        }}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-0 overflow-hidden">
      <Canvas
        dpr={[1, 1.65]}
        shadows
        gl={{ antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [22, 92, 96], fov: 45, near: 0.4, far: 500 }}
        onError={() => setWebglFailed(true)}
      >
        <color attach="background" args={["#E6F1FF"]} />
        <fog attach="fog" args={["#E6F1FF", 110, 290]} />

        <ambientLight intensity={0.78} color="#F8FBFF" />
        <hemisphereLight args={["#FFFFFF", "#BFDBFE", 0.72]} />
        <directionalLight
          position={[55, 95, 48]}
          intensity={1.55}
          color="#FFFDF7"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-95}
          shadow-camera-right={95}
          shadow-camera-top={95}
          shadow-camera-bottom={-95}
          shadow-camera-near={10}
          shadow-camera-far={240}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[-45, 40, -35]} intensity={0.42} color="#93C5FD" />

        <CameraRigController cloudOverlayRef={cloudOverlayRef} />

        <IndonesiaMap3D />
        <CloudTransition3D />
        <Suspense fallback={null}>
          <PekanbaruCity3D />
        </Suspense>
      </Canvas>

      <div
        ref={cloudOverlayRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 transition-none bg-[radial-gradient(circle_at_50%_45%,#FFFFFF_0%,#EFF6FF_62%,#DCEBFF_100%)]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#F4F8FF]/85 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#F4F8FF]/75 to-transparent"
      />
    </div>
  );
};
