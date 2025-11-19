import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("projects", () => {
  it("creates a new project", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.projects.create({
      name: "Test Optimization Project",
      description: "A test project for genetic algorithms",
      problemType: "routing",
    });

    expect(result).toHaveProperty("projectId");
    expect(typeof result.projectId).toBe("number");
  });

  it("lists user projects", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a project first
    await caller.projects.create({
      name: "Test Project 1",
      description: "First test project",
    });

    const projects = await caller.projects.list();

    expect(Array.isArray(projects)).toBe(true);
    expect(projects.length).toBeGreaterThan(0);
  });

  it("gets a specific project", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const created = await caller.projects.create({
      name: "Specific Test Project",
      description: "Project to retrieve",
      problemType: "scheduling",
    });

    const project = await caller.projects.get({
      projectId: created.projectId,
    });

    expect(project).toBeDefined();
    expect(project?.name).toBe("Specific Test Project");
    expect(project?.problemType).toBe("scheduling");
  });

  it("updates a project", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const created = await caller.projects.create({
      name: "Original Name",
      description: "Original description",
    });

    const result = await caller.projects.update({
      projectId: created.projectId,
      name: "Updated Name",
      description: "Updated description",
    });

    expect(result.success).toBe(true);

    const updated = await caller.projects.get({
      projectId: created.projectId,
    });

    expect(updated?.name).toBe("Updated Name");
    expect(updated?.description).toBe("Updated description");
  });

  it("deletes a project", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const created = await caller.projects.create({
      name: "Project to Delete",
    });

    const result = await caller.projects.delete({
      projectId: created.projectId,
    });

    expect(result.success).toBe(true);
  });
});
