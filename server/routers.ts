import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createProject,
  getUserProjects,
  getProjectById,
  updateProject,
  deleteProject,
  createProblemDefinition,
  getProblemDefinitionByProjectId,
  updateProblemDefinition,
  createOptimizationRun,
  getOptimizationRun,
  getProjectRuns,
  updateOptimizationRun,
  insertGenerationHistory,
  getRunHistory,
  insertSolution,
  getRunSolutions,
  getBestSolution,
  getAllTemplates,
  getTemplateById,
  getAllChallenges,
  getChallengeById
} from "./db";
import { TRPCError } from "@trpc/server";

// Store active GA runs in memory
const activeRuns = new Map<number, any>();

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Project Management
  projects: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        problemType: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const projectId = await createProject({
          userId: ctx.user.id,
          name: input.name,
          description: input.description,
          problemType: input.problemType,
        });
        return { projectId };
      }),

    list: protectedProcedure
      .query(async ({ ctx }) => {
        return getUserProjects(ctx.user.id);
      }),

    get: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ ctx, input }) => {
        const project = await getProjectById(input.projectId);
        if (!project) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Project not found' });
        }
        if (project.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        return project;
      }),

    update: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        problemType: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const project = await getProjectById(input.projectId);
        if (!project || project.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        const { projectId, ...updates } = input;
        await updateProject(projectId, updates);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const project = await getProjectById(input.projectId);
        if (!project || project.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        await deleteProject(input.projectId);
        return { success: true };
      }),
  }),

  // Problem Definition Management
  problemDefinitions: router({
    create: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        genomeStructure: z.any(),
        constraints: z.any(),
        dataSources: z.any().optional(),
        visualizationConfig: z.any().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const project = await getProjectById(input.projectId);
        if (!project || project.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        const definitionId = await createProblemDefinition(input);
        return { definitionId };
      }),

    get: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ ctx, input }) => {
        const project = await getProjectById(input.projectId);
        if (!project || project.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        return getProblemDefinitionByProjectId(input.projectId);
      }),

    update: protectedProcedure
      .input(z.object({
        definitionId: z.number(),
        genomeStructure: z.any().optional(),
        constraints: z.any().optional(),
        dataSources: z.any().optional(),
        visualizationConfig: z.any().optional(),
      }))
      .mutation(async ({ input }) => {
        const { definitionId, ...updates } = input;
        await updateProblemDefinition(definitionId, updates);
        return { success: true };
      }),
  }),

  // Optimization Runs
  runs: router({
    create: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        algorithmConfig: z.any(),
      }))
      .mutation(async ({ ctx, input }) => {
        const project = await getProjectById(input.projectId);
        if (!project || project.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        const runId = await createOptimizationRun({
          projectId: input.projectId,
          algorithmConfig: input.algorithmConfig,
          status: 'pending',
          generationsCompleted: 0,
        });
        
        return { runId };
      }),

    get: protectedProcedure
      .input(z.object({ runId: z.number() }))
      .query(async ({ input }) => {
        return getOptimizationRun(input.runId);
      }),

    list: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ ctx, input }) => {
        const project = await getProjectById(input.projectId);
        if (!project || project.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        return getProjectRuns(input.projectId);
      }),

    start: protectedProcedure
      .input(z.object({ runId: z.number() }))
      .mutation(async ({ input }) => {
        await updateOptimizationRun(input.runId, {
          status: 'running',
          startTime: new Date(),
        });
        
        // Start GA engine (placeholder - actual implementation will use worker threads)
        // const engine = new GeneticAlgorithmEngine(...);
        // activeRuns.set(input.runId, engine);
        // engine.run();
        
        return { success: true };
      }),

    pause: protectedProcedure
      .input(z.object({ runId: z.number() }))
      .mutation(async ({ input }) => {
        const engine = activeRuns.get(input.runId);
        if (engine) {
          engine.pause();
        }
        
        await updateOptimizationRun(input.runId, { status: 'paused' });
        return { success: true };
      }),

    resume: protectedProcedure
      .input(z.object({ runId: z.number() }))
      .mutation(async ({ input }) => {
        const engine = activeRuns.get(input.runId);
        if (engine) {
          engine.resume();
        }
        
        await updateOptimizationRun(input.runId, { status: 'running' });
        return { success: true };
      }),

    stop: protectedProcedure
      .input(z.object({ runId: z.number() }))
      .mutation(async ({ input }) => {
        const engine = activeRuns.get(input.runId);
        if (engine) {
          engine.stop();
        }
        
        await updateOptimizationRun(input.runId, {
          status: 'stopped',
          endTime: new Date(),
        });
        
        activeRuns.delete(input.runId);
        return { success: true };
      }),

    inject: protectedProcedure
      .input(z.object({
        runId: z.number(),
        genome: z.array(z.union([z.number(), z.string()])),
      }))
      .mutation(async ({ input }) => {
        const engine = activeRuns.get(input.runId);
        if (engine) {
          // engine.injectSolution({ genome: input.genome, fitness: 0, constraintViolations: 0 });
        }
        
        return { success: true };
      }),

    lockGene: protectedProcedure
      .input(z.object({
        runId: z.number(),
        geneId: z.string(),
      }))
      .mutation(async ({ input }) => {
        const engine = activeRuns.get(input.runId);
        if (engine) {
          engine.lockGene(input.geneId);
        }
        
        return { success: true };
      }),

    unlockGene: protectedProcedure
      .input(z.object({
        runId: z.number(),
        geneId: z.string(),
      }))
      .mutation(async ({ input }) => {
        const engine = activeRuns.get(input.runId);
        if (engine) {
          engine.unlockGene(input.geneId);
        }
        
        return { success: true };
      }),

    history: protectedProcedure
      .input(z.object({ runId: z.number() }))
      .query(async ({ input }) => {
        return getRunHistory(input.runId);
      }),

    solutions: protectedProcedure
      .input(z.object({
        runId: z.number(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return getRunSolutions(input.runId, input.limit);
      }),

    bestSolution: protectedProcedure
      .input(z.object({ runId: z.number() }))
      .query(async ({ input }) => {
        return getBestSolution(input.runId);
      }),
  }),

  // Templates
  templates: router({
    list: publicProcedure
      .query(async () => {
        return getAllTemplates();
      }),

    get: publicProcedure
      .input(z.object({ templateId: z.number() }))
      .query(async ({ input }) => {
        return getTemplateById(input.templateId);
      }),
  }),

  // Challenges
  challenges: router({
    list: publicProcedure
      .query(async () => {
        return getAllChallenges();
      }),

    get: publicProcedure
      .input(z.object({ challengeId: z.number() }))
      .query(async ({ input }) => {
        return getChallengeById(input.challengeId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
