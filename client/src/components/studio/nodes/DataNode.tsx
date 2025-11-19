import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';

interface DataNodeData {
  name: string;
  columns: string[];
}

export default function DataNode({ data, id }: NodeProps) {
  const [nodeData, setNodeData] = useState<DataNodeData>(data as unknown as DataNodeData);

  const updateData = (key: keyof DataNodeData, value: any) => {
    setNodeData(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Card className="min-w-[250px] bg-slate-900 border-purple-500/50 shadow-lg shadow-purple-500/20">
      <div className="p-3 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
            <span className="text-lg">📊</span>
          </div>
          <div className="flex-1">
            <Input
              value={nodeData.name}
              onChange={(e) => updateData('name', e.target.value)}
              className="font-semibold bg-slate-800 border-slate-700 text-white h-8"
              placeholder="Data source name"
            />
          </div>
        </div>

        <div>
          <Label className="text-xs text-slate-400">Columns</Label>
          <div className="mt-1 text-xs text-slate-500">
            {nodeData.columns && nodeData.columns.length > 0 ? (
              <div className="space-y-1">
                {nodeData.columns.map((col, idx) => (
                  <div key={idx} className="bg-slate-800 px-2 py-1 rounded">
                    {col}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-slate-600 italic">No data loaded</div>
            )}
          </div>
        </div>

        <div className="text-xs text-slate-500 pt-1 border-t border-slate-800">
          ID: {String(id)}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-purple-500 border-2 border-slate-900"
      />
    </Card>
  );
}
