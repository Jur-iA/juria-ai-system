import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import * as THREE from 'three';

export interface MaterialLayer {
  id: string;
  name: string;
  type: 'dirt' | 'rust' | 'wear' | 'custom';
  opacity: number;
  blendMode: 'normal' | 'multiply' | 'overlay' | 'screen';
  maskIntensity: number;
  aoInfluence: number;
  curvatureInfluence: number;
}

export interface MaterialChannel {
  name: 'albedo' | 'roughness' | 'metallic' | 'normal' | 'height' | 'ao' | 'emissive';
  texture: THREE.Texture | null;
  value: number | THREE.Color;
  enabled: boolean;
}

export interface Material {
  id: string;
  name: string;
  channels: MaterialChannel[];
  layers: MaterialLayer[];
  smartMaterialEnabled: boolean;
}

export interface BrushSettings {
  size: number;
  hardness: number;
  opacity: number;
  flow: number;
  spacing: number;
  simultaneousChannels: ('albedo' | 'roughness' | 'metallic' | 'normal')[];
  color: THREE.Color;
  roughnessValue: number;
  metallicValue: number;
}

export interface RenderSettings {
  iblEnabled: boolean;
  iblIntensity: number;
  iblRotation: number;
  hdrMap: THREE.Texture | null;
  rayTracingEnabled: boolean;
  rayTracingSamples: number;
  aoEnabled: boolean;
  aoIntensity: number;
  shadowsEnabled: boolean;
  shadowQuality: 'low' | 'medium' | 'high' | 'ultra';
}

export interface PostProcessing {
  enabled: boolean;
  dofEnabled: boolean;
  dofFocusDistance: number;
  dofAperture: number;
  chromaticAberrationEnabled: boolean;
  chromaticAberrationOffset: number;
  vignetteEnabled: boolean;
  vignetteOffset: number;
  vignetteDarkness: number;
  bloomEnabled: boolean;
  bloomIntensity: number;
  bloomThreshold: number;
  toneMapping: 'none' | 'linear' | 'reinhard' | 'cineon' | 'aces';
  exposure: number;
}

interface AppState {
  currentModel: THREE.Object3D | null;
  currentMaterial: Material | null;
  brushSettings: BrushSettings;
  renderSettings: RenderSettings;
  postProcessing: PostProcessing;
  selectedTool: 'brush' | 'eraser' | 'smudge' | 'projection' | 'fill';
  showGrid: boolean;
  showWireframe: boolean;
  viewMode: 'textured' | 'albedo' | 'roughness' | 'metallic' | 'normal' | 'ao';

  setCurrentModel: (model: THREE.Object3D | null) => void;
  setCurrentMaterial: (material: Material) => void;
  updateBrushSettings: (settings: Partial<BrushSettings>) => void;
  updateRenderSettings: (settings: Partial<RenderSettings>) => void;
  updatePostProcessing: (settings: Partial<PostProcessing>) => void;
  setSelectedTool: (tool: AppState['selectedTool']) => void;
  toggleGrid: () => void;
  toggleWireframe: () => void;
  setViewMode: (mode: AppState['viewMode']) => void;
  addMaterialLayer: (layer: MaterialLayer) => void;
  updateMaterialLayer: (id: string, updates: Partial<MaterialLayer>) => void;
  removeMaterialLayer: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  immer((set) => ({
    currentModel: null,
    currentMaterial: null,
    brushSettings: {
      size: 50,
      hardness: 0.8,
      opacity: 1.0,
      flow: 1.0,
      spacing: 0.1,
      simultaneousChannels: ['albedo'],
      color: new THREE.Color(1, 1, 1),
      roughnessValue: 0.5,
      metallicValue: 0.0,
    },
    renderSettings: {
      iblEnabled: true,
      iblIntensity: 1.0,
      iblRotation: 0,
      hdrMap: null,
      rayTracingEnabled: false,
      rayTracingSamples: 4,
      aoEnabled: true,
      aoIntensity: 1.0,
      shadowsEnabled: true,
      shadowQuality: 'high',
    },
    postProcessing: {
      enabled: true,
      dofEnabled: false,
      dofFocusDistance: 5,
      dofAperture: 0.025,
      chromaticAberrationEnabled: false,
      chromaticAberrationOffset: 0.001,
      vignetteEnabled: true,
      vignetteOffset: 0.5,
      vignetteDarkness: 0.5,
      bloomEnabled: true,
      bloomIntensity: 0.5,
      bloomThreshold: 0.8,
      toneMapping: 'aces',
      exposure: 1.0,
    },
    selectedTool: 'brush',
    showGrid: true,
    showWireframe: false,
    viewMode: 'textured',

    setCurrentModel: (model) => set({ currentModel: model }),

    setCurrentMaterial: (material) => set({ currentMaterial: material }),

    updateBrushSettings: (settings) =>
      set((state) => {
        Object.assign(state.brushSettings, settings);
      }),

    updateRenderSettings: (settings) =>
      set((state) => {
        Object.assign(state.renderSettings, settings);
      }),

    updatePostProcessing: (settings) =>
      set((state) => {
        Object.assign(state.postProcessing, settings);
      }),

    setSelectedTool: (tool) => set({ selectedTool: tool }),

    toggleGrid: () =>
      set((state) => {
        state.showGrid = !state.showGrid;
      }),

    toggleWireframe: () =>
      set((state) => {
        state.showWireframe = !state.showWireframe;
      }),

    setViewMode: (mode) => set({ viewMode: mode }),

    addMaterialLayer: (layer) =>
      set((state) => {
        if (state.currentMaterial) {
          state.currentMaterial.layers.push(layer);
        }
      }),

    updateMaterialLayer: (id, updates) =>
      set((state) => {
        if (state.currentMaterial) {
          const layer = state.currentMaterial.layers.find((l) => l.id === id);
          if (layer) {
            Object.assign(layer, updates);
          }
        }
      }),

    removeMaterialLayer: (id) =>
      set((state) => {
        if (state.currentMaterial) {
          state.currentMaterial.layers = state.currentMaterial.layers.filter(
            (l) => l.id !== id
          );
        }
      }),
  }))
);
