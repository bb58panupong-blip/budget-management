import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-test",
    email: "admin@test.com",
    name: "Admin Test",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("projects router", () => {
  it("admin can create project", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.projects.create({
      name: "โครงการทดสอบ",
      department: "อำนวยการ",
    });

    expect(result).toEqual({ success: true });
  });

  it("admin can list projects", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const projects = await caller.projects.list();
    
    expect(Array.isArray(projects)).toBe(true);
  });
});
