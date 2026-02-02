import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { googleSheetsRouter } from "./routers/googleSheets";

// Helper to check if user has admin role
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

// Helper to check if user is budget officer
const budgetOfficerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!['admin', 'budget-general', 'budget-special'].includes(ctx.user.role)) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Budget officer access required' });
  }
  return next({ ctx });
});

// Helper to check if user is deputy
const deputyProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!['admin', 'deputy'].includes(ctx.user.role)) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Deputy access required' });
  }
  return next({ ctx });
});

// Helper to check if user is director
const directorProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!['admin', 'director'].includes(ctx.user.role)) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Director access required' });
  }
  return next({ ctx });
});

// Helper to check if user is finance
const financeProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!['admin', 'finance'].includes(ctx.user.role)) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Finance access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  googleSheets: googleSheetsRouter,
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

  projects: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllProjects();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProjectById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        department: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.createProject({
          name: input.name,
          department: input.department,
          createdBy: ctx.user.id,
        });
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteProject(input.id);
      }),
  }),

  activities: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllActivities();
    }),
    
    getByProjectId: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ input }) => {
        return await db.getActivitiesByProjectId(input.projectId);
      }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getActivityById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        projectId: z.number(),
        name: z.string().min(1),
        budgetRegular: z.string().default("0"),
        budgetActivity: z.string().default("0"),
        budgetMaintenance: z.string().default("0"),
        budgetRevenue: z.string().default("0"),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.createActivity({
          projectId: input.projectId,
          name: input.name,
          budgetRegular: input.budgetRegular,
          budgetActivity: input.budgetActivity,
          budgetMaintenance: input.budgetMaintenance,
          budgetRevenue: input.budgetRevenue,
          createdBy: ctx.user.id,
        });
        return { success: true };
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        budgetRegular: z.string().optional(),
        budgetActivity: z.string().optional(),
        budgetMaintenance: z.string().optional(),
        budgetRevenue: z.string().optional(),
        usedRegular: z.string().optional(),
        usedActivity: z.string().optional(),
        usedMaintenance: z.string().optional(),
        usedRevenue: z.string().optional(),
        borrowedRegular: z.string().optional(),
        borrowedActivity: z.string().optional(),
        borrowedMaintenance: z.string().optional(),
        borrowedRevenue: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updateActivity(id, data);
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteActivity(input.id);
      }),
  }),

  requests: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      // Admin can see all
      if (ctx.user.role === 'admin') {
        return await db.getAllRequests();
      }
      // Others see their own
      return await db.getRequestsByUserId(ctx.user.id);
    }),
    
    myRequests: protectedProcedure.query(async ({ ctx }) => {
      return await db.getRequestsByUserId(ctx.user.id);
    }),
    
    pendingBudget: budgetOfficerProcedure.query(async () => {
      return await db.getRequestsByStatus('pending');
    }),
    
    pendingDeputy: deputyProcedure.query(async () => {
      const allRequests = await db.getAllRequests();
      return allRequests.filter(r => r.status === 'budget_cut' && r.deputyApproved === 0);
    }),
    
    pendingDirector: directorProcedure.query(async () => {
      const allRequests = await db.getAllRequests();
      return allRequests.filter(r => r.deputyApproved === 1 && r.directorApproved === 0);
    }),
    
    create: protectedProcedure
      .input(z.object({
        activityId: z.number(),
        requestType: z.enum(['purchase', 'borrow', 'withdraw', 'clear']),
        description: z.string().min(1),
        amount: z.string(),
        requestorName: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.createRequest({
          activityId: input.activityId,
          requestType: input.requestType,
          description: input.description,
          amount: input.amount,
          requestorName: input.requestorName || ctx.user.name || '',
          createdBy: ctx.user.id,
        });
        return { success: true };
      }),
    
    cutBudget: budgetOfficerProcedure
      .input(z.object({
        id: z.number(),
        budgetType: z.string(), // JSON string
      }))
      .mutation(async ({ input }) => {
        // Get request and activity
        const request = await db.getRequestById(input.id);
        if (!request) throw new TRPCError({ code: 'NOT_FOUND' });
        
        const activity = await db.getActivityById(request.activityId);
        if (!activity) throw new TRPCError({ code: 'NOT_FOUND' });
        
        // Parse budget allocations
        const budgets = JSON.parse(input.budgetType) as Array<{ type: string; amount: number }>;
        
        // Update activity budget usage
        const updates: any = {};
        budgets.forEach(b => {
          const type = b.type;
          if (request.requestType === 'clear') {
            updates[`borrowed${type.charAt(0).toUpperCase() + type.slice(1)}`] = 
              String(Number(activity[`borrowed${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof typeof activity] || 0) - b.amount);
            updates[`used${type.charAt(0).toUpperCase() + type.slice(1)}`] = 
              String(Number(activity[`used${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof typeof activity] || 0) + b.amount);
          } else if (request.requestType === 'borrow') {
            updates[`borrowed${type.charAt(0).toUpperCase() + type.slice(1)}`] = 
              String(Number(activity[`borrowed${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof typeof activity] || 0) + b.amount);
          } else {
            updates[`used${type.charAt(0).toUpperCase() + type.slice(1)}`] = 
              String(Number(activity[`used${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof typeof activity] || 0) + b.amount);
          }
        });
        
        await db.updateActivity(activity.id, updates);
        await db.updateRequest(request.id, {
          budgetType: input.budgetType,
          status: 'budget_cut',
        });
        
        return { success: true };
      }),
    
    approveDeputy: deputyProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateRequest(input.id, {
          deputyApproved: 1,
        });
        return { success: true };
      }),
    
    rejectDeputy: deputyProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        // Get request and revert budget
        const request = await db.getRequestById(input.id);
        if (!request) throw new TRPCError({ code: 'NOT_FOUND' });
        
        const activity = await db.getActivityById(request.activityId);
        if (!activity) throw new TRPCError({ code: 'NOT_FOUND' });
        
        if (request.budgetType) {
          const budgets = JSON.parse(request.budgetType) as Array<{ type: string; amount: number }>;
          const updates: any = {};
          
          budgets.forEach(b => {
            const type = b.type;
            if (request.requestType === 'clear') {
              updates[`borrowed${type.charAt(0).toUpperCase() + type.slice(1)}`] = 
                String(Number(activity[`borrowed${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof typeof activity] || 0) + b.amount);
              updates[`used${type.charAt(0).toUpperCase() + type.slice(1)}`] = 
                String(Number(activity[`used${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof typeof activity] || 0) - b.amount);
            } else if (request.requestType === 'borrow') {
              updates[`borrowed${type.charAt(0).toUpperCase() + type.slice(1)}`] = 
                String(Number(activity[`borrowed${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof typeof activity] || 0) - b.amount);
            } else {
              updates[`used${type.charAt(0).toUpperCase() + type.slice(1)}`] = 
                String(Number(activity[`used${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof typeof activity] || 0) - b.amount);
            }
          });
          
          await db.updateActivity(activity.id, updates);
        }
        
        await db.deleteRequest(input.id);
        return { success: true };
      }),
    
    approveDirector: directorProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateRequest(input.id, {
          directorApproved: 1,
          status: 'completed',
        });
        return { success: true };
      }),
    
    returnMoney: financeProcedure
      .input(z.object({
        activityId: z.number(),
        returns: z.array(z.object({
          type: z.string(),
          amount: z.number(),
        })),
      }))
      .mutation(async ({ input }) => {
        const activity = await db.getActivityById(input.activityId);
        if (!activity) throw new TRPCError({ code: 'NOT_FOUND' });
        
        const updates: any = {};
        input.returns.forEach(r => {
          const type = r.type;
          updates[`borrowed${type.charAt(0).toUpperCase() + type.slice(1)}`] = 
            String(Math.max(0, Number(activity[`borrowed${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof typeof activity] || 0) - r.amount));
        });
        
        await db.updateActivity(input.activityId, updates);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
