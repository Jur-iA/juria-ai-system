import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, DepthOfField, ChromaticAberration, Vignette } from '@react-three/postprocessing';
import { useAppStore } from '../stores/useAppStore';
import { Suspense } from 'react';
import * as THREE from 'three';
import { DemoModel } from './DemoModel';

function Scene() {
  const {
    currentModel,
    renderSettings,
    postProcessing,
    showGrid,
    showWireframe,
  } = useAppStore();

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2, 5]} fov={45} />
      <OrbitControls enableDamping dampingFactor={0.05} />

      {showGrid && <Grid args={[20, 20]} cellSize={1} cellColor="#6e6e6e" sectionColor="#9d4b4b" />}

      <ambientLight intensity={0.5} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={2}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-5, 3, -5]} intensity={0.5} color="#6699ff" />
      <directionalLight position={[0, 3, -5]} intensity={1} color="#ff9966" />

      {renderSettings.iblEnabled && (
        <Environment
          preset="studio"
          background
          blur={0.5}
        />
      )}

      <Suspense fallback={null}>
        <DemoModel />
      </Suspense>

      {currentModel && (
        <primitive
          object={currentModel}
          scale={1}
          wireframe={showWireframe}
        />
      )}

      <Suspense fallback={null}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <shadowMaterial opacity={0.3} />
        </mesh>
      </Suspense>
    </>
  );
}

function PostProcessingEffects() {
  const { postProcessing } = useAppStore();

  if (!postProcessing.enabled) return null;

  return (
    <EffectComposer>
      {postProcessing.bloomEnabled && (
        <Bloom
          intensity={postProcessing.bloomIntensity}
          luminanceThreshold={postProcessing.bloomThreshold}
          luminanceSmoothing={0.9}
        />
      )}
      {postProcessing.dofEnabled && (
        <DepthOfField
          focusDistance={postProcessing.dofFocusDistance}
          focalLength={postProcessing.dofAperture}
          bokehScale={2}
        />
      )}
      {postProcessing.chromaticAberrationEnabled && (
        <ChromaticAberration
          offset={new THREE.Vector2(
            postProcessing.chromaticAberrationOffset,
            postProcessing.chromaticAberrationOffset
          )}
        />
      )}
      {postProcessing.vignetteEnabled && (
        <Vignette
          offset={postProcessing.vignetteOffset}
          darkness={postProcessing.vignetteDarkness}
        />
      )}
    </EffectComposer>
  );
}

export function Viewport3D() {
  return (
    <div className="viewport-container" style={{ width: '100%', height: '100%', background: '#1a1a1a' }}>
      <Canvas
        shadows
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        <Scene />
        <PostProcessingEffects />
      </Canvas>
    </div>
  );
}
