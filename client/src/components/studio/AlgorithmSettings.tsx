import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";

interface AlgorithmConfig {
  populationSize: number;
  maxGenerations: number;
  selectionMethod: string;
  crossoverMethod: string;
  mutationMethod: string;
  crossoverRate: number;
  mutationRate: number;
  elitismCount: number;
  tournamentSize: number;
}

interface AlgorithmSettingsProps {
  config: AlgorithmConfig;
  onChange: (config: AlgorithmConfig) => void;
}

export default function AlgorithmSettings({ config, onChange }: AlgorithmSettingsProps) {
  const updateConfig = (key: keyof AlgorithmConfig, value: any) => {
    onChange({ ...config, [key]: value });
  };

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white text-sm">Population Settings</CardTitle>
          <CardDescription>Configure population size and generations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-xs text-slate-400">Population Size</Label>
            <Input
              type="number"
              value={config.populationSize}
              onChange={(e) => updateConfig('populationSize', parseInt(e.target.value))}
              className="bg-slate-800 border-slate-700 text-white mt-1"
              min={10}
              max={1000}
            />
            <p className="text-xs text-slate-500 mt-1">Number of solutions per generation</p>
          </div>

          <div>
            <Label className="text-xs text-slate-400">Max Generations</Label>
            <Input
              type="number"
              value={config.maxGenerations}
              onChange={(e) => updateConfig('maxGenerations', parseInt(e.target.value))}
              className="bg-slate-800 border-slate-700 text-white mt-1"
              min={10}
              max={10000}
            />
            <p className="text-xs text-slate-500 mt-1">Maximum evolution iterations</p>
          </div>

          <div>
            <Label className="text-xs text-slate-400">Elitism Count</Label>
            <Input
              type="number"
              value={config.elitismCount}
              onChange={(e) => updateConfig('elitismCount', parseInt(e.target.value))}
              className="bg-slate-800 border-slate-700 text-white mt-1"
              min={0}
              max={config.populationSize / 2}
            />
            <p className="text-xs text-slate-500 mt-1">Best solutions preserved each generation</p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white text-sm">Genetic Operators</CardTitle>
          <CardDescription>Selection, crossover, and mutation methods</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-xs text-slate-400">Selection Method</Label>
            <Select
              value={config.selectionMethod}
              onValueChange={(value) => updateConfig('selectionMethod', value)}
            >
              <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tournament">Tournament Selection</SelectItem>
                <SelectItem value="roulette">Roulette Wheel</SelectItem>
                <SelectItem value="rank">Rank-Based</SelectItem>
                <SelectItem value="sus">Stochastic Universal Sampling</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {config.selectionMethod === 'tournament' && (
            <div>
              <Label className="text-xs text-slate-400">Tournament Size</Label>
              <Input
                type="number"
                value={config.tournamentSize}
                onChange={(e) => updateConfig('tournamentSize', parseInt(e.target.value))}
                className="bg-slate-800 border-slate-700 text-white mt-1"
                min={2}
                max={10}
              />
            </div>
          )}

          <div>
            <Label className="text-xs text-slate-400">Crossover Method</Label>
            <Select
              value={config.crossoverMethod}
              onValueChange={(value) => updateConfig('crossoverMethod', value)}
            >
              <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sbx">Simulated Binary Crossover (SBX)</SelectItem>
                <SelectItem value="blx_alpha">BLX-α</SelectItem>
                <SelectItem value="single_point">Single-Point</SelectItem>
                <SelectItem value="two_point">Two-Point</SelectItem>
                <SelectItem value="uniform">Uniform</SelectItem>
                <SelectItem value="ox">Order Crossover (OX)</SelectItem>
                <SelectItem value="pmx">Partially Mapped Crossover (PMX)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs text-slate-400">Mutation Method</Label>
            <Select
              value={config.mutationMethod}
              onValueChange={(value) => updateConfig('mutationMethod', value)}
            >
              <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gaussian">Gaussian</SelectItem>
                <SelectItem value="polynomial">Polynomial</SelectItem>
                <SelectItem value="bit_flip">Bit-Flip</SelectItem>
                <SelectItem value="swap">Swap</SelectItem>
                <SelectItem value="inversion">Inversion</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white text-sm">Operator Rates</CardTitle>
          <CardDescription>Probability of applying genetic operators</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-xs text-slate-400">Crossover Rate</Label>
              <span className="text-xs text-white font-mono">{(config.crossoverRate * 100).toFixed(0)}%</span>
            </div>
            <Slider
              value={[config.crossoverRate * 100]}
              onValueChange={([value]) => updateConfig('crossoverRate', value / 100)}
              min={0}
              max={100}
              step={5}
              className="mt-1"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-xs text-slate-400">Mutation Rate</Label>
              <span className="text-xs text-white font-mono">{(config.mutationRate * 100).toFixed(0)}%</span>
            </div>
            <Slider
              value={[config.mutationRate * 100]}
              onValueChange={([value]) => updateConfig('mutationRate', value / 100)}
              min={0}
              max={100}
              step={5}
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
