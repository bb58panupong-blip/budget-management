CREATE TABLE `activities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`name` text NOT NULL,
	`budgetRegular` decimal(15,2) NOT NULL DEFAULT '0',
	`budgetActivity` decimal(15,2) NOT NULL DEFAULT '0',
	`budgetMaintenance` decimal(15,2) NOT NULL DEFAULT '0',
	`budgetRevenue` decimal(15,2) NOT NULL DEFAULT '0',
	`usedRegular` decimal(15,2) NOT NULL DEFAULT '0',
	`usedActivity` decimal(15,2) NOT NULL DEFAULT '0',
	`usedMaintenance` decimal(15,2) NOT NULL DEFAULT '0',
	`usedRevenue` decimal(15,2) NOT NULL DEFAULT '0',
	`borrowedRegular` decimal(15,2) NOT NULL DEFAULT '0',
	`borrowedActivity` decimal(15,2) NOT NULL DEFAULT '0',
	`borrowedMaintenance` decimal(15,2) NOT NULL DEFAULT '0',
	`borrowedRevenue` decimal(15,2) NOT NULL DEFAULT '0',
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `activities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` text NOT NULL,
	`department` varchar(100) NOT NULL,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`activityId` int NOT NULL,
	`requestType` enum('purchase','borrow','withdraw','clear') NOT NULL,
	`description` text NOT NULL,
	`amount` decimal(15,2) NOT NULL,
	`budgetType` text,
	`status` enum('pending','budget_cut','deputy_approved','director_approved','completed','rejected') NOT NULL DEFAULT 'pending',
	`deputyApproved` int NOT NULL DEFAULT 0,
	`directorApproved` int NOT NULL DEFAULT 0,
	`requestorName` varchar(255),
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('admin','planner-1','planner-2','planner-3','planner-4','planner-5','planner-6','planner-7','planner-8','budget-general','budget-special','finance','deputy','director','viewer') NOT NULL DEFAULT 'viewer';--> statement-breakpoint
ALTER TABLE `users` ADD `department` varchar(100);