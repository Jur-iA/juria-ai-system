import { useState } from 'react';
import { Viewport3D } from './components/Viewport3D';
import { PropertiesPanel } from './components/PropertiesPanel';
import { ShaderNodeEditor } from './components/ShaderNodeEditor';
import {
  Brush,
  Eraser,
  Move,
  Grid3x3,
  Eye,
  Download,
  Upload,
  Play,
  Settings,
  Layers,
  Palette,
  Box,
} from 'lucide-react';
import { useAppStore } from './stores/useAppStore';

export default function App() {
  const [showNodeEditor, setShowNodeEditor] = useState(false);
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const {
    selectedTool,
    setSelectedTool,
    toggleGrid,
    toggleWireframe,
    viewMode,
    setViewMode,
  } = useAppStore();

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#1a1a1a',
        color: '#e0e0e0',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Top Toolbar */}
      <div
        style={{
          height: '48px',
          background: '#2a2a2a',
          borderBottom: '1px solid #3a3a3a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#ff6b35' }}>
            NEXUS 3D Texturing Suite
          </h1>
          <div style={{ display: 'flex', gap: '4px' }}>
            <ToolButton icon={<Upload size={18} />} label="Import Model" />
            <ToolButton icon={<Download size={18} />} label="Export" />
            <ToolButton icon={<Play size={18} />} label="Live Link" />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setShowNodeEditor(!showNodeEditor)}
            style={{
              padding: '6px 12px',
              background: showNodeEditor ? '#ff6b35' : '#333',
              border: '1px solid #444',
              color: 'white',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Settings size={16} />
            Shader Graph
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Sidebar - Asset Browser */}
        {showLeftPanel && (
          <div
            style={{
              width: '280px',
              background: '#252525',
              borderRight: '1px solid #3a3a3a',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ padding: '16px', borderBottom: '1px solid #3a3a3a' }}>
              <h3 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: 600 }}>
                ASSETS & MATERIALS
              </h3>
              <input
                type="text"
                placeholder="Search assets..."
                style={{
                  width: '100%',
                  padding: '8px',
                  background: '#1a1a1a',
                  border: '1px solid #3a3a3a',
                  color: 'white',
                  borderRadius: '4px',
                  fontSize: '12px',
                }}
              />
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
              <AssetCard name="Metal Rough" thumbnail="#8b8b8b" />
              <AssetCard name="Leather" thumbnail="#8b4513" />
              <AssetCard name="Dragon Scales" thumbnail="#4a5d23" />
              <AssetCard name="Rusted Iron" thumbnail="#a0522d" />
              <AssetCard name="Polished Gold" thumbnail="#ffd700" />
            </div>
          </div>
        )}

        {/* Center - Viewport */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Toolbar */}
          <div
            style={{
              height: '52px',
              background: '#252525',
              borderBottom: '1px solid #3a3a3a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 12px',
            }}
          >
            <div style={{ display: 'flex', gap: '4px' }}>
              <IconButton
                icon={<Brush size={18} />}
                active={selectedTool === 'brush'}
                onClick={() => setSelectedTool('brush')}
                tooltip="Brush (B)"
              />
              <IconButton
                icon={<Eraser size={18} />}
                active={selectedTool === 'eraser'}
                onClick={() => setSelectedTool('eraser')}
                tooltip="Eraser (E)"
              />
              <IconButton
                icon={<Move size={18} />}
                active={selectedTool === 'projection'}
                onClick={() => setSelectedTool('projection')}
                tooltip="Projection (P)"
              />
              <IconButton
                icon={<Palette size={18} />}
                active={selectedTool === 'fill'}
                onClick={() => setSelectedTool('fill')}
                tooltip="Fill (F)"
              />

              <div style={{ width: '1px', background: '#444', margin: '0 8px' }} />

              <IconButton icon={<Grid3x3 size={18} />} onClick={toggleGrid} tooltip="Toggle Grid" />
              <IconButton icon={<Box size={18} />} onClick={toggleWireframe} tooltip="Wireframe" />
            </div>

            <div style={{ display: 'flex', gap: '4px' }}>
              {(['textured', 'albedo', 'roughness', 'metallic', 'normal', 'ao'] as const).map(
                (mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    style={{
                      padding: '6px 12px',
                      background: viewMode === mode ? '#ff6b35' : '#333',
                      border: '1px solid #444',
                      color: 'white',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '11px',
                      textTransform: 'uppercase',
                    }}
                  >
                    {mode}
                  </button>
                )
              )}
            </div>
          </div>

          {/* 3D Viewport */}
          <div style={{ flex: 1, position: 'relative' }}>
            <Viewport3D />

            {/* Bottom Shader Editor */}
            {showNodeEditor && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: '40%',
                  background: '#1e1e1e',
                  borderTop: '1px solid #3a3a3a',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    padding: '8px 16px',
                    background: '#252525',
                    borderBottom: '1px solid #3a3a3a',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: '13px', fontWeight: 600 }}>
                    NODE-BASED SHADER EDITOR
                  </h3>
                  <button
                    onClick={() => setShowNodeEditor(false)}
                    style={{
                      padding: '4px 8px',
                      background: 'transparent',
                      border: '1px solid #444',
                      color: '#aaa',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '11px',
                    }}
                  >
                    Close
                  </button>
                </div>
                <div style={{ flex: 1 }}>
                  <ShaderNodeEditor />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        <PropertiesPanel />
      </div>

      {/* Bottom Status Bar */}
      <div
        style={{
          height: '28px',
          background: '#252525',
          borderTop: '1px solid #3a3a3a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          fontSize: '11px',
          color: '#888',
        }}
      >
        <div>Ready | Vertices: 124,532 | Faces: 248,064</div>
        <div>FPS: 60 | GPU: NVIDIA RTX Simulation</div>
      </div>
    </div>
  );
}

function ToolButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button
      style={{
        padding: '6px 12px',
        background: '#333',
        border: '1px solid #444',
        color: '#e0e0e0',
        borderRadius: '4px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '12px',
      }}
      title={label}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function IconButton({
  icon,
  active,
  onClick,
  tooltip,
}: {
  icon: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  tooltip?: string;
}) {
  return (
    <button
      onClick={onClick}
      title={tooltip}
      style={{
        padding: '8px',
        background: active ? '#ff6b35' : '#333',
        border: '1px solid #444',
        color: 'white',
        borderRadius: '4px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {icon}
    </button>
  );
}

function AssetCard({ name, thumbnail }: { name: string; thumbnail: string }) {
  return (
    <div
      style={{
        marginBottom: '12px',
        background: '#1a1a1a',
        border: '1px solid #3a3a3a',
        borderRadius: '6px',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'border-color 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#ff6b35';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#3a3a3a';
      }}
    >
      <div
        style={{
          width: '100%',
          height: '120px',
          background: thumbnail,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Layers size={32} color="#ffffff50" />
      </div>
      <div style={{ padding: '8px', fontSize: '12px', fontWeight: 500 }}>{name}</div>
    </div>
  );
}
