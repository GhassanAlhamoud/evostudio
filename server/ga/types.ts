/**
 * Gene Types
 */
export type GeneType = 'continuous' | 'discrete' | 'permutation' | 'binary' | 'categorical';

export interface BaseGene {
  id: string;
  name: string;
  type: GeneType;
}

export interface ContinuousGene extends BaseGene {
  type: 'continuous';
  min: number;
  max: number;
}

export interface DiscreteGene extends BaseGene {
  type: 'discrete';
  min: number;
  max: number;
}

export interface PermutationGene extends BaseGene {
  type: 'permutation';
  length: number;
}

export interface BinaryGene extends BaseGene {
  type: 'binary';
  length: number;
}

export interface CategoricalGene extends BaseGene {
  type: 'categorical';
  options: string[];
}

export type Gene = ContinuousGene | DiscreteGene | PermutationGene | BinaryGene | CategoricalGene;

/**
 * Genome Structure
 */
export interface GenomeStructure {
  genes: Gene[];
}

/**
 * Individual Solution
 */
export interface Individual {
  genome: (number | string)[];
  fitness: number;
  constraintViolations: number;
  parentIds?: number[];
}

/**
 * Population
 */
export type Population = Individual[];

/**
 * Constraint Definition
 */
export interface Constraint {
  id: string;
  expression: string;
  penalty: number;
  type: 'soft' | 'hard';
}

/**
 * Algorithm Configuration
 */
export interface AlgorithmConfig {
  populationSize: number;
  maxGenerations: number;
  selectionMethod: 'tournament' | 'roulette' | 'rank' | 'elitism';
  tournamentSize?: number;
  crossoverType: 'sbx' | 'blx' | 'single' | 'two' | 'uniform' | 'ox' | 'pmx';
  crossoverRate: number;
  mutationType: 'gaussian' | 'polynomial' | 'bitflip' | 'swap' | 'inversion';
  mutationRate: number;
  elitismCount: number;
  useSurrogate: boolean;
  surrogateType?: 'rbf' | 'kriging';
  surrogateRatio?: number;
}

/**
 * Generation Statistics
 */
export interface GenerationStats {
  generation: number;
  bestFitness: number;
  avgFitness: number;
  worstFitness: number;
  diversityScore: number;
  surrogateAccuracy?: number;
  constraintViolations: number;
  timestamp: Date;
}

/**
 * Run Control
 */
export type RunStatus = 'pending' | 'running' | 'paused' | 'completed' | 'stopped' | 'failed';

export interface RunControl {
  status: RunStatus;
  currentGeneration: number;
  injectedSolutions?: Individual[];
  lockedGenes?: Set<string>;
}

/**
 * Fitness Function
 */
export type FitnessFunction = (genome: (number | string)[]) => number;

/**
 * Surrogate Model Interface
 */
export interface SurrogateModel {
  train(X: number[][], y: number[]): void;
  predict(X: number[][]): number[];
  score(X: number[][], y: number[]): number; // R² score
}
