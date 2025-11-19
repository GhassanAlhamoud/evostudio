import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, float, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Projects - User's optimization projects
 */
export const projects = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  problemType: varchar("problemType", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

/**
 * Problem Definitions - Structure of the optimization problem
 */
export const problemDefinitions = mysqlTable("problemDefinitions", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  genomeStructure: json("genomeStructure").$type<{
    genes: Array<{
      id: string;
      name: string;
      type: 'continuous' | 'discrete' | 'permutation' | 'binary' | 'categorical';
      min?: number;
      max?: number;
      options?: string[];
      length?: number;
    }>;
  }>(),
  constraints: json("constraints").$type<{
    rules: Array<{
      id: string;
      expression: string;
      penalty: number;
      type: 'soft' | 'hard';
    }>;
  }>(),
  dataSources: json("dataSources").$type<{
    files: Array<{
      name: string;
      url: string;
      columns: string[];
      rowCount: number;
    }>;
  }>(),
  visualizationConfig: json("visualizationConfig").$type<{
    type: 'routing' | 'scheduling' | 'packing' | 'portfolio' | 'generic';
    settings: Record<string, unknown>;
  }>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProblemDefinition = typeof problemDefinitions.$inferSelect;
export type InsertProblemDefinition = typeof problemDefinitions.$inferInsert;

/**
 * Optimization Runs - Execution instances
 */
export const optimizationRuns = mysqlTable("optimizationRuns", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  algorithmConfig: json("algorithmConfig").$type<{
    populationSize: number;
    maxGenerations: number;
    selectionMethod: string;
    crossoverType: string;
    crossoverRate: number;
    mutationType: string;
    mutationRate: number;
    elitismCount: number;
    useSurrogate: boolean;
    surrogateType?: 'rbf' | 'kriging';
    surrogateRatio?: number;
  }>(),
  startTime: timestamp("startTime"),
  endTime: timestamp("endTime"),
  status: mysqlEnum("status", ["pending", "running", "paused", "completed", "stopped", "failed"]).default("pending").notNull(),
  bestFitness: float("bestFitness"),
  generationsCompleted: int("generationsCompleted").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OptimizationRun = typeof optimizationRuns.$inferSelect;
export type InsertOptimizationRun = typeof optimizationRuns.$inferInsert;

/**
 * Generation History - Telemetry data per generation
 */
export const generationHistory = mysqlTable("generationHistory", {
  id: int("id").autoincrement().primaryKey(),
  runId: int("runId").notNull(),
  generation: int("generation").notNull(),
  bestFitness: float("bestFitness").notNull(),
  avgFitness: float("avgFitness").notNull(),
  worstFitness: float("worstFitness").notNull(),
  diversityScore: float("diversityScore").notNull(),
  surrogateAccuracy: float("surrogateAccuracy"),
  constraintViolations: int("constraintViolations").default(0),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export type GenerationHistory = typeof generationHistory.$inferSelect;
export type InsertGenerationHistory = typeof generationHistory.$inferInsert;

/**
 * Solutions - Individual solutions from runs
 */
export const solutions = mysqlTable("solutions", {
  id: int("id").autoincrement().primaryKey(),
  runId: int("runId").notNull(),
  generation: int("generation").notNull(),
  genome: json("genome").$type<number[] | string[]>(),
  fitness: float("fitness").notNull(),
  constraintViolations: int("constraintViolations").default(0),
  parentIds: json("parentIds").$type<number[]>(),
  isBest: boolean("isBest").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Solution = typeof solutions.$inferSelect;
export type InsertSolution = typeof solutions.$inferInsert;

/**
 * Templates - Pre-built problem configurations
 */
export const templates = mysqlTable("templates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  problemType: varchar("problemType", { length: 100 }),
  genomeStructure: json("genomeStructure"),
  constraints: json("constraints"),
  algorithmConfig: json("algorithmConfig"),
  visualizationConfig: json("visualizationConfig"),
  sampleData: json("sampleData"),
  difficulty: mysqlEnum("difficulty", ["beginner", "intermediate", "advanced"]).default("beginner"),
  isReadyToRun: boolean("isReadyToRun").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Template = typeof templates.$inferSelect;
export type InsertTemplate = typeof templates.$inferInsert;

/**
 * Challenges - Mastery challenges for users
 */
export const challenges = mysqlTable("challenges", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  tier: mysqlEnum("tier", ["novice", "intermediate", "expert"]).default("novice"),
  problemType: varchar("problemType", { length: 100 }),
  datasetUrl: varchar("datasetUrl", { length: 500 }),
  hints: json("hints").$type<string[]>(),
  targetFitness: float("targetFitness"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = typeof challenges.$inferInsert;
