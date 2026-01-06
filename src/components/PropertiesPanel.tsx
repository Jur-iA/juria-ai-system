import { useAppStore } from '../stores/useAppStore';
import { useState } from 'react';
import { Sliders, Paintbrush, Layers, Sparkles, Upload } from 'lucide-react';

export function PropertiesPanel() {
  const {
    brushSettings,
    updateBrushSettings,
    renderSettings,
    updateRenderSettings,
    postProcessing,
    updatePostProcessing,
    currentMaterial,
    addMaterialLayer,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'brush' | 'render' | 'post' | 'layers' | 'ai'>('brush');

  return (
    <div style={{
      width: '320px',
      background: '#2a2a2a',
      color: '#e0e0e0',
      padding: '16px',
      overflowY: 'auto',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '13px',
    }}>
      <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', borderBottom: '1px solid #444' }}>
        {[
          { id: 'brush', icon: <Paintbrush size={16} />, label: 'Brush' },
          { id: 'render', icon: <Sliders size={16} />, label: 'Render' },
          { id: 'post', icon: <Sparkles size={16} />, label: 'Post-FX' },
          { id: 'layers', icon: <Layers size={16} />, label: 'Layers' },
          { id: 'ai', icon: <Upload size={16} />, label: 'AI' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              flex: 1,
              padding: '8px',
              background: activeTab === tab.id ? '#ff6b35' : 'transparent',
              border: 'none',
              color: activeTab === tab.id ? 'white' : '#999',
              cursor: 'pointer',
              borderBottom: activeTab === tab.id ? '2px solid #ff6b35' : '2px solid transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              fontSize: '12px',
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'brush' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Brush Settings</h3>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', color: '#aaa' }}>Size</label>
            <input
              type="range"
              min="1"
              max="200"
              value={brushSettings.size}
              onChange={(e) => updateBrushSettings({ size: Number(e.target.value) })}
              style={{ width: '100%' }}
            />
            <span style={{ fontSize: '11px', color: '#666' }}>{brushSettings.size}px</span>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', color: '#aaa' }}>Hardness</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={brushSettings.hardness}
              onChange={(e) => updateBrushSettings({ hardness: Number(e.target.value) })}
              style={{ width: '100%' }}
            />
            <span style={{ fontSize: '11px', color: '#666' }}>{(brushSettings.hardness * 100).toFixed(0)}%</span>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', color: '#aaa' }}>Opacity</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={brushSettings.opacity}
              onChange={(e) => updateBrushSettings({ opacity: Number(e.target.value) })}
              style={{ width: '100%' }}
            />
            <span style={{ fontSize: '11px', color: '#666' }}>{(brushSettings.opacity * 100).toFixed(0)}%</span>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', color: '#aaa' }}>Flow</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={brushSettings.flow}
              onChange={(e) => updateBrushSettings({ flow: Number(e.target.value) })}
              style={{ width: '100%' }}
            />
            <span style={{ fontSize: '11px', color: '#666' }}>{(brushSettings.flow * 100).toFixed(0)}%</span>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: '#aaa', fontWeight: 600 }}>
              Paint Channels Simultaneously
            </label>
            {(['albedo', 'roughness', 'metallic', 'normal'] as const).map((channel) => (
              <label key={channel} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <input
                  type="checkbox"
                  checked={brushSettings.simultaneousChannels.includes(channel)}
                  onChange={(e) => {
                    const channels = e.target.checked
                      ? [...brushSettings.simultaneousChannels, channel]
                      : brushSettings.simultaneousChannels.filter((c) => c !== channel);
                    updateBrushSettings({ simultaneousChannels: channels });
                  }}
                />
                <span style={{ textTransform: 'capitalize' }}>{channel}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'render' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Render Settings</h3>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={renderSettings.iblEnabled}
              onChange={(e) => updateRenderSettings({ iblEnabled: e.target.checked })}
            />
            <span>Enable IBL (Image Based Lighting)</span>
          </label>

          {renderSettings.iblEnabled && (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', color: '#aaa' }}>IBL Intensity</label>
                <input
                  type="range"
                  min="0"
                  max="3"
                  step="0.1"
                  value={renderSettings.iblIntensity}
                  onChange={(e) => updateRenderSettings({ iblIntensity: Number(e.target.value) })}
                  style={{ width: '100%' }}
                />
                <span style={{ fontSize: '11px', color: '#666' }}>{renderSettings.iblIntensity.toFixed(1)}</span>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '4px', color: '#aaa' }}>IBL Rotation</label>
                <input
                  type="range"
                  min="0"
                  max={Math.PI * 2}
                  step="0.1"
                  value={renderSettings.iblRotation}
                  onChange={(e) => updateRenderSettings({ iblRotation: Number(e.target.value) })}
                  style={{ width: '100%' }}
                />
                <span style={{ fontSize: '11px', color: '#666' }}>{(renderSettings.iblRotation * 180 / Math.PI).toFixed(0)}°</span>
              </div>
            </>
          )}

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={renderSettings.rayTracingEnabled}
              onChange={(e) => updateRenderSettings({ rayTracingEnabled: e.target.checked })}
            />
            <span>Enable Ray Tracing (Experimental)</span>
          </label>

          {renderSettings.rayTracingEnabled && (
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#aaa' }}>Ray Samples</label>
              <input
                type="range"
                min="1"
                max="16"
                step="1"
                value={renderSettings.rayTracingSamples}
                onChange={(e) => updateRenderSettings({ rayTracingSamples: Number(e.target.value) })}
                style={{ width: '100%' }}
              />
              <span style={{ fontSize: '11px', color: '#666' }}>{renderSettings.rayTracingSamples} samples</span>
            </div>
          )}

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={renderSettings.shadowsEnabled}
              onChange={(e) => updateRenderSettings({ shadowsEnabled: e.target.checked })}
            />
            <span>Enable Shadows</span>
          </label>
        </div>
      )}

      {activeTab === 'post' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Post-Processing</h3>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={postProcessing.bloomEnabled}
              onChange={(e) => updatePostProcessing({ bloomEnabled: e.target.checked })}
            />
            <span>Bloom</span>
          </label>

          {postProcessing.bloomEnabled && (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', color: '#aaa' }}>Intensity</label>
                <input
                  type="range"
                  min="0"
                  max="3"
                  step="0.1"
                  value={postProcessing.bloomIntensity}
                  onChange={(e) => updatePostProcessing({ bloomIntensity: Number(e.target.value) })}
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', color: '#aaa' }}>Threshold</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={postProcessing.bloomThreshold}
                  onChange={(e) => updatePostProcessing({ bloomThreshold: Number(e.target.value) })}
                  style={{ width: '100%' }}
                />
              </div>
            </>
          )}

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={postProcessing.dofEnabled}
              onChange={(e) => updatePostProcessing({ dofEnabled: e.target.checked })}
            />
            <span>Depth of Field</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={postProcessing.chromaticAberrationEnabled}
              onChange={(e) => updatePostProcessing({ chromaticAberrationEnabled: e.target.checked })}
            />
            <span>Chromatic Aberration</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={postProcessing.vignetteEnabled}
              onChange={(e) => updatePostProcessing({ vignetteEnabled: e.target.checked })}
            />
            <span>Vignette</span>
          </label>
        </div>
      )}

      {activeTab === 'layers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Smart Material Layers</h3>

          <button
            onClick={() => {
              addMaterialLayer({
                id: `layer-${Date.now()}`,
                name: 'Dirt Layer',
                type: 'dirt',
                opacity: 0.5,
                blendMode: 'multiply',
                maskIntensity: 1.0,
                aoInfluence: 0.8,
                curvatureInfluence: 0.3,
              });
            }}
            style={{
              padding: '8px 16px',
              background: '#ff6b35',
              border: 'none',
              color: 'white',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            + Add Smart Layer
          </button>

          {currentMaterial?.layers.map((layer) => (
            <div
              key={layer.id}
              style={{
                padding: '12px',
                background: '#333',
                borderRadius: '4px',
                border: '1px solid #444',
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: '8px' }}>{layer.name}</div>
              <div style={{ fontSize: '11px', color: '#aaa' }}>Type: {layer.type}</div>
              <div style={{ fontSize: '11px', color: '#aaa' }}>Opacity: {(layer.opacity * 100).toFixed(0)}%</div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'ai' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>AI Tools</h3>

          <div style={{ padding: '12px', background: '#333', borderRadius: '4px' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '13px' }}>AI Texture Upscaling</h4>
            <p style={{ margin: '0 0 12px 0', fontSize: '11px', color: '#aaa' }}>
              Upscale textures from 512px to 2K or 4K using AI
            </p>
            <button
              style={{
                padding: '8px 16px',
                background: '#4ecdc4',
                border: 'none',
                color: 'white',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                width: '100%',
              }}
            >
              Upscale Current Texture
            </button>
          </div>

          <div style={{ padding: '12px', background: '#333', borderRadius: '4px' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '13px' }}>Text-to-Texture</h4>
            <input
              type="text"
              placeholder="e.g. 'blue dragon leather'"
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '8px',
                background: '#222',
                border: '1px solid #444',
                color: 'white',
                borderRadius: '4px',
                fontSize: '12px',
              }}
            />
            <button
              style={{
                padding: '8px 16px',
                background: '#a29bfe',
                border: 'none',
                color: 'white',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                width: '100%',
              }}
            >
              Generate Texture
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
