import { useState, useCallback } from 'react'
import './NodeEditor.css'

interface Node {
  id: string
  type: string
  position: { x: number; y: number }
  data: any
}

export function NodeEditor() {
  const [nodes, setNodes] = useState<Node[]>([
    { id: '1', type: 'texture', position: { x: 50, y: 50 }, data: { label: 'Albedo Texture' } },
    { id: '2', type: 'color', position: { x: 50, y: 200 }, data: { label: 'Base Color', color: '#808080' } },
    { id: '3', type: 'multiply', position: { x: 300, y: 125 }, data: { label: 'Multiply' } },
    { id: '4', type: 'output', position: { x: 550, y: 125 }, data: { label: 'Material Output' } },
  ])

  const [selectedNode, setSelectedNode] = useState<string | null>(null)

  const addNode = useCallback((type: string) => {
    const newNode: Node = {
      id: Date.now().toString(),
      type,
      position: { x: 100, y: 100 },
      data: { label: type.charAt(0).toUpperCase() + type.slice(1) }
    }
    setNodes([...nodes, newNode])
  }, [nodes])

  return (
    <div className="node-editor">
      <h2 className="panel-title">Node-Based Shader Editor</h2>
      
      <div className="node-toolbar">
        <button className="node-btn" onClick={() => addNode('texture')}>
          🖼️ Texture
        </button>
        <button className="node-btn" onClick={() => addNode('color')}>
          🎨 Color
        </button>
        <button className="node-btn" onClick={() => addNode('multiply')}>
          ✖️ Multiply
        </button>
        <button className="node-btn" onClick={() => addNode('add')}>
          ➕ Add
        </button>
        <button className="node-btn" onClick={() => addNode('mix')}>
          🔀 Mix
        </button>
        <button className="node-btn" onClick={() => addNode('normal')}>
          📐 Normal Map
        </button>
      </div>

      <div className="node-canvas">
        <svg className="node-connections">
          <line x1="150" y1="80" x2="300" y2="140" stroke="#667eea" strokeWidth="2" />
          <line x1="150" y1="230" x2="300" y2="160" stroke="#667eea" strokeWidth="2" />
          <line x1="400" y1="150" x2="550" y2="150" stroke="#667eea" strokeWidth="2" />
        </svg>

        {nodes.map((node) => (
          <div
            key={node.id}
            className={`node ${selectedNode === node.id ? 'selected' : ''}`}
            style={{
              left: node.position.x,
              top: node.position.y,
            }}
            onClick={() => setSelectedNode(node.id)}
          >
            <div className="node-header">
              <span className="node-title">{node.data.label}</span>
            </div>
            <div className="node-body">
              {node.type === 'texture' && (
                <>
                  <div className="node-socket input">Input</div>
                  <div className="node-preview">
                    <div className="texture-preview" />
                  </div>
                  <div className="node-socket output">RGB</div>
                  <div className="node-socket output">Alpha</div>
                </>
              )}
              {node.type === 'color' && (
                <>
                  <div className="node-color-picker">
                    <input type="color" defaultValue={node.data.color} />
                  </div>
                  <div className="node-socket output">Color</div>
                </>
              )}
              {node.type === 'multiply' && (
                <>
                  <div className="node-socket input">A</div>
                  <div className="node-socket input">B</div>
                  <div className="node-socket output">Result</div>
                </>
              )}
              {node.type === 'output' && (
                <>
                  <div className="node-socket input">Albedo</div>
                  <div className="node-socket input">Normal</div>
                  <div className="node-socket input">Roughness</div>
                  <div className="node-socket input">Metallic</div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="node-info">
        <h3>Node Graph</h3>
        <p>Connect nodes to create complex materials</p>
        <ul>
          <li>Drag nodes to reposition</li>
          <li>Click sockets to create connections</li>
          <li>Right-click to delete nodes</li>
        </ul>
      </div>
    </div>
  )
}
