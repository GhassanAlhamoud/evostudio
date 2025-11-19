import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, PieChart, DollarSign } from "lucide-react";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface Asset {
  symbol: string;
  weight: number;
  expectedReturn: number;
  risk: number;
}

interface Portfolio {
  assets: Asset[];
  totalReturn: number;
  totalRisk: number;
  sharpeRatio: number;
}

interface PortfolioVisualizationProps {
  portfolio: Portfolio;
  efficientFrontier?: Array<{ risk: number; return: number }>;
}

export default function PortfolioVisualization({ portfolio, efficientFrontier }: PortfolioVisualizationProps) {
  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-500" />
          Portfolio Optimization
        </CardTitle>
        <CardDescription>
          Optimized asset allocation with {portfolio.assets.length} assets
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-800 rounded p-4">
              <div className="text-xs text-slate-400 mb-1">Expected Return</div>
              <div className="text-2xl font-bold text-emerald-400">
                {(portfolio.totalReturn * 100).toFixed(2)}%
              </div>
            </div>
            <div className="bg-slate-800 rounded p-4">
              <div className="text-xs text-slate-400 mb-1">Portfolio Risk</div>
              <div className="text-2xl font-bold text-amber-400">
                {(portfolio.totalRisk * 100).toFixed(2)}%
              </div>
            </div>
            <div className="bg-slate-800 rounded p-4">
              <div className="text-xs text-slate-400 mb-1">Sharpe Ratio</div>
              <div className="text-2xl font-bold text-blue-400">
                {portfolio.sharpeRatio.toFixed(3)}
              </div>
            </div>
          </div>

          {/* Efficient Frontier Chart */}
          {efficientFrontier && efficientFrontier.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-slate-400 mb-3">Efficient Frontier</h4>
              <div className="bg-slate-950 rounded-lg p-4 border border-slate-800">
                <ResponsiveContainer width="100%" height={250}>
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis
                      type="number"
                      dataKey="risk"
                      name="Risk"
                      label={{ value: 'Risk (%)', position: 'insideBottom', offset: -5, fill: '#94a3b8' }}
                      stroke="#94a3b8"
                      tickFormatter={(value) => `${(value * 100).toFixed(1)}`}
                    />
                    <YAxis
                      type="number"
                      dataKey="return"
                      name="Return"
                      label={{ value: 'Return (%)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
                      stroke="#94a3b8"
                      tickFormatter={(value) => `${(value * 100).toFixed(1)}`}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '6px' }}
                      labelStyle={{ color: '#94a3b8' }}
                      formatter={(value: any) => `${(value * 100).toFixed(2)}%`}
                    />
                    <Scatter data={efficientFrontier} fill="#3b82f6" opacity={0.6} />
                    <Scatter
                      data={[{ risk: portfolio.totalRisk, return: portfolio.totalReturn }]}
                      fill="#10b981"
                      shape="star"
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Asset Allocation */}
          <div>
            <h4 className="text-xs font-medium text-slate-400 mb-3">Asset Allocation</h4>
            <div className="space-y-2">
              {portfolio.assets
                .filter(asset => asset.weight > 0.001) // Filter out negligible weights
                .sort((a, b) => b.weight - a.weight)
                .map((asset, idx) => (
                  <div key={asset.symbol} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: colors[idx % colors.length] }}
                        />
                        <span className="font-medium text-white">{asset.symbol}</span>
                      </div>
                      <span className="font-mono text-slate-300">{(asset.weight * 100).toFixed(2)}%</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span>Return: {(asset.expectedReturn * 100).toFixed(2)}%</span>
                      <span>Risk: {(asset.risk * 100).toFixed(2)}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${asset.weight * 100}%`,
                          backgroundColor: colors[idx % colors.length],
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Pie Chart Representation */}
          <div>
            <h4 className="text-xs font-medium text-slate-400 mb-3">Portfolio Composition</h4>
            <div className="flex items-center justify-center">
              <svg width={200} height={200} viewBox="0 0 200 200">
                {portfolio.assets
                  .filter(asset => asset.weight > 0.001)
                  .reduce((acc, asset, idx) => {
                    const startAngle = acc.currentAngle;
                    const angle = asset.weight * 360;
                    const endAngle = startAngle + angle;
                    const largeArcFlag = angle > 180 ? 1 : 0;

                    const startX = 100 + 80 * Math.cos((startAngle * Math.PI) / 180);
                    const startY = 100 + 80 * Math.sin((startAngle * Math.PI) / 180);
                    const endX = 100 + 80 * Math.cos((endAngle * Math.PI) / 180);
                    const endY = 100 + 80 * Math.sin((endAngle * Math.PI) / 180);

                    const pathData = [
                      `M 100 100`,
                      `L ${startX} ${startY}`,
                      `A 80 80 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                      `Z`,
                    ].join(' ');

                    acc.paths.push(
                      <path
                        key={asset.symbol}
                        d={pathData}
                        fill={colors[idx % colors.length]}
                        stroke="#1e293b"
                        strokeWidth={2}
                      />
                    );

                    acc.currentAngle = endAngle;
                    return acc;
                  }, { paths: [] as React.ReactElement[], currentAngle: -90 }).paths}
              </svg>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
