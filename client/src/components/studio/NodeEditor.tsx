import { useCallback, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type Connection,
  type NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import GeneNode from './nodes/GeneNode';
import ConstraintNode from './nodes/ConstraintNode';
import ObjectiveNode from './nodes/ObjectiveNode';
import DataNode from './nodes/DataNode';
import NodePalette from './NodePalette';

const nodeTypes: NodeTypes = {
  gene: GeneNode,
  constraint: ConstraintNode,
  objective: ObjectiveNode,
  data: DataNode,
};

const initialNodes: Node[] = [
  {
    id: 'welcome',
    type: 'default',
    position: { x: 250, y: 150 },
    data: {
      label: (
        <div className="text-center">
          <div className="text-2xl mb-2">🧬</div>
          <div className="font-semibold">Welcome to Blueprint Mode</div>
          <div className="text-xs text-slate-500 mt-1">
            Drag nodes from the palette to start modeling
          </div>
        </div>
      ),
    },
  },
];

interface NodeEditorProps {
  projectId: number;
}

export default function NodeEditor({ projectId }: NodeEditorProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNodeType, setSelectedNodeType] = useState<string | null>(null);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) return;

      const position = {
        x: event.clientX - 250,
        y: event.clientY - 100,
      };

      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: getDefaultNodeData(type),
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  return (
    <div className="h-full flex">
      <NodePalette onNodeSelect={setSelectedNodeType} />
      
      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDrop={onDrop}
          onDragOver={onDragOver}
          nodeTypes={nodeTypes}
          fitView
          className="bg-slate-950"
        >
          <Background color="#334155" gap={16} />
          <Controls className="bg-slate-800 border-slate-700" />
          <MiniMap
            className="bg-slate-900 border-slate-700"
            nodeColor={(node) => {
              switch (node.type) {
                case 'gene':
                  return '#10b981';
                case 'constraint':
                  return '#f59e0b';
                case 'objective':
                  return '#3b82f6';
                case 'data':
                  return '#8b5cf6';
                default:
                  return '#64748b';
              }
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}

function getDefaultNodeData(type: string) {
  switch (type) {
    case 'gene':
      return {
        geneType: 'continuous',
        name: 'New Gene',
        min: 0,
        max: 100,
      };
    case 'constraint':
      return {
        name: 'New Constraint',
        expression: '',
        type: 'inequality',
      };
    case 'objective':
      return {
        name: 'Fitness Function',
        type: 'minimize',
        expression: '',
      };
    case 'data':
      return {
        name: 'Data Source',
        columns: [],
      };
    default:
      return {};
  }
}
