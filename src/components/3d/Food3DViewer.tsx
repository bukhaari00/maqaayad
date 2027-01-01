"use client";

import React, { useState, useEffect, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

interface DishMeshProps {
  modelType: "plate" | "bowl" | "cup" | "burger" | "steak" | "platter";
  imageUrl?: string;
}

function GLBModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} scale={1.2} position={[0, -0.2, 0]} />;
}

function PhotorealisticDishMesh({ modelType, imageUrl }: DishMeshProps) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!imageUrl) return;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      imageUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 16;
        setTexture(tex);
      },
      undefined,
      () => setTexture(null)
    );
  }, [imageUrl]);

  return (
    <group position={[0, -0.15, 0]}>
      {/* Realistic Ceramic Plate with Subtle Gloss & Gold Rim */}
      {modelType !== "cup" && (
        <group>
          <mesh receiveShadow castShadow position={[0, 0, 0]}>
            <cylinderGeometry args={[1.68, 1.22, 0.14, 64]} />
            <meshPhysicalMaterial
              color="#f8fafc"
              roughness={0.12}
              metalness={0.04}
              clearcoat={0.85}
              clearcoatRoughness={0.1}
            />
          </mesh>
          <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.54, 1.64, 64]} />
            <meshStandardMaterial color="#d97706" roughness={0.22} metalness={0.82} />
          </mesh>
        </group>
      )}

      {/* Photorealistic Food Surface with Real Texture & Bump Detail */}
      {modelType !== "cup" ? (
        <mesh castShadow receiveShadow position={[0, 0.09, 0]} scale={[1.15, 0.42, 1.15]}>
          <sphereGeometry args={[1.05, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            key={texture ? "textured" : "fallback"}
            map={texture || undefined}
            bumpMap={texture || undefined}
            bumpScale={0.05}
            color={texture ? "#ffffff" : "#d97706"}
            roughness={0.55}
            metalness={0.02}
          />
        </mesh>
      ) : (
        <group position={[0, 0.3, 0]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.65, 0.48, 1.1, 48]} />
            <meshPhysicalMaterial
              color="#fef3c7"
              roughness={0.15}
              clearcoat={0.8}
            />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.58, 0.58, 0.05, 48]} />
            <meshPhysicalMaterial
              map={texture || undefined}
              color={texture ? "#ffffff" : "#92400e"}
              roughness={0.1}
              clearcoat={0.9}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function Food3DViewer({
  modelType = "platter",
  imageUrl,
  glbUrl,
  className = "h-56 w-full",
}: {
  modelType?: "plate" | "bowl" | "cup" | "burger" | "steak" | "platter";
  imageUrl?: string;
  glbUrl?: string;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ minHeight: "240px" }}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 2.1, 3.4], fov: 38 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight
          position={[4, 7, 4]}
          intensity={1.6}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-3, 3, -3]} intensity={0.5} color="#fde68a" />
        <Suspense fallback={null}>
          {glbUrl ? (
            <GLBModel url={glbUrl} />
          ) : (
            <PhotorealisticDishMesh modelType={modelType} imageUrl={imageUrl} />
          )}
          <ContactShadows position={[0, -0.25, 0]} opacity={0.45} scale={5} blur={2.2} />
        </Suspense>
        <OrbitControls
          enableZoom={true}
          enableRotate={true}
          enablePan={false}
          autoRotate={false}
          minDistance={2.0}
          maxDistance={6}
        />
      </Canvas>
    </div>
  );
}
