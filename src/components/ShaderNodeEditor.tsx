import { useCallback } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  MiniMap,
} from 'reactflow';
import 'reactflow/dist/style.css';

const initialNodes: Node[] = [
  {
    id: 'albedo',
    type: 'input',
    data: { label: 'Albedo Color' },
    position: { x: 250, y: 5 },
    style: { background: '#ff6b6b', color: 'white', border: '1px solid #c92a2a', borderRadius: '8px' },
  },
  {
    id: 'roughness',
    type: 'input',
    data: { label: 'Roughness' },
    position: { x: 250, y: 100 },
    style: { background: '#4ecdc4', color: 'white', border: '1px solid #2b8a8a', borderRadius: '8px' },
  },
  {
    id: 'metallic',
    type: 'input',
    data: { label: 'Metallic' },
    position: { x: 250, y: 195 },
    style: { background: '#95a5a6', color: 'white', border: '1px solid #7f8c8d', borderRadius: '8px' },
  },
  {
    id: 'normal',
    type: 'input',
    data: { label: 'Normal Map' },
    position: { x: 250, y: 290 },
    style: { background: '#a29bfe', color: 'white', border: '1px solid #6c5ce7', borderRadius: '8px' },
  },
  {
    id: 'mixer',
    type: 'default',
    data: { label: 'Mix Node' },
    position: { x: 500, y: 100 },
    style: { background: '#f39c12', color: 'white', border: '1px solid #d68910', borderRadius: '8px' },
  },
  {
    id: 'pbr',
    type: 'output',
    data: { label: 'PBR Material Output' },
    position: { x: 750, y: 100 },
    style: { background: '#27ae60', color: 'white', border: '1px solid #1e8449', borderRadius: '8px', fontWeight: 'bold' },
  },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: 'albedo', target: 'mixer', animated: true, style: { stroke: '#ff6b6b' } },
  { id: 'e2-3', source: 'roughness', target: 'mixer', animated: true, style: { stroke: '#4ecdc4' } },
  { id: 'e3-4', source: 'metallic', target: 'mixer', animated: true, style: { stroke: '#95a5a6' } },
  { id: 'e4-5', source: 'normal', target: 'mixer', animated: true, style: { stroke: '#a29bfe' } },
  { id: 'e5-6', source: 'mixer', target: 'pbr', animated: true, style: { stroke: '#f39c12', strokeWidth: 2 } },
];

export function ShaderNodeEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div style={{ width: '100%', height: '600px', background: '#1e1e1e', borderRadius: '8px', overflow: 'hidden' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        style={{ background: '#1e1e1e' }}
      >
        <Background color="#444" gap={16} />
        <Controls style={{ button: { background: '#333', color: 'white', border: 'none' } }} />
        <MiniMap
          nodeColor={(n) => {
            if (n.type === 'input') return '#ff6b6b';
            if (n.type === 'output') return '#27ae60';
            return '#f39c12';
          }}
          style={{ background: '#2a2a2a', border: '1px solid #444' }}
        />
      </ReactFlow>
    </div>
  );
}
