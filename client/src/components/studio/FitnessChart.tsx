import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface FitnessData {
  generation: number;
  best: number;
  average: number;
  worst: number;
}

interface FitnessChartProps {
  data: FitnessData[];
  isRunning?: boolean;
}

export default function FitnessChart({ data, isRunning = false }: FitnessChartProps) {
  return (
    <Card className="bg-slate-900/50 border-slate-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          Fitness Evolution
          {isRunning && (
            <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          )}
        </CardTitle>
        <CardDescription>
          Track best, average, and worst fitness across generations
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="generation"
                stroke="#94a3b8"
                label={{ value: 'Generation', position: 'insideBottom', offset: -5, fill: '#94a3b8' }}
              />
              <YAxis
                stroke="#94a3b8"
                label={{ value: 'Fitness', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '0.5rem',
                  color: '#f1f5f9'
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="best"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
                name="Best Fitness"
              />
              <Line
                type="monotone"
                dataKey="average"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
                name="Average Fitness"
              />
              <Line
                type="monotone"
                dataKey="worst"
                stroke="#ef4444"
                strokeWidth={2}
                dot={false}
                name="Worst Fitness"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-slate-500">
            No data yet. Start an optimization run to see fitness evolution.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
