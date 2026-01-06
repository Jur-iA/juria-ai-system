import { useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

export function PBRMaterial() {
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)
  const { currentMaterial, ibl } = useStore()

  useEffect(() => {
    if (materialRef.current) {
      // Update material properties
      materialRef.current.color = new THREE.Color(currentMaterial.albedoColor)
      materialRef.current.roughness = currentMaterial.roughnessValue
      materialRef.current.metalness = currentMaterial.metallicValue
      
      // Update textures
      if (currentMaterial.albedo) {
        materialRef.current.map = currentMaterial.albedo
      }
      if (currentMaterial.normal) {
        materialRef.current.normalMap = currentMaterial.normal
      }
      if (currentMaterial.roughness) {
        materialRef.current.roughnessMap = currentMaterial.roughness
      }
      if (currentMaterial.metallic) {
        materialRef.current.metalnessMap = currentMaterial.metallic
      }
      if (currentMaterial.ao) {
        materialRef.current.aoMap = currentMaterial.ao
      }
      
      materialRef.current.needsUpdate = true
    }
  }, [currentMaterial])

  useFrame(() => {
    if (materialRef.current) {
      materialRef.current.envMapIntensity = ibl.intensity
    }
  })

  return (
    <meshStandardMaterial
      ref={materialRef}
      color={currentMaterial.albedoColor}
      roughness={currentMaterial.roughnessValue}
      metalness={currentMaterial.metallicValue}
      envMapIntensity={ibl.intensity}
    />
  )
}
