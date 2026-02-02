import { getDb } from './db';
import { projects, activities, requests, users } from '../drizzle/schema';

// Google Sheets Configuration
const SHEET_ID = '1lLJBHaXO6Qxiwf4nWtYcSpWeqc3COIZjwVKfFgNeIVY';

// Sheet names
const SHEET_NAMES = {
  PROJECTS: 'Projects',
  ACTIVITIES: 'Activities',
  REQUESTS: 'Requests',
  USERS: 'Users',
};

/**
 * Google Sheets Sync Service
 * Syncs data between the budget management system and Google Sheets
 */
export class GoogleSheetsSync {
  /**
   * Sync Projects to Google Sheets
   */
  static async syncProjectsToSheet() {
    try {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const allProjects = await db.select().from(projects);

      const rows = allProjects.map((project) => [
        project.id.toString(),
        project.name,
        project.department,
        project.createdBy.toString(),
        project.createdAt?.toISOString() || '',
        project.updatedAt?.toISOString() || '',
      ]);

      console.log('[Sync] Projects prepared for Google Sheets:', rows.length);
      return {
        sheetName: SHEET_NAMES.PROJECTS,
        data: [
          ['ID', 'Name', 'Department', 'Created By', 'Created At', 'Updated At'],
          ...rows,
        ],
      };
    } catch (error) {
      console.error('[Sync] Error preparing projects:', error);
      throw error;
    }
  }

  /**
   * Sync Activities to Google Sheets
   */
  static async syncActivitiesToSheet() {
    try {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const allActivities = await db.select().from(activities);

      const rows = allActivities.map((activity) => [
        activity.id.toString(),
        activity.projectId.toString(),
        activity.name,
        activity.budgetRegular,
        activity.budgetActivity,
        activity.budgetMaintenance,
        activity.budgetRevenue,
        activity.usedRegular,
        activity.usedActivity,
        activity.usedMaintenance,
        activity.usedRevenue,
        activity.borrowedRegular,
        activity.borrowedActivity,
        activity.borrowedMaintenance,
        activity.borrowedRevenue,
        activity.createdAt?.toISOString() || '',
        activity.updatedAt?.toISOString() || '',
      ]);

      console.log('[Sync] Activities prepared for Google Sheets:', rows.length);
      return {
        sheetName: SHEET_NAMES.ACTIVITIES,
        data: [
          [
            'ID',
            'Project ID',
            'Name',
            'Budget Regular',
            'Budget Activity',
            'Budget Maintenance',
            'Budget Revenue',
            'Used Regular',
            'Used Activity',
            'Used Maintenance',
            'Used Revenue',
            'Borrowed Regular',
            'Borrowed Activity',
            'Borrowed Maintenance',
            'Borrowed Revenue',
            'Created At',
            'Updated At',
          ],
          ...rows,
        ],
      };
    } catch (error) {
      console.error('[Sync] Error preparing activities:', error);
      throw error;
    }
  }

  /**
   * Sync Requests to Google Sheets
   */
  static async syncRequestsToSheet() {
    try {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const allRequests = await db.select().from(requests);

      const rows = allRequests.map((request) => [
        request.id.toString(),
        request.activityId.toString(),
        request.requestType,
        request.status,
        request.amount,
        request.description,
        request.requestorName || '',
        request.budgetType || '',
        (request.deputyApproved ?? 0).toString(),
        (request.directorApproved ?? 0).toString(),
        request.createdAt?.toISOString() || '',
        request.updatedAt?.toISOString() || '',
      ]);

      console.log('[Sync] Requests prepared for Google Sheets:', rows.length);
      return {
        sheetName: SHEET_NAMES.REQUESTS,
        data: [
          [
            'ID',
            'Activity ID',
            'Request Type',
            'Status',
            'Amount',
            'Description',
            'Requestor Name',
            'Budget Type',
            'Deputy Approved',
            'Director Approved',
            'Created At',
            'Updated At',
          ],
          ...rows,
        ],
      };
    } catch (error) {
      console.error('[Sync] Error preparing requests:', error);
      throw error;
    }
  }

  /**
   * Sync Users to Google Sheets
   */
  static async syncUsersToSheet() {
    try {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const allUsers = await db.select().from(users);

      const rows = allUsers.map((user) => [
        user.id.toString(),
        user.openId,
        user.name || '',
        user.email || '',
        user.role,
        user.department || '',
        user.createdAt?.toISOString() || '',
        user.lastSignedIn?.toISOString() || '',
      ]);

      console.log('[Sync] Users prepared for Google Sheets:', rows.length);
      return {
        sheetName: SHEET_NAMES.USERS,
        data: [
          ['ID', 'Open ID', 'Name', 'Email', 'Role', 'Department', 'Created At', 'Last Signed In'],
          ...rows,
        ],
      };
    } catch (error) {
      console.error('[Sync] Error preparing users:', error);
      throw error;
    }
  }

  /**
   * Prepare all data for sync
   */
  static async prepareAllData() {
    try {
      const [projectsData, activitiesData, requestsData, usersData] = await Promise.all([
        this.syncProjectsToSheet(),
        this.syncActivitiesToSheet(),
        this.syncRequestsToSheet(),
        this.syncUsersToSheet(),
      ]);

      console.log('[Sync] All data prepared successfully');
      return {
        projects: projectsData,
        activities: activitiesData,
        requests: requestsData,
        users: usersData,
      };
    } catch (error) {
      console.error('[Sync] Error preparing all data:', error);
      throw error;
    }
  }
}

export default GoogleSheetsSync;
