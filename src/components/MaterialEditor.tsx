import { useStore } from '../store/useStore'
import './MaterialEditor.css'

export function MaterialEditor() {
  const { currentMaterial, updateMaterial, postProcessing, updatePostProcessing, ibl, updateIBL, rayTracingEnabled, toggleRayTracing } = useStore()

  return (
    <div className="material-editor">
      <h2 className="panel-title">Material Properties</h2>

      <div className="property-group">
        <h3>Base Color</h3>
        <div className="color-picker-row">
          <input
            type="color"
            value={currentMaterial.albedoColor}
            onChange={(e) => updateMaterial({ albedoColor: e.target.value })}
            className="color-input"
          />
          <span className="color-value">{currentMaterial.albedoColor}</span>
        </div>
      </div>

      <div className="property-group">
        <h3>Roughness</h3>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={currentMaterial.roughnessValue}
          onChange={(e) => updateMaterial({ roughnessValue: parseFloat(e.target.value) })}
          className="slider"
        />
        <span className="slider-value">{currentMaterial.roughnessValue.toFixed(2)}</span>
      </div>

      <div className="property-group">
        <h3>Metallic</h3>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={currentMaterial.metallicValue}
          onChange={(e) => updateMaterial({ metallicValue: parseFloat(e.target.value) })}
          className="slider"
        />
        <span className="slider-value">{currentMaterial.metallicValue.toFixed(2)}</span>
      </div>

      <div className="divider" />

      <h2 className="panel-title">IBL Settings</h2>

      <div className="property-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={ibl.enabled}
            onChange={(e) => updateIBL({ enabled: e.target.checked })}
          />
          <span>Enable IBL</span>
        </label>
      </div>

      <div className="property-group">
        <h3>IBL Intensity</h3>
        <input
          type="range"
          min="0"
          max="3"
          step="0.1"
          value={ibl.intensity}
          onChange={(e) => updateIBL({ intensity: parseFloat(e.target.value) })}
          className="slider"
          disabled={!ibl.enabled}
        />
        <span className="slider-value">{ibl.intensity.toFixed(1)}</span>
      </div>

      <div className="property-group">
        <h3>Environment Rotation</h3>
        <input
          type="range"
          min="0"
          max="360"
          step="1"
          value={ibl.rotation}
          onChange={(e) => updateIBL({ rotation: parseFloat(e.target.value) })}
          className="slider"
          disabled={!ibl.enabled}
        />
        <span className="slider-value">{ibl.rotation}°</span>
      </div>

      <button className="btn-upload">
        📁 Load HDR Environment
      </button>

      <div className="divider" />

      <h2 className="panel-title">Post Processing</h2>

      <div className="property-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={postProcessing.bloom}
            onChange={(e) => updatePostProcessing({ bloom: e.target.checked })}
          />
          <span>Bloom</span>
        </label>
        {postProcessing.bloom && (
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={postProcessing.bloomIntensity}
            onChange={(e) => updatePostProcessing({ bloomIntensity: parseFloat(e.target.value) })}
            className="slider"
          />
        )}
      </div>

      <div className="property-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={postProcessing.dof}
            onChange={(e) => updatePostProcessing({ dof: e.target.checked })}
          />
          <span>Depth of Field</span>
        </label>
      </div>

      <div className="property-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={postProcessing.chromaticAberration}
            onChange={(e) => updatePostProcessing({ chromaticAberration: e.target.checked })}
          />
          <span>Chromatic Aberration</span>
        </label>
      </div>

      <div className="property-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={postProcessing.vignette}
            onChange={(e) => updatePostProcessing({ vignette: e.target.checked })}
          />
          <span>Vignette</span>
        </label>
      </div>

      <div className="property-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={postProcessing.ssao}
            onChange={(e) => updatePostProcessing({ ssao: e.target.checked })}
          />
          <span>SSAO (Ambient Occlusion)</span>
        </label>
      </div>

      <div className="divider" />

      <h2 className="panel-title">Advanced Rendering</h2>

      <div className="property-group">
        <button 
          className={`btn-raytracing ${rayTracingEnabled ? 'active' : ''}`}
          onClick={toggleRayTracing}
        >
          {rayTracingEnabled ? '✓ Ray Tracing ON' : 'Ray Tracing OFF'}
        </button>
        <p className="hint">Enable real-time ray tracing for perfect reflections</p>
      </div>
    </div>
  )
}
