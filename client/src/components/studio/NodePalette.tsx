import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface NodePaletteProps {
  onNodeSelect: (type: string | null) => void;
}

const nodeTypes = [
  {
    type: 'gene',
    label: 'Gene Block',
    icon: '🧬',
    description: 'Define a decision variable',
    color: 'emerald',
  },
  {
    type: 'constraint',
    label: 'Constraint',
    icon: '⚖️',
    description: 'Add a constraint rule',
    color: 'amber',
  },
  {
    type: 'objective',
    label: 'Objective',
    icon: '🎯',
    description: 'Define fitness function',
    color: 'blue',
  },
  {
    type: 'data',
    label: 'Data Source',
    icon: '📊',
    description: 'Connect external data',
    color: 'purple',
  },
];

export default function NodePalette({ onNodeSelect }: NodePaletteProps) {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
    onNodeSelect(nodeType);
  };

  return (
    <div className="w-64 border-r border-slate-800 bg-slate-900 flex flex-col">
      <div className="p-4 border-b border-slate-800">
        <h3 className="font-semibold text-white">Node Palette</h3>
        <p className="text-xs text-slate-400 mt-1">
          Drag nodes onto the canvas
        </p>
      </div>

      <ScrollArea className="flex-1 p-3">
        <div className="space-y-2">
          {nodeTypes.map((node) => (
            <Card
              key={node.type}
              draggable
              onDragStart={(e) => onDragStart(e, node.type)}
              className={`p-3 cursor-move hover:scale-105 transition-transform bg-slate-800 border-${node.color}-500/30 hover:border-${node.color}-500/50`}
            >
              <div className="flex items-start gap-2">
                <div className={`w-8 h-8 rounded-lg bg-${node.color}-500/20 flex items-center justify-center flex-shrink-0`}>
                  <span className="text-lg">{node.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-white truncate">
                    {node.label}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {node.description}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-6 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
          <h4 className="text-xs font-semibold text-white mb-2">Quick Guide</h4>
          <ul className="text-xs text-slate-400 space-y-1">
            <li>• Drag nodes to canvas</li>
            <li>• Connect nodes by dragging handles</li>
            <li>• Click nodes to edit properties</li>
            <li>• Delete with Backspace/Delete</li>
          </ul>
        </div>
      </ScrollArea>
    </div>
  );
}
