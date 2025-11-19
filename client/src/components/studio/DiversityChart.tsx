import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface DiversityData {
  generation: number;
  diversity: number;
}

interface DiversityChartProps {
  data: DiversityData[];
  isRunning?: boolean;
}

export default function DiversityChart({ data, isRunning = false }: DiversityChartProps) {
  return (
    <Card className="bg-slate-900/50 border-slate-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          Population Diversity
          {isRunning && (
            <span className="inline-block w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
          )}
        </CardTitle>
        <CardDescription>
          Genetic diversity indicates exploration vs. exploitation balance
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="generation"
                stroke="#94a3b8"
                label={{ value: 'Generation', position: 'insideBottom', offset: -5, fill: '#94a3b8' }}
              />
              <YAxis
                stroke="#94a3b8"
                label={{ value: 'Diversity', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '0.5rem',
                  color: '#f1f5f9'
                }}
              />
              <Area
                type="monotone"
                dataKey="diversity"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[200px] flex items-center justify-center text-slate-500">
            No data yet. Start an optimization run to track diversity.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
