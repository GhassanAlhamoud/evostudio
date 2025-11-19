import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';

interface ConstraintNodeData {
  name: string;
  expression: string;
  type: 'inequality' | 'equality';
}

export default function ConstraintNode({ data, id }: NodeProps) {
  const [nodeData, setNodeData] = useState<ConstraintNodeData>(data as unknown as ConstraintNodeData);

  const updateData = (key: keyof ConstraintNodeData, value: any) => {
    setNodeData(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Card className="min-w-[280px] bg-slate-900 border-amber-500/50 shadow-lg shadow-amber-500/20">
      <div className="p-3 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
            <span className="text-lg">⚖️</span>
          </div>
          <div className="flex-1">
            <Input
              value={nodeData.name}
              onChange={(e) => updateData('name', e.target.value)}
              className="font-semibold bg-slate-800 border-slate-700 text-white h-8"
              placeholder="Constraint name"
            />
          </div>
        </div>

        <div>
          <Label className="text-xs text-slate-400">Type</Label>
          <Select
            value={nodeData.type}
            onValueChange={(value) => updateData('type', value)}
          >
            <SelectTrigger className="bg-slate-800 border-slate-700 text-white h-8 mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="inequality">Inequality (≤ or ≥)</SelectItem>
              <SelectItem value="equality">Equality (=)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs text-slate-400">Expression</Label>
          <Textarea
            value={nodeData.expression}
            onChange={(e) => updateData('expression', e.target.value)}
            className="bg-slate-800 border-slate-700 text-white mt-1 font-mono text-xs"
            placeholder="e.g., x1 + x2 <= 100"
            rows={3}
          />
        </div>

        <div className="text-xs text-slate-500 pt-1 border-t border-slate-800">
          ID: {String(id)}
        </div>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-amber-500 border-2 border-slate-900"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-amber-500 border-2 border-slate-900"
      />
    </Card>
  );
}
