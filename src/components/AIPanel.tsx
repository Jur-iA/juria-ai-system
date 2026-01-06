import { useState } from 'react'
import './AIPanel.css'

export function AIPanel() {
  const [textPrompt, setTextPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [upscaleProgress, setUpscaleProgress] = useState(0)

  const handleTextToTexture = async () => {
    if (!textPrompt.trim()) return
    
    setIsGenerating(true)
    // Simulate AI generation
    setTimeout(() => {
      setIsGenerating(false)
      alert(`Generating texture for: "${textPrompt}"`)
    }, 2000)
  }

  const handleUpscale = async () => {
    setUpscaleProgress(0)
    const interval = setInterval(() => {
      setUpscaleProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 10
      })
    }, 200)
  }

  return (
    <div className="ai-panel">
      <h2 className="panel-title">🤖 AI Tools</h2>

      <div className="ai-section">
        <h3>Text-to-Texture Generation</h3>
        <p className="ai-description">
          Describe the texture you want and AI will generate it for you
        </p>
        
        <textarea
          className="ai-textarea"
          placeholder="e.g., 'blue dragon leather with golden scales and weathered surface'"
          value={textPrompt}
          onChange={(e) => setTextPrompt(e.target.value)}
          rows={4}
        />

        <button 
          className="ai-btn-generate"
          onClick={handleTextToTexture}
          disabled={isGenerating || !textPrompt.trim()}
        >
          {isGenerating ? (
            <>
              <span className="spinner" />
              Generating...
            </>
          ) : (
            <>
              ✨ Generate Texture
            </>
          )}
        </button>

        <div className="ai-presets">
          <h4>Quick Presets:</h4>
          <div className="preset-buttons">
            <button onClick={() => setTextPrompt('rusty metal with scratches')}>
              🔩 Rusty Metal
            </button>
            <button onClick={() => setTextPrompt('worn leather with stitching')}>
              🧥 Worn Leather
            </button>
            <button onClick={() => setTextPrompt('polished marble with veins')}>
              💎 Marble
            </button>
            <button onClick={() => setTextPrompt('weathered wood planks')}>
              🪵 Wood
            </button>
          </div>
        </div>
      </div>

      <div className="divider" />

      <div className="ai-section">
        <h3>AI Texture Upscaling</h3>
        <p className="ai-description">
          Enhance texture resolution from 512px to 2K/4K using AI
        </p>

        <div className="upscale-options">
          <label className="radio-label">
            <input type="radio" name="upscale" defaultChecked />
            <span>2K (2048x2048)</span>
          </label>
          <label className="radio-label">
            <input type="radio" name="upscale" />
            <span>4K (4096x4096)</span>
          </label>
        </div>

        <button className="ai-btn-upscale" onClick={handleUpscale}>
          🚀 Upscale Texture
        </button>

        {upscaleProgress > 0 && (
          <div className="progress-container">
            <div className="progress-bar" style={{ width: `${upscaleProgress}%` }} />
            <span className="progress-text">{upscaleProgress}%</span>
          </div>
        )}
      </div>

      <div className="divider" />

      <div className="ai-section">
        <h3>Procedural Generation</h3>
        <p className="ai-description">
          Generate textures using procedural algorithms
        </p>

        <div className="procedural-buttons">
          <button className="procedural-btn">
            <span className="procedural-icon">🌊</span>
            <span>Perlin Noise</span>
          </button>
          <button className="procedural-btn">
            <span className="procedural-icon">🔲</span>
            <span>Voronoi</span>
          </button>
          <button className="procedural-btn">
            <span className="procedural-icon">🌀</span>
            <span>Fractal</span>
          </button>
          <button className="procedural-btn">
            <span className="procedural-icon">🎲</span>
            <span>Random</span>
          </button>
        </div>
      </div>

      <div className="divider" />

      <div className="ai-section">
        <h3>Smart Material Detection</h3>
        <p className="ai-description">
          AI analyzes your model and suggests optimal materials
        </p>

        <button className="ai-btn-analyze">
          🔍 Analyze Model
        </button>

        <div className="ai-suggestions">
          <div className="suggestion-item">
            <div className="suggestion-icon">✓</div>
            <div className="suggestion-text">
              <strong>Detected:</strong> Organic surface
              <br />
              <small>Suggested: Skin/Leather material</small>
            </div>
          </div>
          <div className="suggestion-item">
            <div className="suggestion-icon">✓</div>
            <div className="suggestion-text">
              <strong>Detected:</strong> Hard edges
              <br />
              <small>Suggested: Metal/Plastic material</small>
            </div>
          </div>
        </div>
      </div>

      <div className="divider" />

      <div className="ai-section">
        <h3>Batch Processing</h3>
        <button className="ai-btn-batch">
          ⚡ Process All Textures
        </button>
      </div>
    </div>
  )
}
