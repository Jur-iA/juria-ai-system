import { create } from 'zustand'
import * as THREE from 'three'

interface Material {
  id: string
  name: string
  albedo: THREE.Texture | null
  normal: THREE.Texture | null
  roughness: THREE.Texture | null
  metallic: THREE.Texture | null
  ao: THREE.Texture | null
  height: THREE.Texture | null
  albedoColor: string
  roughnessValue: number
  metallicValue: number
}

interface BrushSettings {
  size: number
  opacity: number
  hardness: number
  flow: number
  mode: 'paint' | 'erase' | 'smudge'
  channels: {
    albedo: boolean
    roughness: boolean
    metallic: boolean
    normal: boolean
  }
}

interface PostProcessing {
  bloom: boolean
  bloomIntensity: number
  dof: boolean
  dofFocusDistance: number
  dofAperture: number
  chromaticAberration: boolean
  vignette: boolean
  ssao: boolean
}

interface IBLSettings {
  enabled: boolean
  intensity: number
  rotation: number
  hdrMap: string | null
}

interface Store {
  activeTab: 'materials' | 'nodes' | 'textures' | 'ai'
  setActiveTab: (tab: 'materials' | 'nodes' | 'textures' | 'ai') => void
  
  currentMaterial: Material
  updateMaterial: (updates: Partial<Material>) => void
  
  brushSettings: BrushSettings
  updateBrush: (updates: Partial<BrushSettings>) => void
  
  postProcessing: PostProcessing
  updatePostProcessing: (updates: Partial<PostProcessing>) => void
  
  ibl: IBLSettings
  updateIBL: (updates: Partial<IBLSettings>) => void
  
  activeTool: 'select' | 'paint' | 'fill' | 'stencil' | 'projection'
  setActiveTool: (tool: 'select' | 'paint' | 'fill' | 'stencil' | 'projection') => void
  
  rayTracingEnabled: boolean
  toggleRayTracing: () => void
  
  model: THREE.Object3D | null
  setModel: (model: THREE.Object3D | null) => void
}

export const useStore = create<Store>((set) => ({
  activeTab: 'materials',
  setActiveTab: (tab) => set({ activeTab: tab }),
  
  currentMaterial: {
    id: 'default',
    name: 'Default Material',
    albedo: null,
    normal: null,
    roughness: null,
    metallic: null,
    ao: null,
    height: null,
    albedoColor: '#808080',
    roughnessValue: 0.5,
    metallicValue: 0.0,
  },
  updateMaterial: (updates) => set((state) => ({
    currentMaterial: { ...state.currentMaterial, ...updates }
  })),
  
  brushSettings: {
    size: 50,
    opacity: 1.0,
    hardness: 0.8,
    flow: 1.0,
    mode: 'paint',
    channels: {
      albedo: true,
      roughness: false,
      metallic: false,
      normal: false,
    }
  },
  updateBrush: (updates) => set((state) => ({
    brushSettings: { ...state.brushSettings, ...updates }
  })),
  
  postProcessing: {
    bloom: true,
    bloomIntensity: 0.5,
    dof: false,
    dofFocusDistance: 5,
    dofAperture: 0.02,
    chromaticAberration: false,
    vignette: true,
    ssao: true,
  },
  updatePostProcessing: (updates) => set((state) => ({
    postProcessing: { ...state.postProcessing, ...updates }
  })),
  
  ibl: {
    enabled: true,
    intensity: 1.0,
    rotation: 0,
    hdrMap: null,
  },
  updateIBL: (updates) => set((state) => ({
    ibl: { ...state.ibl, ...updates }
  })),
  
  activeTool: 'select',
  setActiveTool: (tool) => set({ activeTool: tool }),
  
  rayTracingEnabled: false,
  toggleRayTracing: () => set((state) => ({ rayTracingEnabled: !state.rayTracingEnabled })),
  
  model: null,
  setModel: (model) => set({ model }),
}))
