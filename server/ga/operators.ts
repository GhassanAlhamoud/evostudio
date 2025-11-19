import { Individual, Population, Gene, AlgorithmConfig } from './types';

/**
 * Selection Operators
 */

export function tournamentSelection(
  population: Population,
  tournamentSize: number = 3
): Individual {
  const tournament: Individual[] = [];
  for (let i = 0; i < tournamentSize; i++) {
    const randomIndex = Math.floor(Math.random() * population.length);
    tournament.push(population[randomIndex]!);
  }
  return tournament.reduce((best, current) => 
    current.fitness > best.fitness ? current : best
  );
}

export function rouletteSelection(population: Population): Individual {
  const totalFitness = population.reduce((sum, ind) => sum + Math.max(0, ind.fitness), 0);
  let random = Math.random() * totalFitness;
  
  for (const individual of population) {
    random -= Math.max(0, individual.fitness);
    if (random <= 0) {
      return individual;
    }
  }
  return population[population.length - 1]!;
}

export function rankSelection(population: Population): Individual {
  const sorted = [...population].sort((a, b) => a.fitness - b.fitness);
  const totalRank = (sorted.length * (sorted.length + 1)) / 2;
  let random = Math.random() * totalRank;
  
  for (let i = 0; i < sorted.length; i++) {
    random -= (i + 1);
    if (random <= 0) {
      return sorted[i]!;
    }
  }
  return sorted[sorted.length - 1]!;
}

/**
 * Crossover Operators
 */

// Simulated Binary Crossover (SBX) for continuous genes
export function sbxCrossover(
  parent1: number[],
  parent2: number[],
  eta: number = 20
): [number[], number[]] {
  const offspring1 = [...parent1];
  const offspring2 = [...parent2];
  
  for (let i = 0; i < parent1.length; i++) {
    if (Math.random() < 0.5) {
      const p1 = parent1[i]!;
      const p2 = parent2[i]!;
      
      const u = Math.random();
      const beta = u <= 0.5
        ? Math.pow(2 * u, 1 / (eta + 1))
        : Math.pow(1 / (2 * (1 - u)), 1 / (eta + 1));
      
      offspring1[i] = 0.5 * ((1 + beta) * p1 + (1 - beta) * p2);
      offspring2[i] = 0.5 * ((1 - beta) * p1 + (1 + beta) * p2);
    }
  }
  
  return [offspring1, offspring2];
}

// Blend Crossover (BLX-α) for continuous genes
export function blxCrossover(
  parent1: number[],
  parent2: number[],
  alpha: number = 0.5
): [number[], number[]] {
  const offspring1 = [...parent1];
  const offspring2 = [...parent2];
  
  for (let i = 0; i < parent1.length; i++) {
    const p1 = parent1[i]!;
    const p2 = parent2[i]!;
    const min = Math.min(p1, p2);
    const max = Math.max(p1, p2);
    const range = max - min;
    
    offspring1[i] = min - alpha * range + Math.random() * (range + 2 * alpha * range);
    offspring2[i] = min - alpha * range + Math.random() * (range + 2 * alpha * range);
  }
  
  return [offspring1, offspring2];
}

// Single-point crossover for discrete/binary genes
export function singlePointCrossover<T>(
  parent1: T[],
  parent2: T[]
): [T[], T[]] {
  const point = Math.floor(Math.random() * parent1.length);
  const offspring1 = [...parent1.slice(0, point), ...parent2.slice(point)];
  const offspring2 = [...parent2.slice(0, point), ...parent1.slice(point)];
  return [offspring1, offspring2];
}

// Two-point crossover
export function twoPointCrossover<T>(
  parent1: T[],
  parent2: T[]
): [T[], T[]] {
  const point1 = Math.floor(Math.random() * parent1.length);
  const point2 = Math.floor(Math.random() * parent1.length);
  const [start, end] = point1 < point2 ? [point1, point2] : [point2, point1];
  
  const offspring1 = [
    ...parent1.slice(0, start),
    ...parent2.slice(start, end),
    ...parent1.slice(end)
  ];
  const offspring2 = [
    ...parent2.slice(0, start),
    ...parent1.slice(start, end),
    ...parent2.slice(end)
  ];
  
  return [offspring1, offspring2];
}

// Uniform crossover
export function uniformCrossover<T>(
  parent1: T[],
  parent2: T[]
): [T[], T[]] {
  const offspring1: T[] = [];
  const offspring2: T[] = [];
  
  for (let i = 0; i < parent1.length; i++) {
    if (Math.random() < 0.5) {
      offspring1.push(parent1[i]!);
      offspring2.push(parent2[i]!);
    } else {
      offspring1.push(parent2[i]!);
      offspring2.push(parent1[i]!);
    }
  }
  
  return [offspring1, offspring2];
}

// Order Crossover (OX) for permutation genes
export function orderCrossover(
  parent1: number[],
  parent2: number[]
): [number[], number[]] {
  const length = parent1.length;
  const point1 = Math.floor(Math.random() * length);
  const point2 = Math.floor(Math.random() * length);
  const [start, end] = point1 < point2 ? [point1, point2] : [point2, point1];
  
  const offspring1 = new Array(length).fill(-1);
  const offspring2 = new Array(length).fill(-1);
  
  // Copy segment
  for (let i = start; i < end; i++) {
    offspring1[i] = parent1[i]!;
    offspring2[i] = parent2[i]!;
  }
  
  // Fill remaining
  let pos1 = end;
  let pos2 = end;
  
  for (let i = 0; i < length; i++) {
    const idx = (end + i) % length;
    
    if (!offspring1.includes(parent2[idx]!)) {
      offspring1[pos1 % length] = parent2[idx]!;
      pos1++;
    }
    
    if (!offspring2.includes(parent1[idx]!)) {
      offspring2[pos2 % length] = parent1[idx]!;
      pos2++;
    }
  }
  
  return [offspring1, offspring2];
}

// Partially Mapped Crossover (PMX) for permutation genes
export function pmxCrossover(
  parent1: number[],
  parent2: number[]
): [number[], number[]] {
  const length = parent1.length;
  const point1 = Math.floor(Math.random() * length);
  const point2 = Math.floor(Math.random() * length);
  const [start, end] = point1 < point2 ? [point1, point2] : [point2, point1];
  
  const offspring1 = [...parent1];
  const offspring2 = [...parent2];
  
  // Create mapping
  const mapping1 = new Map<number, number>();
  const mapping2 = new Map<number, number>();
  
  for (let i = start; i < end; i++) {
    mapping1.set(parent2[i]!, parent1[i]!);
    mapping2.set(parent1[i]!, parent2[i]!);
    offspring1[i] = parent2[i]!;
    offspring2[i] = parent1[i]!;
  }
  
  // Fix conflicts
  for (let i = 0; i < length; i++) {
    if (i >= start && i < end) continue;
    
    let val1 = parent1[i]!;
    while (mapping1.has(val1)) {
      val1 = mapping1.get(val1)!;
    }
    offspring1[i] = val1;
    
    let val2 = parent2[i]!;
    while (mapping2.has(val2)) {
      val2 = mapping2.get(val2)!;
    }
    offspring2[i] = val2;
  }
  
  return [offspring1, offspring2];
}

/**
 * Mutation Operators
 */

// Gaussian mutation for continuous genes
export function gaussianMutation(
  genome: number[],
  mutationRate: number,
  sigma: number = 0.1
): number[] {
  return genome.map(gene => {
    if (Math.random() < mutationRate) {
      return gene + (Math.random() - 0.5) * 2 * sigma;
    }
    return gene;
  });
}

// Polynomial mutation for continuous genes
export function polynomialMutation(
  genome: number[],
  mutationRate: number,
  eta: number = 20,
  bounds?: [number, number][]
): number[] {
  return genome.map((gene, i) => {
    if (Math.random() < mutationRate) {
      const u = Math.random();
      const delta = u < 0.5
        ? Math.pow(2 * u, 1 / (eta + 1)) - 1
        : 1 - Math.pow(2 * (1 - u), 1 / (eta + 1));
      
      let mutated = gene + delta;
      
      if (bounds && bounds[i]) {
        const [min, max] = bounds[i]!;
        mutated = Math.max(min, Math.min(max, mutated));
      }
      
      return mutated;
    }
    return gene;
  });
}

// Bit-flip mutation for binary genes
export function bitFlipMutation(
  genome: number[],
  mutationRate: number
): number[] {
  return genome.map(gene => {
    if (Math.random() < mutationRate) {
      return gene === 0 ? 1 : 0;
    }
    return gene;
  });
}

// Swap mutation for permutation genes
export function swapMutation(
  genome: number[],
  mutationRate: number
): number[] {
  const mutated = [...genome];
  
  if (Math.random() < mutationRate) {
    const i = Math.floor(Math.random() * genome.length);
    const j = Math.floor(Math.random() * genome.length);
    [mutated[i], mutated[j]] = [mutated[j]!, mutated[i]!];
  }
  
  return mutated;
}

// Inversion mutation for permutation genes
export function inversionMutation(
  genome: number[],
  mutationRate: number
): number[] {
  if (Math.random() < mutationRate) {
    const mutated = [...genome];
    const i = Math.floor(Math.random() * genome.length);
    const j = Math.floor(Math.random() * genome.length);
    const [start, end] = i < j ? [i, j] : [j, i];
    
    const segment = mutated.slice(start, end + 1).reverse();
    mutated.splice(start, segment.length, ...segment);
    
    return mutated;
  }
  
  return genome;
}

// Scramble mutation for permutation genes
export function scrambleMutation(
  genome: number[],
  mutationRate: number
): number[] {
  if (Math.random() < mutationRate) {
    const mutated = [...genome];
    const i = Math.floor(Math.random() * genome.length);
    const j = Math.floor(Math.random() * genome.length);
    const [start, end] = i < j ? [i, j] : [j, i];
    
    const segment = mutated.slice(start, end + 1);
    for (let k = segment.length - 1; k > 0; k--) {
      const rand = Math.floor(Math.random() * (k + 1));
      [segment[k], segment[rand]] = [segment[rand]!, segment[k]!];
    }
    
    mutated.splice(start, segment.length, ...segment);
    return mutated;
  }
  
  return genome;
}

/**
 * Helper: Calculate population diversity
 */
export function calculateDiversity(population: Population): number {
  if (population.length < 2) return 0;
  
  const genomeLength = population[0]!.genome.length;
  let totalVariance = 0;
  
  for (let i = 0; i < genomeLength; i++) {
    const values = population.map(ind => {
      const val = ind.genome[i];
      return typeof val === 'number' ? val : 0;
    });
    
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
    totalVariance += variance;
  }
  
  return totalVariance / genomeLength;
}
