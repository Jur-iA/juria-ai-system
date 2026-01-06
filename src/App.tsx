import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Viewport3D } from './components/Viewport3D'
import { Toolbar } from './components/Toolbar'
import { MaterialEditor } from './components/MaterialEditor'
import { NodeEditor } from './components/NodeEditor'
import { TexturePanel } from './components/TexturePanel'
import { AIPanel } from './components/AIPanel'
import { useStore } from './store/useStore'
import './App.css'

function App() {
  const { activeTab } = useStore()

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🎨 3D Texture Studio Pro</h1>
        <div className="header-actions">
          <button className="btn-primary">New Project</button>
          <button className="btn-secondary">Import Model</button>
          <button className="btn-secondary">Export</button>
        </div>
      </header>

      <div className="main-layout">
        <aside className="left-panel">
          <Toolbar />
        </aside>

        <main className="viewport-container">
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 0, 5], fov: 50 }}
            gl={{ 
              antialias: true, 
              alpha: false,
              powerPreference: 'high-performance'
            }}
          >
            <Viewport3D />
          </Canvas>
          
          <div className="viewport-overlay">
            <div className="viewport-stats">
              <span>FPS: 60</span>
              <span>Tris: 12.5K</span>
              <span>Draw Calls: 8</span>
            </div>
          </div>
        </main>

        <aside className="right-panel">
          {activeTab === 'materials' && <MaterialEditor />}
          {activeTab === 'nodes' && <NodeEditor />}
          {activeTab === 'textures' && <TexturePanel />}
          {activeTab === 'ai' && <AIPanel />}
        </aside>
      </div>

      <footer className="app-footer">
        <div className="footer-info">
          <span>Ready</span>
          <span>|</span>
          <span>Model: Sphere.obj</span>
          <span>|</span>
          <span>Resolution: 2048x2048</span>
        </div>
      </footer>
    </div>
  )
}

export default App
