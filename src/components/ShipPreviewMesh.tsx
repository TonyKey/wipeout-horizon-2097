import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { TeamLivery } from '../data/gameData';

interface ShipPreviewMeshProps {
  modelUrl: string;
  livery: TeamLivery;
  ringSpeed?: number;
  hover?: boolean;
  scale?: number;
  rotation?: [number, number, number];
}

export const ShipPreviewMesh: React.FC<ShipPreviewMeshProps> = ({
  modelUrl,
  livery,
  ringSpeed = 1.8,
  hover = true,
  scale = 1,
  rotation = [0, 0, 0],
}) => {
  const gltf = useGLTF(modelUrl);
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Object3D | null>(null);

  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) => m.clone());
        } else if (mesh.material) {
          mesh.material = mesh.material.clone();
        }
      }
    });
    return clone;
  }, [gltf.scene]);

  useEffect(() => {
    ringRef.current = clonedScene.getObjectByName('GravityRing') || null;
    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          if (!mat || !(mat instanceof THREE.MeshStandardMaterial)) return;
          if (mat.name.startsWith('Mat_HullPrimary')) {
            mat.color.set(livery.hullPrimary);
          } else if (mat.name.startsWith('Mat_HullAccent')) {
            mat.color.set(livery.hullAccent);
          } else if (mat.name.startsWith('Mat_ThrusterGlow')) {
            mat.color.set(livery.thrusterGlow);
            mat.emissive.set(livery.thrusterGlow);
            mat.emissiveIntensity = 4.2;
          }
        });
      }
    });
  }, [clonedScene, livery]);

  useFrame((state, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * ringSpeed;
    }
    if (hover && groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.9) * 0.08;
    }
  });

  return (
    <group ref={groupRef} scale={scale} rotation={rotation}>
      <primitive object={clonedScene} />
    </group>
  );
};

useGLTF.preload('/models/aegis-01.glb');
useGLTF.preload('/models/vulcan-ix.glb');
useGLTF.preload('/models/aurora-s.glb');
