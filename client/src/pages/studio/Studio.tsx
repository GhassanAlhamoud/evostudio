import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { useParams, useLocation } from "wouter";
import { Loader2, Play, Pause, Square, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import DataUpload from "@/components/studio/DataUpload";
import FitnessChart from "@/components/studio/FitnessChart";
import DiversityChart from "@/components/studio/DiversityChart";

type ViewMode = 'blueprint' | 'live';

export default function Studio() {
  const { projectId } = useParams();
  const [, setLocation] = useLocation();
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>('blueprint');
  const [runStatus, setRunStatus] = useState<'idle' | 'running' | 'paused'>('idle');
  const [fitnessData, setFitnessData] = useState<Array<{ generation: number; best: number; average: number; worst: number }>>([]);
  const [diversityData, setDiversityData] = useState<Array<{ generation: number; diversity: number }>>([]);

  const { data: project, isLoading: projectLoading } = trpc.projects.get.useQuery(
    { projectId: Number(projectId) },
    { enabled: isAuthenticated && !!projectId }
  );

  if (authLoading || projectLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-950 text-white">
        <h1 className="text-4xl font-bold">{APP_TITLE}</h1>
        <p className="text-slate-400">Please sign in to access the studio</p>
        <Button asChild>
          <a href={getLoginUrl()}>Sign In</a>
        </Button>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-950 text-white">
        <h1 className="text-2xl font-bold">Project Not Found</h1>
        <Button onClick={() => setLocation('/projects')}>
          <ChevronLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Button>
      </div>
    );
  }

  const handleRun = () => {
    setRunStatus('running');
    setViewMode('live');
    toast.success('Optimization started');
    
    // Simulate optimization with demo data
    simulateOptimization();
  };

  const simulateOptimization = () => {
    let generation = 0;
    const interval = setInterval(() => {
      if (generation >= 50) {
        clearInterval(interval);
        setRunStatus('idle');
        toast.success('Optimization completed');
        return;
      }

      generation++;
      
      // Generate realistic fitness data
      const best = 100 - Math.log(generation + 1) * 15 + Math.random() * 2;
      const average = best - 10 - Math.random() * 5;
      const worst = average - 15 - Math.random() * 5;
      
      setFitnessData(prev => [...prev, {
        generation,
        best,
        average,
        worst
      }]);

      // Generate diversity data (decreases over time)
      const diversity = Math.max(0.1, 1 - (generation / 60) + Math.random() * 0.1);
      setDiversityData(prev => [...prev, {
        generation,
        diversity
      }]);
    }, 200);
  };

  const handlePause = () => {
    setRunStatus('paused');
    toast.info('Optimization paused');
  };

  const handleStop = () => {
    setRunStatus('idle');
    toast.info('Optimization stopped');
  };

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-white">
      {/* Top Bar */}
      <header className="h-14 border-b border-slate-800 flex items-center px-4 gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation('/projects')}
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Projects
        </Button>
        
        <div className="flex-1">
          <h1 className="text-lg font-semibold">{project.name}</h1>
          <p className="text-xs text-slate-400">{project.problemType || 'General Optimization'}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode(viewMode === 'blueprint' ? 'live' : 'blueprint')}
          >
            {viewMode === 'blueprint' ? 'Blueprint Mode' : 'Live Studio Mode'}
          </Button>

          {runStatus === 'idle' && (
            <Button size="sm" onClick={handleRun}>
              <Play className="w-4 h-4 mr-2" />
              Run
            </Button>
          )}
          {runStatus === 'running' && (
            <Button size="sm" variant="outline" onClick={handlePause}>
              <Pause className="w-4 h-4 mr-2" />
              Pause
            </Button>
          )}
          {runStatus === 'paused' && (
            <>
              <Button size="sm" onClick={() => setRunStatus('running')}>
                <Play className="w-4 h-4 mr-2" />
                Resume
              </Button>
              <Button size="sm" variant="outline" onClick={handleStop}>
                <Square className="w-4 h-4 mr-2" />
                Stop
              </Button>
            </>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel: Assets & Data */}
        <aside className="w-64 border-r border-slate-800 bg-slate-900 p-4 overflow-y-auto">
          <h2 className="text-sm font-semibold mb-4 text-slate-400">PROJECT EXPLORER</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-medium mb-2 text-slate-500">Templates</h3>
              <div className="space-y-1">
                <div className="text-sm p-2 rounded hover:bg-slate-800 cursor-pointer">
                  Vehicle Routing
                </div>
                <div className="text-sm p-2 rounded hover:bg-slate-800 cursor-pointer">
                  Portfolio Optimizer
                </div>
                <div className="text-sm p-2 rounded hover:bg-slate-800 cursor-pointer">
                  Job Scheduling
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-medium mb-2 text-slate-500">Data Sources</h3>
              <Button variant="outline" size="sm" className="w-full">
                Upload CSV/Excel
              </Button>
            </div>

            <div>
              <h3 className="text-xs font-medium mb-2 text-slate-500">Saved Runs</h3>
              <div className="text-xs text-slate-600">No runs yet</div>
            </div>

            <div>
              <h3 className="text-xs font-medium mb-2 text-slate-500">Data Sources</h3>
              <DataUpload
                onDataLoaded={(data, columns) => {
                  console.log('Loaded data:', data.length, 'rows,', columns.length, 'columns');
                  toast.success(`Loaded ${data.length} rows`);
                }}
              />
            </div>
          </div>
        </aside>

        {/* Center Canvas */}
        <main className="flex-1 bg-slate-950 relative">
          {viewMode === 'blueprint' ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="text-6xl mb-4">🧬</div>
                <h2 className="text-2xl font-bold">Blueprint Mode</h2>
                <p className="text-slate-400 max-w-md">
                  Define your optimization problem using visual gene blocks and constraints.
                  Drag and drop components to build your solution structure.
                </p>
                <div className="pt-4">
                  <Button onClick={handleRun}>
                    <Play className="w-4 h-4 mr-2" />
                    Start Optimization
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full overflow-y-auto p-6 space-y-6">
              <FitnessChart data={fitnessData} isRunning={runStatus === 'running'} />
              <DiversityChart data={diversityData} isRunning={runStatus === 'running'} />
              
              {fitnessData.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📊</div>
                  <h2 className="text-2xl font-bold">Live Studio Mode</h2>
                  <p className="text-slate-400 max-w-md mx-auto mt-2">
                    Watch your optimization in real-time. Visualizations will appear here
                    as the genetic algorithm evolves solutions.
                  </p>
                  {runStatus === 'running' && (
                    <div className="flex items-center justify-center gap-2 text-emerald-500 mt-4">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Optimizing...</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Right Panel: Inspector */}
        <aside className="w-80 border-l border-slate-800 bg-slate-900 p-4 overflow-y-auto">
          <h2 className="text-sm font-semibold mb-4 text-slate-400">INSPECTOR</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-medium mb-3 text-slate-500">Algorithm Settings</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400">Population Size</label>
                  <input
                    type="number"
                    className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm"
                    defaultValue={100}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Max Generations</label>
                  <input
                    type="number"
                    className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm"
                    defaultValue={500}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Mutation Rate</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    defaultValue={0.1}
                    className="w-full mt-1"
                  />
                  <div className="text-xs text-slate-500 mt-1">0.1</div>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Crossover Rate</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    defaultValue={0.8}
                    className="w-full mt-1"
                  />
                  <div className="text-xs text-slate-500 mt-1">0.8</div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-medium mb-3 text-slate-500">Surrogate Modeling</h3>
              <div className="flex items-center gap-2 mb-2">
                <input type="checkbox" id="surrogate" className="rounded" />
                <label htmlFor="surrogate" className="text-sm">Enable AI Acceleration</label>
              </div>
              <p className="text-xs text-slate-600">
                Use surrogate models for ~100x speedup on expensive fitness evaluations
              </p>
            </div>

            <div>
              <h3 className="text-xs font-medium mb-3 text-slate-500">Constraints</h3>
              <div className="text-xs text-slate-600">No constraints defined</div>
              <Button variant="outline" size="sm" className="w-full mt-2">
                Add Constraint
              </Button>
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Rail: Telemetry */}
      <footer className="h-48 border-t border-slate-800 bg-slate-900 p-4">
        <h2 className="text-sm font-semibold mb-3 text-slate-400">TELEMETRY</h2>
        <div className="grid grid-cols-4 gap-4 h-32">
          <div className="bg-slate-800 rounded p-3">
            <div className="text-xs text-slate-500 mb-1">Best Fitness</div>
            <div className="text-2xl font-bold text-emerald-500">--</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <div className="text-xs text-slate-500 mb-1">Generation</div>
            <div className="text-2xl font-bold">0 / 500</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <div className="text-xs text-slate-500 mb-1">Diversity</div>
            <div className="text-2xl font-bold text-blue-500">--</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <div className="text-xs text-slate-500 mb-1">Evals/sec</div>
            <div className="text-2xl font-bold">--</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
