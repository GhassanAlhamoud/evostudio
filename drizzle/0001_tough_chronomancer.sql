CREATE TABLE `challenges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`tier` enum('novice','intermediate','expert') DEFAULT 'novice',
	`problemType` varchar(100),
	`datasetUrl` varchar(500),
	`hints` json,
	`targetFitness` float,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `challenges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `generationHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`runId` int NOT NULL,
	`generation` int NOT NULL,
	`bestFitness` float NOT NULL,
	`avgFitness` float NOT NULL,
	`worstFitness` float NOT NULL,
	`diversityScore` float NOT NULL,
	`surrogateAccuracy` float,
	`constraintViolations` int DEFAULT 0,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `generationHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `optimizationRuns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`algorithmConfig` json,
	`startTime` timestamp,
	`endTime` timestamp,
	`status` enum('pending','running','paused','completed','stopped','failed') NOT NULL DEFAULT 'pending',
	`bestFitness` float,
	`generationsCompleted` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `optimizationRuns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `problemDefinitions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`genomeStructure` json,
	`constraints` json,
	`dataSources` json,
	`visualizationConfig` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `problemDefinitions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`problemType` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `solutions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`runId` int NOT NULL,
	`generation` int NOT NULL,
	`genome` json,
	`fitness` float NOT NULL,
	`constraintViolations` int DEFAULT 0,
	`parentIds` json,
	`isBest` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `solutions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100),
	`problemType` varchar(100),
	`genomeStructure` json,
	`constraints` json,
	`algorithmConfig` json,
	`visualizationConfig` json,
	`sampleData` json,
	`difficulty` enum('beginner','intermediate','advanced') DEFAULT 'beginner',
	`isReadyToRun` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `templates_id` PRIMARY KEY(`id`)
);
