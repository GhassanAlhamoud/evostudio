import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, AlertTriangle } from "lucide-react";

interface Task {
  id: number;
  name: string;
  machine: number;
  startTime: number;
  duration: number;
  deadline?: number;
}

interface SchedulingVisualizationProps {
  tasks: Task[];
  machines: number;
  makespan: number;
}

export default function SchedulingVisualization({ tasks, machines, makespan }: SchedulingVisualizationProps) {
  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];
  
  const timeScale = 600 / makespan; // Scale to fit in 600px width
  const machineHeight = 40;
  const machineGap = 10;

  // Group tasks by machine
  const tasksByMachine: Task[][] = Array.from({ length: machines }, () => []);
  tasks.forEach(task => {
    if (task.machine >= 0 && task.machine < machines) {
      tasksByMachine[task.machine]?.push(task);
    }
  });

  // Calculate utilization
  const totalWorkTime = tasks.reduce((sum, task) => sum + task.duration, 0);
  const utilization = (totalWorkTime / (makespan * machines)) * 100;

  // Check for deadline violations
  const violations = tasks.filter(task => 
    task.deadline && (task.startTime + task.duration) > task.deadline
  );

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-emerald-500" />
          Job Shop Scheduling
        </CardTitle>
        <CardDescription>
          {tasks.length} tasks scheduled across {machines} machines
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-800 rounded p-4">
              <div className="text-xs text-slate-400 mb-1">Makespan</div>
              <div className="text-2xl font-bold text-emerald-400">
                {makespan.toFixed(1)} hrs
              </div>
            </div>
            <div className="bg-slate-800 rounded p-4">
              <div className="text-xs text-slate-400 mb-1">Utilization</div>
              <div className="text-2xl font-bold text-blue-400">
                {utilization.toFixed(1)}%
              </div>
            </div>
            <div className="bg-slate-800 rounded p-4">
              <div className="text-xs text-slate-400 mb-1">Violations</div>
              <div className={`text-2xl font-bold ${violations.length > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {violations.length}
              </div>
            </div>
          </div>

          {violations.length > 0 && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span className="text-xs text-red-400">
                {violations.length} task{violations.length > 1 ? 's' : ''} missed deadline{violations.length > 1 ? 's' : ''}
              </span>
            </div>
          )}

          {/* Gantt Chart */}
          <div>
            <h4 className="text-xs font-medium text-slate-400 mb-3">Gantt Chart</h4>
            <div className="bg-slate-950 rounded-lg p-4 border border-slate-800 overflow-x-auto">
              <svg
                width={Math.max(650, makespan * timeScale + 50)}
                height={machines * (machineHeight + machineGap) + 40}
              >
                {/* Time axis */}
                <line
                  x1={40}
                  y1={20}
                  x2={makespan * timeScale + 40}
                  y2={20}
                  stroke="#475569"
                  strokeWidth={1}
                />
                {Array.from({ length: Math.ceil(makespan / 10) + 1 }, (_, i) => i * 10).map(time => (
                  <g key={time}>
                    <line
                      x1={40 + time * timeScale}
                      y1={15}
                      x2={40 + time * timeScale}
                      y2={25}
                      stroke="#475569"
                      strokeWidth={1}
                    />
                    <text
                      x={40 + time * timeScale}
                      y={12}
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize={10}
                    >
                      {time}
                    </text>
                  </g>
                ))}

                {/* Machines and tasks */}
                {tasksByMachine.map((machineTasks, machineIdx) => {
                  const y = 40 + machineIdx * (machineHeight + machineGap);
                  
                  return (
                    <g key={machineIdx}>
                      {/* Machine label */}
                      <text
                        x={10}
                        y={y + machineHeight / 2 + 4}
                        fill="#94a3b8"
                        fontSize={12}
                        fontWeight="bold"
                      >
                        M{machineIdx + 1}
                      </text>

                      {/* Machine timeline */}
                      <rect
                        x={40}
                        y={y}
                        width={makespan * timeScale}
                        height={machineHeight}
                        fill="#1e293b"
                        stroke="#334155"
                        strokeWidth={1}
                      />

                      {/* Tasks */}
                      {machineTasks.map((task, taskIdx) => {
                        const x = 40 + task.startTime * timeScale;
                        const width = task.duration * timeScale;
                        const isViolated = task.deadline && (task.startTime + task.duration) > task.deadline;
                        
                        return (
                          <g key={task.id}>
                            <rect
                              x={x}
                              y={y + 4}
                              width={width}
                              height={machineHeight - 8}
                              fill={isViolated ? '#ef4444' : colors[task.id % colors.length]}
                              stroke="#fff"
                              strokeWidth={1}
                              opacity={0.9}
                              rx={2}
                            />
                            <text
                              x={x + width / 2}
                              y={y + machineHeight / 2 + 4}
                              textAnchor="middle"
                              fill="#fff"
                              fontSize={10}
                              fontWeight="bold"
                            >
                              {task.name || `T${task.id}`}
                            </text>
                            {task.deadline && (
                              <line
                                x1={40 + task.deadline * timeScale}
                                y1={y}
                                x2={40 + task.deadline * timeScale}
                                y2={y + machineHeight}
                                stroke={isViolated ? '#ef4444' : '#f59e0b'}
                                strokeWidth={2}
                                strokeDasharray="4 2"
                              />
                            )}
                          </g>
                        );
                      })}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Task List */}
          <div>
            <h4 className="text-xs font-medium text-slate-400 mb-3">Task Details</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {tasks.map((task) => {
                const isViolated = task.deadline && (task.startTime + task.duration) > task.deadline;
                return (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between p-3 rounded ${
                      isViolated ? 'bg-red-500/10 border border-red-500/30' : 'bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded"
                        style={{ backgroundColor: isViolated ? '#ef4444' : colors[task.id % colors.length] }}
                      />
                      <div>
                        <div className="text-sm font-medium">{task.name || `Task ${task.id}`}</div>
                        <div className="text-xs text-slate-400">
                          Machine {task.machine + 1} • {task.startTime.toFixed(1)} - {(task.startTime + task.duration).toFixed(1)} hrs
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-mono">{task.duration.toFixed(1)} hrs</div>
                      {task.deadline && (
                        <div className={`text-xs ${isViolated ? 'text-red-400' : 'text-amber-400'}`}>
                          Due: {task.deadline.toFixed(1)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
