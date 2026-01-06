import { useStore } from '../store/useStore'
import './Toolbar.css'

export function Toolbar() {
  const { activeTool, setActiveTool, activeTab, setActiveTab } = useStore()

  const tools = [
    { id: 'select', icon: '🖱️', label: 'Select' },
    { id: 'paint', icon: '🖌️', label: 'Paint' },
    { id: 'fill', icon: '🪣', label: 'Fill' },
    { id: 'stencil', icon: '📐', label: 'Stencil' },
    { id: 'projection', icon: '📽️', label: 'Project' },
  ]

  const tabs = [
    { id: 'materials', icon: '🎨', label: 'Materials' },
    { id: 'nodes', icon: '🔗', label: 'Nodes' },
    { id: 'textures', icon: '🖼️', label: 'Textures' },
    { id: 'ai', icon: '🤖', label: 'AI Tools' },
  ]

  return (
    <div className="toolbar">
      <div className="toolbar-section">
        <div className="toolbar-label">Tools</div>
        {tools.map((tool) => (
          <button
            key={tool.id}
            className={`toolbar-btn ${activeTool === tool.id ? 'active' : ''}`}
            onClick={() => setActiveTool(tool.id as any)}
            title={tool.label}
          >
            <span className="toolbar-icon">{tool.icon}</span>
          </button>
        ))}
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-section">
        <div className="toolbar-label">Panels</div>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`toolbar-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id as any)}
            title={tab.label}
          >
            <span className="toolbar-icon">{tab.icon}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
