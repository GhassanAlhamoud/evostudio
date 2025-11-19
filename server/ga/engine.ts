import {
  Individual,
  Population,
  Gene,
  GenomeStructure,
  AlgorithmConfig,
  GenerationStats,
  RunControl,
  FitnessFunction,
  Constraint
} from './types';
import {
  tournamentSelection,
  rouletteSelection,
  rankSelection,
  sbxCrossover,
  blxCrossover,
  singlePointCrossover,
  twoPointCrossover,
  uniformCrossover,
  orderCrossover,
  pmxCrossover,
  gaussianMutation,
  polynomialMutation,
  bitFlipMutation,
  swapMutation,
  inversionMutation,
  scrambleMutation,
  calculateDiversity
} from './operators';
import { emitTelemetry, emitRunStatus, emitSolution } from '../_core/websocket';

/**
 * Genetic Algorithm Engine
 */
export class GeneticAlgorithmEngine {
  private genomeStructure: GenomeStructure;
  private config: AlgorithmConfig;
  private fitnessFunction: FitnessFunction;
  private constraints: Constraint[];
  private population: Population = [];
  private runControl: RunControl;
  private generationCallbacks: Array<(stats: GenerationStats, population: Population) => void> = [];
  private runId?: number;

  constructor(
    genomeStructure: GenomeStructure,
    config: AlgorithmConfig,
    fitnessFunction: FitnessFunction,
    constraints: Constraint[] = [],
    runId?: number
  ) {
    this.genomeStructure = genomeStructure;
    this.config = config;
    this.fitnessFunction = fitnessFunction;
    this.constraints = constraints;
    this.runId = runId;
    this.runControl = {
      status: 'pending',
      currentGeneration: 0,
      injectedSolutions: [],
      lockedGenes: new Set()
    };
  }

  /**
   * Initialize population
   */
  private initializePopulation(): Population {
    const population: Population = [];

    for (let i = 0; i < this.config.populationSize; i++) {
      const genome = this.generateRandomGenome();
      const fitness = this.evaluateFitness(genome);
      const constraintViolations = this.countConstraintViolations(genome);

      population.push({
        genome,
        fitness,
        constraintViolations
      });
    }

    return population;
  }

  /**
   * Generate random genome based on structure
   */
  private generateRandomGenome(): (number | string)[] {
    const genome: (number | string)[] = [];
    
    for (const gene of this.genomeStructure.genes) {
      switch (gene.type) {
        case 'continuous':
          genome.push(gene.min + Math.random() * (gene.max - gene.min));
          break;
        
        case 'discrete':
          genome.push(Math.floor(gene.min + Math.random() * (gene.max - gene.min + 1)));
          break;
        
        case 'permutation':
          // For permutation, we store the entire array as a single gene value
          // This is handled specially in the genome structure
          for (let i = 0; i < gene.length; i++) {
            genome.push(i);
          }
          break;
        
        case 'binary':
          genome.push(Math.random() < 0.5 ? 0 : 1);
          break;
        
        case 'categorical':
          genome.push(gene.options[Math.floor(Math.random() * gene.options.length)]!);
          break;
        
        default:
          genome.push(0);
      }
    }
    
    return genome;
  }

  /**
   * Evaluate fitness with constraint penalties
   */
  private evaluateFitness(genome: (number | string)[]): number {
    let fitness = this.fitnessFunction(genome);

    // Apply constraint penalties
    for (const constraint of this.constraints) {
      const violation = this.evaluateConstraint(genome, constraint);
      if (violation > 0) {
        fitness -= constraint.penalty * violation;
      }
    }

    return fitness;
  }

  /**
   * Evaluate a single constraint
   */
  private evaluateConstraint(genome: (number | string)[], constraint: Constraint): number {
    try {
      // Simple expression evaluation (in production, use a safe parser)
      // This is a placeholder - actual implementation would parse the constraint expression
      return 0;
    } catch (error) {
      console.error('Constraint evaluation error:', error);
      return 0;
    }
  }

  /**
   * Count constraint violations
   */
  private countConstraintViolations(genome: (number | string)[]): number {
    let violations = 0;
    for (const constraint of this.constraints) {
      if (this.evaluateConstraint(genome, constraint) > 0) {
        violations++;
      }
    }
    return violations;
  }

  /**
   * Selection
   */
  private select(population: Population): Individual {
    switch (this.config.selectionMethod) {
      case 'tournament':
        return tournamentSelection(population, this.config.tournamentSize || 3);
      case 'roulette':
        return rouletteSelection(population);
      case 'rank':
        return rankSelection(population);
      default:
        return tournamentSelection(population, 3);
    }
  }

  /**
   * Crossover
   */
  private crossover(parent1: Individual, parent2: Individual): [Individual, Individual] {
    let offspring1Genome: (number | string)[];
    let offspring2Genome: (number | string)[];

    if (Math.random() > this.config.crossoverRate) {
      return [
        { ...parent1, parentIds: [0, 0] },
        { ...parent2, parentIds: [0, 0] }
      ];
    }

    // Determine crossover type based on gene types
    const hasPermutation = this.genomeStructure.genes.some(g => g.type === 'permutation');
    const hasContinuous = this.genomeStructure.genes.some(g => g.type === 'continuous');

    if (hasPermutation) {
      [offspring1Genome, offspring2Genome] = orderCrossover(
        parent1.genome as number[],
        parent2.genome as number[]
      );
    } else if (hasContinuous) {
      if (this.config.crossoverType === 'sbx') {
        [offspring1Genome, offspring2Genome] = sbxCrossover(
          parent1.genome as number[],
          parent2.genome as number[]
        );
      } else {
        [offspring1Genome, offspring2Genome] = blxCrossover(
          parent1.genome as number[],
          parent2.genome as number[]
        );
      }
    } else {
      switch (this.config.crossoverType) {
        case 'single':
          [offspring1Genome, offspring2Genome] = singlePointCrossover(parent1.genome, parent2.genome);
          break;
        case 'two':
          [offspring1Genome, offspring2Genome] = twoPointCrossover(parent1.genome, parent2.genome);
          break;
        default:
          [offspring1Genome, offspring2Genome] = uniformCrossover(parent1.genome, parent2.genome);
      }
    }

    return [
      {
        genome: offspring1Genome,
        fitness: this.evaluateFitness(offspring1Genome),
        constraintViolations: this.countConstraintViolations(offspring1Genome),
        parentIds: [0, 0]
      },
      {
        genome: offspring2Genome,
        fitness: this.evaluateFitness(offspring2Genome),
        constraintViolations: this.countConstraintViolations(offspring2Genome),
        parentIds: [0, 0]
      }
    ];
  }

  /**
   * Mutation
   */
  private mutate(individual: Individual): Individual {
    let mutatedGenome: (number | string)[];

    const hasPermutation = this.genomeStructure.genes.some(g => g.type === 'permutation');
    const hasBinary = this.genomeStructure.genes.some(g => g.type === 'binary');
    const hasContinuous = this.genomeStructure.genes.some(g => g.type === 'continuous');

    if (hasPermutation) {
      switch (this.config.mutationType) {
        case 'swap':
          mutatedGenome = swapMutation(individual.genome as number[], this.config.mutationRate);
          break;
        case 'inversion':
          mutatedGenome = inversionMutation(individual.genome as number[], this.config.mutationRate);
          break;
        default:
          mutatedGenome = scrambleMutation(individual.genome as number[], this.config.mutationRate);
      }
    } else if (hasBinary) {
      mutatedGenome = bitFlipMutation(individual.genome as number[], this.config.mutationRate);
    } else if (hasContinuous) {
      if (this.config.mutationType === 'polynomial') {
        const bounds = this.genomeStructure.genes.map(g => {
          if (g.type === 'continuous') return [g.min, g.max] as [number, number];
          if (g.type === 'discrete') return [g.min, g.max] as [number, number];
          return [0, 1] as [number, number];
        });
        mutatedGenome = polynomialMutation(
          individual.genome as number[],
          this.config.mutationRate,
          20,
          bounds
        );
      } else {
        mutatedGenome = gaussianMutation(individual.genome as number[], this.config.mutationRate);
      }
    } else {
      mutatedGenome = individual.genome;
    }

    // Apply locked genes
    if (this.runControl.lockedGenes && this.runControl.lockedGenes.size > 0) {
      this.genomeStructure.genes.forEach((gene, i) => {
        if (this.runControl.lockedGenes!.has(gene.id)) {
          mutatedGenome[i] = individual.genome[i]!;
        }
      });
    }

    return {
      genome: mutatedGenome,
      fitness: this.evaluateFitness(mutatedGenome),
      constraintViolations: this.countConstraintViolations(mutatedGenome)
    };
  }

  /**
   * Replace population with offspring
   */
  private replace(population: Population, offspring: Population): Population {
    // Elitism: keep best individuals
    const sorted = [...population].sort((a, b) => b.fitness - a.fitness);
    const elite = sorted.slice(0, this.config.elitismCount);

    // Combine elite with offspring
    const combined = [...elite, ...offspring];

    // Select top individuals
    return combined
      .sort((a, b) => b.fitness - a.fitness)
      .slice(0, this.config.populationSize);
  }

  /**
   * Calculate generation statistics
   */
  private calculateStats(generation: number, population: Population): GenerationStats {
    const fitnesses = population.map(ind => ind.fitness);
    const bestFitness = Math.max(...fitnesses);
    const avgFitness = fitnesses.reduce((sum, f) => sum + f, 0) / fitnesses.length;
    const worstFitness = Math.min(...fitnesses);
    const diversityScore = calculateDiversity(population);
    const constraintViolations = population.reduce((sum, ind) => sum + ind.constraintViolations, 0);

    return {
      generation,
      bestFitness,
      avgFitness,
      worstFitness,
      diversityScore,
      constraintViolations,
      timestamp: new Date()
    };
  }

  /**
   * Register callback for generation updates
   */
  public onGeneration(callback: (stats: GenerationStats, population: Population) => void): void {
    this.generationCallbacks.push(callback);
  }

  /**
   * Run the genetic algorithm
   */
  public async run(): Promise<Individual> {
    this.runControl.status = 'running';
    this.population = this.initializePopulation();

    // Inject any pre-seeded solutions
    if (this.runControl.injectedSolutions && this.runControl.injectedSolutions.length > 0) {
      this.population.splice(0, this.runControl.injectedSolutions.length, ...this.runControl.injectedSolutions);
    }

    for (let gen = 0; gen < this.config.maxGenerations; gen++) {
      // Check for pause
      while (this.getStatus().status === 'paused') {
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Check for stop
      if (this.getStatus().status === 'stopped') {
        break;
      }

      this.runControl.currentGeneration = gen;

      // Generate offspring
      const offspring: Population = [];
      while (offspring.length < this.config.populationSize - this.config.elitismCount) {
        const parent1 = this.select(this.population);
        const parent2 = this.select(this.population);

        const [child1, child2] = this.crossover(parent1, parent2);

        offspring.push(this.mutate(child1));
        if (offspring.length < this.config.populationSize - this.config.elitismCount) {
          offspring.push(this.mutate(child2));
        }
      }

      // Replace population
      this.population = this.replace(this.population, offspring);

      // Calculate stats
      const stats = this.calculateStats(gen, this.population);

      // Notify callbacks
      for (const callback of this.generationCallbacks) {
        callback(stats, this.population);
      }
      
      // Emit telemetry via WebSocket
      if (this.runId) {
        emitTelemetry(this.runId, {
          generation: gen,
          bestFitness: stats.bestFitness,
          avgFitness: stats.avgFitness,
          worstFitness: stats.worstFitness,
          diversity: stats.diversityScore,
          constraintViolations: stats.constraintViolations,
        });
        
        // Emit best solution
        const bestIndividual = this.population[0];
        if (bestIndividual) {
          emitSolution(this.runId, {
            genome: bestIndividual.genome as number[],
            fitness: bestIndividual.fitness,
            generation: gen,
            constraintViolations: bestIndividual.constraintViolations,
          });
        }
      }

      // Small delay to allow UI updates
      await new Promise(resolve => setTimeout(resolve, 1));
    }

    this.runControl.status = 'completed';

    // Return best individual
    return this.population.reduce((best, current) =>
      current.fitness > best.fitness ? current : best
    );
  }

  /**
   * Control methods
   */
  public pause(): void {
    this.runControl.status = 'paused';
  }

  public resume(): void {
    this.runControl.status = 'running';
  }

  public stop(): void {
    this.runControl.status = 'stopped';
  }

  public injectSolution(individual: Individual): void {
    if (!this.runControl.injectedSolutions) {
      this.runControl.injectedSolutions = [];
    }
    this.runControl.injectedSolutions.push(individual);

    // If running, inject into current population
    if (this.runControl.status === 'running' && this.population.length > 0) {
      this.population[this.population.length - 1] = individual;
    }
  }

  public lockGene(geneId: string): void {
    if (!this.runControl.lockedGenes) {
      this.runControl.lockedGenes = new Set();
    }
    this.runControl.lockedGenes.add(geneId);
  }

  public unlockGene(geneId: string): void {
    if (this.runControl.lockedGenes) {
      this.runControl.lockedGenes.delete(geneId);
    }
  }

  public getStatus(): RunControl {
    return this.runControl;
  }

  public getCurrentPopulation(): Population {
    return this.population;
  }
}
