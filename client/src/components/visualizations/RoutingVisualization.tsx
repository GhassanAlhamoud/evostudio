import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Truck, MapPin, Navigation } from "lucide-react";

interface Location {
  id: number;
  x: number;
  y: number;
  demand?: number;
  name?: string;
}

interface Route {
  vehicleId: number;
  locations: number[];
  totalDistance: number;
  load: number;
}

interface RoutingVisualizationProps {
  locations: Location[];
  routes: Route[];
  depot?: Location;
}

export default function RoutingVisualization({ locations, routes, depot }: RoutingVisualizationProps) {
  const colors = [
    '#10b981', // emerald
    '#3b82f6', // blue
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5cf6', // purple
    '#ec4899', // pink
  ];

  // Calculate bounds for scaling
  const allLocs = depot ? [depot, ...locations] : locations;
  const minX = Math.min(...allLocs.map(l => l.x));
  const maxX = Math.max(...allLocs.map(l => l.x));
  const minY = Math.min(...allLocs.map(l => l.y));
  const maxY = Math.max(...allLocs.map(l => l.y));
  
  const padding = 40;
  const width = 600;
  const height = 400;
  
  const scaleX = (x: number) => padding + ((x - minX) / (maxX - minX)) * (width - 2 * padding);
  const scaleY = (y: number) => padding + ((y - minY) / (maxY - minY)) * (height - 2 * padding);

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Navigation className="w-5 h-5 text-emerald-500" />
          Vehicle Routing Solution
        </CardTitle>
        <CardDescription>
          {routes.length} vehicles serving {locations.length} locations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Map Visualization */}
          <div className="bg-slate-950 rounded-lg p-4 border border-slate-800">
            <svg width={width} height={height} className="w-full">
              {/* Draw routes */}
              {routes.map((route, routeIdx) => {
                const routeColor = colors[routeIdx % colors.length];
                const routeLocs = route.locations.map(locId => 
                  locations.find(l => l.id === locId)
                ).filter(Boolean) as Location[];
                
                if (depot) {
                  routeLocs.unshift(depot);
                  routeLocs.push(depot);
                }

                return (
                  <g key={routeIdx}>
                    {/* Route path */}
                    {routeLocs.map((loc, i) => {
                      if (i === routeLocs.length - 1) return null;
                      const nextLoc = routeLocs[i + 1]!;
                      return (
                        <line
                          key={i}
                          x1={scaleX(loc.x)}
                          y1={scaleY(loc.y)}
                          x2={scaleX(nextLoc.x)}
                          y2={scaleY(nextLoc.y)}
                          stroke={routeColor}
                          strokeWidth={2}
                          opacity={0.6}
                        />
                      );
                    })}
                  </g>
                );
              })}

              {/* Draw depot */}
              {depot && (
                <g>
                  <circle
                    cx={scaleX(depot.x)}
                    cy={scaleY(depot.y)}
                    r={8}
                    fill="#10b981"
                    stroke="#fff"
                    strokeWidth={2}
                  />
                  <text
                    x={scaleX(depot.x)}
                    y={scaleY(depot.y) - 15}
                    textAnchor="middle"
                    fill="#10b981"
                    fontSize={12}
                    fontWeight="bold"
                  >
                    DEPOT
                  </text>
                </g>
              )}

              {/* Draw locations */}
              {locations.map((loc) => (
                <g key={loc.id}>
                  <circle
                    cx={scaleX(loc.x)}
                    cy={scaleY(loc.y)}
                    r={6}
                    fill="#3b82f6"
                    stroke="#fff"
                    strokeWidth={1.5}
                  />
                  {loc.demand && (
                    <text
                      x={scaleX(loc.x)}
                      y={scaleY(loc.y) - 12}
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize={10}
                    >
                      {loc.demand}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>

          {/* Route Details */}
          <div className="space-y-2">
            <h4 className="text-xs font-medium text-slate-400">Route Details</h4>
            {routes.map((route, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-slate-800 rounded"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: colors[idx % colors.length] }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-slate-400" />
                      <span className="text-sm font-medium">Vehicle {route.vehicleId}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {route.locations.length} stops • Load: {route.load}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono text-emerald-400">
                    {route.totalDistance.toFixed(1)} km
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Statistics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-800 rounded p-3">
              <div className="text-xs text-slate-400">Total Distance</div>
              <div className="text-lg font-bold text-white">
                {routes.reduce((sum, r) => sum + r.totalDistance, 0).toFixed(1)} km
              </div>
            </div>
            <div className="bg-slate-800 rounded p-3">
              <div className="text-xs text-slate-400">Vehicles Used</div>
              <div className="text-lg font-bold text-white">{routes.length}</div>
            </div>
            <div className="bg-slate-800 rounded p-3">
              <div className="text-xs text-slate-400">Avg Load</div>
              <div className="text-lg font-bold text-white">
                {(routes.reduce((sum, r) => sum + r.load, 0) / routes.length).toFixed(0)}%
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
