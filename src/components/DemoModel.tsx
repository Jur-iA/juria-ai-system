import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useAppStore } from '../stores/useAppStore';

export function DemoModel() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { setCurrentModel, renderSettings } = useAppStore();

  useEffect(() => {
    if (meshRef.current) {
      setCurrentModel(meshRef.current);
    }
  }, [setCurrentModel]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
    }
  });

  return (
    <mesh ref={meshRef} castShadow receiveShadow>
      <torusKnotGeometry args={[1, 0.3, 128, 32]} />
      <meshStandardMaterial
        color="#ff6b35"
        roughness={0.3}
        metalness={0.8}
        envMapIntensity={renderSettings.iblIntensity}
      />
    </mesh>
  );
}
