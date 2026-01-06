import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows, Grid, PerspectiveCamera } from '@react-three/drei'
import { EffectComposer, Bloom, DepthOfField, ChromaticAberration, Vignette, SSAO } from '@react-three/postprocessing'
import { useStore } from '../store/useStore'
import { PBRMaterial } from './PBRMaterial'
import * as THREE from 'three'

export function Viewport3D() {
  const meshRef = useRef<THREE.Mesh>(null)
  const { postProcessing, ibl, rayTracingEnabled, model } = useStore()
  const { gl } = useThree()

  useEffect(() => {
    // Enable high-quality rendering
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = 1.0
    gl.outputColorSpace = THREE.SRGBColorSpace
  }, [gl])

  useFrame((state) => {
    if (meshRef.current && rayTracingEnabled) {
      // Simulate ray tracing effect with subtle rotation
      meshRef.current.rotation.y += 0.001
    }
  })

  return (
    <>
      {/* Camera */}
      <PerspectiveCamera makeDefault position={[0, 2, 5]} fov={50} />
      
      {/* Controls */}
      <OrbitControls 
        enableDamping 
        dampingFactor={0.05}
        minDistance={1}
        maxDistance={20}
        target={[0, 0, 0]}
      />

      {/* Lighting */}
      <ambientLight intensity={0.2} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-5, 3, -5]} intensity={0.5} />
      <pointLight position={[0, 3, 0]} intensity={0.5} color="#ffffff" />

      {/* IBL Environment */}
      {ibl.enabled && (
        <Environment
          preset="studio"
          background={false}
          blur={0.1}
        />
      )}

      {/* Main 3D Model */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <sphereGeometry args={[1, 128, 128]} />
        <PBRMaterial />
      </mesh>

      {/* Ground */}
      <ContactShadows
        position={[0, -1.5, 0]}
        opacity={0.5}
        scale={10}
        blur={2}
        far={4}
      />
      
      <Grid
        position={[0, -1.5, 0]}
        args={[20, 20]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#444444"
        sectionSize={2}
        sectionThickness={1}
        sectionColor="#666666"
        fadeDistance={25}
        fadeStrength={1}
        infiniteGrid
      />

      {/* Post Processing Effects */}
      <EffectComposer>
        {postProcessing.bloom && (
          <Bloom
            intensity={postProcessing.bloomIntensity}
            luminanceThreshold={0.9}
            luminanceSmoothing={0.9}
          />
        )}
        
        {postProcessing.dof && (
          <DepthOfField
            focusDistance={postProcessing.dofFocusDistance}
            focalLength={postProcessing.dofAperture}
            bokehScale={2}
          />
        )}
        
        {postProcessing.chromaticAberration && (
          <ChromaticAberration offset={[0.002, 0.002]} />
        )}
        
        {postProcessing.vignette && (
          <Vignette eskil={false} offset={0.1} darkness={0.5} />
        )}
        
        {postProcessing.ssao && (
          <SSAO
            samples={31}
            radius={5}
            intensity={30}
            luminanceInfluence={0.6}
          />
        )}
      </EffectComposer>

      {/* Ray Tracing Indicator */}
      {rayTracingEnabled && (
        <mesh position={[0, 2.5, 0]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial color="#00ff00" />
        </mesh>
      )}
    </>
  )
}
