import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  projects, 
  InsertProject,
  problemDefinitions,
  InsertProblemDefinition,
  optimizationRuns,
  InsertOptimizationRun,
  generationHistory,
  InsertGenerationHistory,
  solutions,
  InsertSolution,
  templates,
  challenges
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============= User Management =============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============= Project Management =============

export async function createProject(project: InsertProject) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(projects).values(project);
  return result[0].insertId;
}

export async function getUserProjects(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.updatedAt));
}

export async function getProjectById(projectId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateProject(projectId: number, updates: Partial<InsertProject>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(projects).set(updates).where(eq(projects.id, projectId));
}

export async function deleteProject(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(projects).where(eq(projects.id, projectId));
}

// ============= Problem Definition Management =============

export async function createProblemDefinition(definition: InsertProblemDefinition) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(problemDefinitions).values(definition);
  return result[0].insertId;
}

export async function getProblemDefinitionByProjectId(projectId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(problemDefinitions).where(eq(problemDefinitions.projectId, projectId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateProblemDefinition(definitionId: number, updates: Partial<InsertProblemDefinition>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(problemDefinitions).set(updates).where(eq(problemDefinitions.id, definitionId));
}

// ============= Optimization Run Management =============

export async function createOptimizationRun(run: InsertOptimizationRun) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(optimizationRuns).values(run);
  return result[0].insertId;
}

export async function getOptimizationRun(runId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(optimizationRuns).where(eq(optimizationRuns.id, runId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProjectRuns(projectId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(optimizationRuns).where(eq(optimizationRuns.projectId, projectId)).orderBy(desc(optimizationRuns.createdAt));
}

export async function updateOptimizationRun(runId: number, updates: Partial<InsertOptimizationRun>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(optimizationRuns).set(updates).where(eq(optimizationRuns.id, runId));
}

// ============= Generation History Management =============

export async function insertGenerationHistory(history: InsertGenerationHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(generationHistory).values(history);
}

export async function getRunHistory(runId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(generationHistory).where(eq(generationHistory.runId, runId)).orderBy(generationHistory.generation);
}

// ============= Solution Management =============

export async function insertSolution(solution: InsertSolution) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(solutions).values(solution);
  return result[0].insertId;
}

export async function getRunSolutions(runId: number, limit: number = 100) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(solutions)
    .where(eq(solutions.runId, runId))
    .orderBy(desc(solutions.fitness))
    .limit(limit);
}

export async function getBestSolution(runId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(solutions)
    .where(and(eq(solutions.runId, runId), eq(solutions.isBest, true)))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============= Template Management =============

export async function getAllTemplates() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(templates).orderBy(templates.difficulty, templates.name);
}

export async function getTemplateById(templateId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(templates).where(eq(templates.id, templateId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============= Challenge Management =============

export async function getAllChallenges() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(challenges).orderBy(challenges.tier, challenges.name);
}

export async function getChallengeById(challengeId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(challenges).where(eq(challenges.id, challengeId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}
