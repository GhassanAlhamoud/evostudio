import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';

interface GeneNodeData {
  geneType: 'continuous' | 'discrete' | 'binary' | 'permutation' | 'categorical';
  name: string;
  min?: number;
  max?: number;
  options?: string[];
}

export default function GeneNode({ data, id }: NodeProps) {
  const [nodeData, setNodeData] = useState<GeneNodeData>(data as unknown as GeneNodeData);

  const updateData = (key: keyof GeneNodeData, value: any) => {
    setNodeData(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Card className="min-w-[250px] bg-slate-900 border-emerald-500/50 shadow-lg shadow-emerald-500/20">
      <div className="p-3 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <span className="text-lg">🧬</span>
          </div>
          <div className="flex-1">
            <Input
              value={nodeData.name}
              onChange={(e) => updateData('name', e.target.value)}
              className="font-semibold bg-slate-800 border-slate-700 text-white h-8"
              placeholder="Gene name"
            />
          </div>
        </div>

        <div>
          <Label className="text-xs text-slate-400">Gene Type</Label>
          <Select
            value={nodeData.geneType}
            onValueChange={(value) => updateData('geneType', value)}
          >
            <SelectTrigger className="bg-slate-800 border-slate-700 text-white h-8 mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="continuous">Continuous (Float)</SelectItem>
              <SelectItem value="discrete">Discrete (Integer)</SelectItem>
              <SelectItem value="binary">Binary (0/1)</SelectItem>
              <SelectItem value="permutation">Permutation</SelectItem>
              <SelectItem value="categorical">Categorical</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {(nodeData.geneType === 'continuous' || nodeData.geneType === 'discrete') && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs text-slate-400">Min</Label>
              <Input
                type="number"
                value={nodeData.min ?? 0}
                onChange={(e) => updateData('min', parseFloat(e.target.value))}
                className="bg-slate-800 border-slate-700 text-white h-8 mt-1"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400">Max</Label>
              <Input
                type="number"
                value={nodeData.max ?? 100}
                onChange={(e) => updateData('max', parseFloat(e.target.value))}
                className="bg-slate-800 border-slate-700 text-white h-8 mt-1"
              />
            </div>
          </div>
        )}

        {nodeData.geneType === 'categorical' && (
          <div>
            <Label className="text-xs text-slate-400">Options (comma-separated)</Label>
            <Input
              value={(nodeData.options || []).join(', ')}
              onChange={(e) => updateData('options', e.target.value.split(',').map(s => s.trim()))}
              className="bg-slate-800 border-slate-700 text-white h-8 mt-1"
              placeholder="Option1, Option2, Option3"
            />
          </div>
        )}

        <div className="text-xs text-slate-500 pt-1 border-t border-slate-800">
          ID: {String(id)}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-emerald-500 border-2 border-slate-900"
      />
    </Card>
  );
}
