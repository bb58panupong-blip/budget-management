import { router, protectedProcedure, adminProcedure } from '../_core/trpc';
import GoogleSheetsSync from '../googleSheetsSync';
import { TRPCError } from '@trpc/server';

export const googleSheetsRouter = router({
  /**
   * Sync all data to Google Sheets (Admin only)
   */
  syncAll: adminProcedure.mutation(async () => {
    try {
      const data = await GoogleSheetsSync.prepareAllData();
      
      return {
        success: true,
        message: 'Data prepared for Google Sheets sync',
        data: {
          projects: data.projects.data.length - 1,
          activities: data.activities.data.length - 1,
          requests: data.requests.data.length - 1,
          users: data.users.data.length - 1,
        },
      };
    } catch (error) {
      console.error('[API] Error syncing to Google Sheets:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to sync data to Google Sheets',
      });
    }
  }),

  /**
   * Sync projects only
   */
  syncProjects: adminProcedure.mutation(async () => {
    try {
      const data = await GoogleSheetsSync.syncProjectsToSheet();
      return {
        success: true,
        message: 'Projects synced',
        count: data.data.length - 1,
      };
    } catch (error) {
      console.error('[API] Error syncing projects:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to sync projects',
      });
    }
  }),

  /**
   * Sync activities only
   */
  syncActivities: adminProcedure.mutation(async () => {
    try {
      const data = await GoogleSheetsSync.syncActivitiesToSheet();
      return {
        success: true,
        message: 'Activities synced',
        count: data.data.length - 1,
      };
    } catch (error) {
      console.error('[API] Error syncing activities:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to sync activities',
      });
    }
  }),

  /**
   * Sync requests only
   */
  syncRequests: adminProcedure.mutation(async () => {
    try {
      const data = await GoogleSheetsSync.syncRequestsToSheet();
      return {
        success: true,
        message: 'Requests synced',
        count: data.data.length - 1,
      };
    } catch (error) {
      console.error('[API] Error syncing requests:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to sync requests',
      });
    }
  }),

  /**
   * Sync users only
   */
  syncUsers: adminProcedure.mutation(async () => {
    try {
      const data = await GoogleSheetsSync.syncUsersToSheet();
      return {
        success: true,
        message: 'Users synced',
        count: data.data.length - 1,
      };
    } catch (error) {
      console.error('[API] Error syncing users:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to sync users',
      });
    }
  }),

  /**
   * Get sync status
   */
  getStatus: protectedProcedure.query(async () => {
    return {
      status: 'ready',
      lastSync: new Date(),
      sheetId: '1lLJBHaXO6Qxiwf4nWtYcSpWeqc3COIZjwVKfFgNeIVY',
    };
  }),
});

export type GoogleSheetsRouter = typeof googleSheetsRouter;
