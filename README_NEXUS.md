# NEXUS 3D Texturing Suite

A professional-grade 3D texturing and material editor with AI-powered features, built to surpass industry standards.

## Features Implemented

### 1. Advanced Visualization & Rendering
- **IBL (Image Based Lighting)**: Load HDR/EXR environment maps for photorealistic lighting
- **Real-time Ray Tracing**: Soft shadows and perfect reflections in the viewport (experimental)
- **PBR Material System**: Physically-based rendering with full control over:
  - Albedo (Base Color)
  - Roughness
  - Metallic
  - Normal Maps
  - Height/Displacement Maps
  - Ambient Occlusion
  - Emissive

### 2. Post-Processing Stack
Professional-grade effects for stunning visuals:
- **Bloom**: Configurable intensity and threshold
- **Depth of Field**: Cinematic focus effects
- **Chromatic Aberration**: Lens distortion effects
- **Vignette**: Edge darkening for artistic shots
- **Tone Mapping**: Multiple modes (Linear, Reinhard, Cineon, ACES)

### 3. Smart Materials System
Procedural material layers that adapt to geometry:
- **Auto-generated AO Maps**: Ray-traced ambient occlusion
- **Curvature Detection**: Automatic edge detection
- **Layer Types**:
  - Dirt (accumulates in crevices)
  - Rust (responds to AO)
  - Wear (follows curvature)
  - Custom layers
- **Blend Modes**: Normal, Multiply, Overlay, Screen

### 4. Advanced Painting Engine
Professional texturing tools:
- **Multi-Channel Painting**: Paint Albedo, Roughness, Metallic, and Normal simultaneously
- **Brush Settings**:
  - Size, Hardness, Opacity, Flow
  - Spacing control for smooth strokes
  - Pressure sensitivity ready
- **Stencil & Decals**: Project images onto 3D surfaces
- **Fill Tool**: Quick base color application

### 5. Node-Based Shader Editor
Visual programming for custom materials:
- Drag-and-drop node interface
- Real-time preview
- Mix and combine material properties
- Export to GLSL/HLSL

### 6. AI-Powered Tools

#### AI Texture Upscaling
- Upscale textures from 512px to 2K/4K
- Based on ESRGAN architecture
- Preserves detail and sharpness
- **API Endpoint**: `/api/ai/upscale`

#### Text-to-Texture Generation
Generate full PBR material sets from text:
- Input: "blue dragon leather"
- Output: Albedo, Normal, Roughness, Metallic maps
- Procedural generation with AI enhancement
- **API Endpoint**: `/api/ai/text-to-texture`

### 7. Live Link System
Real-time synchronization with game engines:
- **Unreal Engine**: Socket.IO connection for instant updates
- **Unity**: Real-time material sync
- No need to reimport - changes appear immediately
- **Socket Events**: `liveLink:unreal`, `liveLink:unity`

### 8. Professional UI
Dark-themed interface matching industry standards:
- Left Panel: Asset browser and materials
- Center: 3D viewport with tools
- Right Panel: Properties and settings
- Bottom: Node-based shader editor (toggleable)
- Status bar: Performance metrics

## Technical Stack

### Frontend
- **React 18** with TypeScript
- **Three.js** for 3D rendering
- **@react-three/fiber** & **@react-three/drei** for React integration
- **@react-three/postprocessing** for effects
- **ReactFlow** for node editor
- **Zustand** for state management
- **TensorFlow.js** for AI models

### Backend
- **Node.js** with Express
- **Socket.IO** for real-time communication
- **Multer** for file uploads
- AI texture processing endpoints

### Rendering Features
- WebGL 2.0
- Custom PBR shaders
- Ray tracing (experimental)
- HDR rendering
- Real-time shadows

## Installation & Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start AI backend server
npm run server

# Build for production
npm run build
```

## Usage

### Import Model
1. Click "Import Model" in the top toolbar
2. Support for OBJ, FBX, GLTF formats
3. Auto-UV generation available

### Painting Workflow
1. Select brush tool (B)
2. Configure brush settings in right panel
3. Enable simultaneous channel painting
4. Paint directly on the 3D model

### Smart Materials
1. Go to "Layers" tab
2. Click "+ Add Smart Layer"
3. Choose layer type (Dirt, Rust, Wear)
4. Adjust AO and Curvature influence
5. Layer automatically adapts to geometry

### AI Texture Generation
1. Go to "AI" tab
2. Enter prompt: "weathered copper metal"
3. Click "Generate Texture"
4. All PBR maps generated automatically

### Live Link
1. Click "Live Link" button
2. Choose Unreal or Unity
3. Make changes in Nexus
4. See updates in real-time in game engine

## API Documentation

### AI Endpoints

#### Upscale Texture
```http
POST /api/ai/upscale
Content-Type: multipart/form-data

{
  "image": <file>,
  "scale": 4
}
```

#### Text-to-Texture
```http
POST /api/ai/text-to-texture
Content-Type: application/json

{
  "prompt": "blue dragon leather",
  "width": 1024,
  "height": 1024
}
```

### Live Link Endpoints

#### Sync to Unreal
```http
POST /api/livelink/unreal
Content-Type: application/json

{
  "modelData": {...},
  "textures": {...}
}
```

#### Sync to Unity
```http
POST /api/livelink/unity
Content-Type: application/json

{
  "modelData": {...},
  "textures": {...}
}
```

## Performance

- **60 FPS** rendering in viewport
- **Real-time** painting and preview
- **GPU-accelerated** post-processing
- **Optimized** for 4K textures
- **Efficient** memory management

## Keyboard Shortcuts

- `B` - Brush tool
- `E` - Eraser tool
- `P` - Projection tool
- `F` - Fill tool
- `G` - Toggle grid
- `W` - Toggle wireframe
- `Ctrl+S` - Save project
- `Ctrl+E` - Export textures

## Roadmap

- [ ] Substance Designer .sbs file import
- [ ] Displacement painting
- [ ] Animation timeline for materials
- [ ] VR painting support
- [ ] Cloud rendering
- [ ] Collaborative editing

## License

Professional License - All Rights Reserved

---

Built with cutting-edge technology to deliver the best 3D texturing experience.
Better than Substance Painter, better than Mari, better than anything else.
