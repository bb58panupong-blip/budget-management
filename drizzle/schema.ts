import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with role field for budget management system
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", [
    "admin",
    "planner-1",
    "planner-2", 
    "planner-3",
    "planner-4",
    "planner-5",
    "planner-6",
    "planner-7",
    "planner-8",
    "budget-general",
    "budget-special",
    "finance",
    "deputy",
    "director",
    "viewer"
  ]).default("viewer").notNull(),
  department: varchar("department", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Projects table - โครงการ
 */
export const projects = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  name: text("name").notNull(),
  department: varchar("department", { length: 100 }).notNull(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

/**
 * Activities table - กิจกรรม
 * งบประมาณ 4 ประเภท: regular (อุดหนุน), activity (กิจกรรม), maintenance (บำรุง), revenue (รายได้)
 */
export const activities = mysqlTable("activities", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  name: text("name").notNull(),
  
  // งบประมาณแต่ละประเภท
  budgetRegular: decimal("budgetRegular", { precision: 15, scale: 2 }).default("0").notNull(),
  budgetActivity: decimal("budgetActivity", { precision: 15, scale: 2 }).default("0").notNull(),
  budgetMaintenance: decimal("budgetMaintenance", { precision: 15, scale: 2 }).default("0").notNull(),
  budgetRevenue: decimal("budgetRevenue", { precision: 15, scale: 2 }).default("0").notNull(),
  
  // ยอดที่ใช้ไปแล้ว
  usedRegular: decimal("usedRegular", { precision: 15, scale: 2 }).default("0").notNull(),
  usedActivity: decimal("usedActivity", { precision: 15, scale: 2 }).default("0").notNull(),
  usedMaintenance: decimal("usedMaintenance", { precision: 15, scale: 2 }).default("0").notNull(),
  usedRevenue: decimal("usedRevenue", { precision: 15, scale: 2 }).default("0").notNull(),
  
  // ยอดที่ยืมไป
  borrowedRegular: decimal("borrowedRegular", { precision: 15, scale: 2 }).default("0").notNull(),
  borrowedActivity: decimal("borrowedActivity", { precision: 15, scale: 2 }).default("0").notNull(),
  borrowedMaintenance: decimal("borrowedMaintenance", { precision: 15, scale: 2 }).default("0").notNull(),
  borrowedRevenue: decimal("borrowedRevenue", { precision: 15, scale: 2 }).default("0").notNull(),
  
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = typeof activities.$inferInsert;

/**
 * Requests table - คำขอ
 */
export const requests = mysqlTable("requests", {
  id: int("id").autoincrement().primaryKey(),
  activityId: int("activityId").notNull(),
  requestType: mysqlEnum("requestType", ["purchase", "borrow", "withdraw", "clear"]).notNull(),
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  budgetType: text("budgetType"), // JSON string of budget allocations
  status: mysqlEnum("status", ["pending", "budget_cut", "deputy_approved", "director_approved", "completed", "rejected"]).default("pending").notNull(),
  deputyApproved: int("deputyApproved").default(0).notNull(), // 0 = false, 1 = true
  directorApproved: int("directorApproved").default(0).notNull(),
  requestorName: varchar("requestorName", { length: 255 }),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Request = typeof requests.$inferSelect;
export type InsertRequest = typeof requests.$inferInsert;
