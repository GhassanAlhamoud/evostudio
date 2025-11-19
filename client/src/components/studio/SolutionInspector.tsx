import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Lock, Unlock, Upload, TrendingUp, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface Solution {
  genome: number[];
  fitness: number;
  generation: number;
  constraintViolations?: number;
}

interface SolutionInspectorProps {
  solution: Solution | null;
  onInjectSolution?: (genome: number[]) => void;
  onLockGene?: (index: number) => void;
  onUnlockGene?: (index: number) => void;
  lockedGenes?: Set<number>;
}

export default function SolutionInspector({
  solution,
  onInjectSolution,
  onLockGene,
  onUnlockGene,
  lockedGenes = new Set(),
}: SolutionInspectorProps) {
  const [customGenome, setCustomGenome] = useState<string>('');

  const handleInjectCustom = () => {
    try {
      const genome = JSON.parse(customGenome);
      if (!Array.isArray(genome)) {
        toast.error('Genome must be an array');
        return;
      }
      onInjectSolution?.(genome);
      toast.success('Custom solution injected');
      setCustomGenome('');
    } catch (error) {
      toast.error('Invalid JSON format');
    }
  };

  const handleInjectBest = () => {
    if (!solution) {
      toast.error('No solution to inject');
      return;
    }
    onInjectSolution?.(solution.genome);
    toast.success('Best solution injected into population');
  };

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            Best Solution
          </CardTitle>
          <CardDescription>Current best individual in population</CardDescription>
        </CardHeader>
        <CardContent>
          {solution ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-slate-400">Fitness</div>
                  <div className="text-2xl font-bold text-emerald-400">{solution.fitness.toFixed(4)}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Generation</div>
                  <div className="text-2xl font-bold text-blue-400">{solution.generation}</div>
                </div>
              </div>

              {solution.constraintViolations !== undefined && solution.constraintViolations > 0 && (
                <div className="flex items-center gap-2 p-2 bg-red-500/10 border border-red-500/30 rounded">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                  <span className="text-xs text-red-400">
                    {solution.constraintViolations} constraint violation{solution.constraintViolations > 1 ? 's' : ''}
                  </span>
                </div>
              )}

              <div>
                <div className="text-xs text-slate-400 mb-2">Genome ({solution.genome.length} genes)</div>
                <div className="max-h-48 overflow-y-auto bg-slate-950 p-3 rounded border border-slate-800">
                  <div className="grid grid-cols-4 gap-2">
                    {solution.genome.map((gene, index) => (
                      <div
                        key={index}
                        className="relative group"
                      >
                        <div className={`text-xs font-mono p-2 rounded ${
                          lockedGenes.has(index)
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                            : 'bg-slate-800 text-slate-300'
                        }`}>
                          <div className="text-[10px] text-slate-500 mb-1">g{index}</div>
                          <div>{typeof gene === 'number' ? gene.toFixed(3) : gene}</div>
                        </div>
                        <button
                          onClick={() => {
                            if (lockedGenes.has(index)) {
                              onUnlockGene?.(index);
                            } else {
                              onLockGene?.(index);
                            }
                          }}
                          className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          {lockedGenes.has(index) ? (
                            <Lock className="w-3 h-3 text-amber-400" />
                          ) : (
                            <Unlock className="w-3 h-3 text-slate-400" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={handleInjectBest}
              >
                <Upload className="w-4 h-4 mr-2" />
                Inject into Population
              </Button>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              No solution available yet
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white text-sm">Manual Injection</CardTitle>
          <CardDescription>Inject custom solution into population</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-xs text-slate-400">Custom Genome (JSON Array)</Label>
            <textarea
              value={customGenome}
              onChange={(e) => setCustomGenome(e.target.value)}
              placeholder='[1.5, 2.3, 0.8, ...]'
              className="w-full h-24 mt-1 bg-slate-800 border-slate-700 text-white text-xs font-mono p-2 rounded resize-none"
            />
          </div>
          <Button
            size="sm"
            className="w-full"
            onClick={handleInjectCustom}
            disabled={!customGenome.trim()}
          >
            <Upload className="w-4 h-4 mr-2" />
            Inject Custom Solution
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white text-sm">Gene Locking</CardTitle>
          <CardDescription>Locked genes: {lockedGenes.size}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-slate-400">
            Click the lock icon on any gene in the genome viewer above to lock/unlock it. Locked genes will not be modified by mutation operators.
          </div>
          {lockedGenes.size > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {Array.from(lockedGenes).map(index => (
                <Badge key={index} variant="outline" className="bg-amber-500/20 text-amber-400 border-amber-500/50">
                  g{index}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
