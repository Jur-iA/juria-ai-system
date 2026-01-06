import { useStore } from '../store/useStore'
import './TexturePanel.css'

export function TexturePanel() {
  const { brushSettings, updateBrush } = useStore()

  return (
    <div className="texture-panel">
      <h2 className="panel-title">Texture Painting</h2>

      <div className="property-group">
        <h3>Brush Size</h3>
        <input
          type="range"
          min="1"
          max="200"
          value={brushSettings.size}
          onChange={(e) => updateBrush({ size: parseInt(e.target.value) })}
          className="slider"
        />
        <span className="slider-value">{brushSettings.size}px</span>
      </div>

      <div className="property-group">
        <h3>Opacity</h3>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={brushSettings.opacity}
          onChange={(e) => updateBrush({ opacity: parseFloat(e.target.value) })}
          className="slider"
        />
        <span className="slider-value">{(brushSettings.opacity * 100).toFixed(0)}%</span>
      </div>

      <div className="property-group">
        <h3>Hardness</h3>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={brushSettings.hardness}
          onChange={(e) => updateBrush({ hardness: parseFloat(e.target.value) })}
          className="slider"
        />
        <span className="slider-value">{(brushSettings.hardness * 100).toFixed(0)}%</span>
      </div>

      <div className="property-group">
        <h3>Flow</h3>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={brushSettings.flow}
          onChange={(e) => updateBrush({ flow: parseFloat(e.target.value) })}
          className="slider"
        />
        <span className="slider-value">{(brushSettings.flow * 100).toFixed(0)}%</span>
      </div>

      <div className="divider" />

      <h3>Brush Mode</h3>
      <div className="mode-buttons">
        <button
          className={`mode-btn ${brushSettings.mode === 'paint' ? 'active' : ''}`}
          onClick={() => updateBrush({ mode: 'paint' })}
        >
          🖌️ Paint
        </button>
        <button
          className={`mode-btn ${brushSettings.mode === 'erase' ? 'active' : ''}`}
          onClick={() => updateBrush({ mode: 'erase' })}
        >
          🧹 Erase
        </button>
        <button
          className={`mode-btn ${brushSettings.mode === 'smudge' ? 'active' : ''}`}
          onClick={() => updateBrush({ mode: 'smudge' })}
        >
          💨 Smudge
        </button>
      </div>

      <div className="divider" />

      <h3>Paint Channels (Multi-Channel)</h3>
      <div className="channel-checkboxes">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={brushSettings.channels.albedo}
            onChange={(e) => updateBrush({
              channels: { ...brushSettings.channels, albedo: e.target.checked }
            })}
          />
          <span>Albedo</span>
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={brushSettings.channels.roughness}
            onChange={(e) => updateBrush({
              channels: { ...brushSettings.channels, roughness: e.target.checked }
            })}
          />
          <span>Roughness</span>
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={brushSettings.channels.metallic}
            onChange={(e) => updateBrush({
              channels: { ...brushSettings.channels, metallic: e.target.checked }
            })}
          />
          <span>Metallic</span>
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={brushSettings.channels.normal}
            onChange={(e) => updateBrush({
              channels: { ...brushSettings.channels, normal: e.target.checked }
            })}
          />
          <span>Normal</span>
        </label>
      </div>

      <div className="divider" />

      <h3>Smart Materials</h3>
      <div className="smart-materials">
        <button className="smart-btn">
          <div className="smart-preview rust" />
          <span>Rust & Wear</span>
        </button>
        <button className="smart-btn">
          <div className="smart-preview dirt" />
          <span>Dirt & Grime</span>
        </button>
        <button className="smart-btn">
          <div className="smart-preview scratch" />
          <span>Scratches</span>
        </button>
        <button className="smart-btn">
          <div className="smart-preview edge" />
          <span>Edge Wear</span>
        </button>
      </div>

      <div className="divider" />

      <h3>Stencils & Decals</h3>
      <button className="btn-upload">
        📁 Load Stencil Image
      </button>
      <button className="btn-upload">
        🎯 Project Decal
      </button>

      <div className="divider" />

      <h3>UV Tools</h3>
      <button className="btn-action">
        🔧 Auto-Unwrap UV
      </button>
      <button className="btn-action">
        📐 Edit UV Layout
      </button>
    </div>
  )
}
