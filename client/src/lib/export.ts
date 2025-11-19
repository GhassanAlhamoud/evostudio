interface Solution {
  id: number;
  genome: number[];
  fitness: number;
  generation: number;
  constraintViolations?: number;
  createdAt: Date;
}

export function exportToJSON(solutions: Solution[], filename: string = 'solutions.json') {
  const dataStr = JSON.stringify(solutions, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  downloadBlob(dataBlob, filename);
}

export function exportToCSV(solutions: Solution[], filename: string = 'solutions.csv') {
  if (solutions.length === 0) {
    return;
  }

  // Determine max genome length
  const maxGenomeLength = Math.max(...solutions.map(s => s.genome.length));

  // Create header
  const geneHeaders = Array.from({ length: maxGenomeLength }, (_, i) => `gene_${i}`);
  const headers = ['id', 'fitness', 'generation', 'constraint_violations', ...geneHeaders, 'created_at'];

  // Create rows
  const rows = solutions.map(solution => {
    const geneValues = solution.genome.map(g => g.toString());
    // Pad with empty strings if genome is shorter than max
    while (geneValues.length < maxGenomeLength) {
      geneValues.push('');
    }

    return [
      solution.id,
      solution.fitness,
      solution.generation,
      solution.constraintViolations || 0,
      ...geneValues,
      solution.createdAt.toISOString(),
    ];
  });

  // Combine into CSV
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(',')),
  ].join('\n');

  const dataBlob = new Blob([csvContent], { type: 'text/csv' });
  downloadBlob(dataBlob, filename);
}

export function exportRunSummary(runData: {
  projectName: string;
  problemType: string;
  algorithmConfig: any;
  bestSolution: Solution;
  generationStats: Array<{
    generation: number;
    bestFitness: number;
    avgFitness: number;
    worstFitness: number;
    diversity: number;
  }>;
}, filename: string = 'run_summary.json') {
  const summary = {
    metadata: {
      projectName: runData.projectName,
      problemType: runData.problemType,
      exportedAt: new Date().toISOString(),
    },
    algorithmConfig: runData.algorithmConfig,
    bestSolution: runData.bestSolution,
    convergenceHistory: runData.generationStats,
    statistics: {
      totalGenerations: runData.generationStats.length,
      finalBestFitness: runData.bestSolution.fitness,
      improvementRate: calculateImprovementRate(runData.generationStats),
    },
  };

  const dataStr = JSON.stringify(summary, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  downloadBlob(dataBlob, filename);
}

function calculateImprovementRate(stats: Array<{ bestFitness: number }>): number {
  if (stats.length < 2) return 0;
  const firstFitness = stats[0]?.bestFitness || 0;
  const lastFitness = stats[stats.length - 1]?.bestFitness || 0;
  return lastFitness - firstFitness;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
