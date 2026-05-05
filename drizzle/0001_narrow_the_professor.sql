CREATE TABLE `attendants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`counterId` int NOT NULL,
	`status` enum('available','busy','break','offline') NOT NULL DEFAULT 'offline',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `attendants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `calls` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ticketId` int NOT NULL,
	`counterId` int NOT NULL,
	`attendantId` int NOT NULL,
	`calledAt` timestamp NOT NULL DEFAULT (now()),
	`servedAt` timestamp,
	`duration` int,
	CONSTRAINT `calls_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `counters` (
	`id` int AUTO_INCREMENT NOT NULL,
	`number` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`status` enum('available','busy','closed') NOT NULL DEFAULT 'available',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `counters_id` PRIMARY KEY(`id`),
	CONSTRAINT `counters_number_unique` UNIQUE(`number`)
);
--> statement-breakpoint
CREATE TABLE `systemConfig` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lastTicketNumber` int NOT NULL DEFAULT 0,
	`lastResetDate` timestamp NOT NULL DEFAULT (now()),
	`clinicName` varchar(255),
	`clinicCNPJ` varchar(20),
	`clinicPhone` varchar(20),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `systemConfig_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tickets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`number` int NOT NULL,
	`type` enum('normal','preferential') NOT NULL,
	`status` enum('waiting','called','served','cancelled') NOT NULL DEFAULT 'waiting',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`calledAt` timestamp,
	`servedAt` timestamp,
	`counterId` int,
	`attendantId` int,
	CONSTRAINT `tickets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `attendants` ADD CONSTRAINT `attendants_counterId_counters_id_fk` FOREIGN KEY (`counterId`) REFERENCES `counters`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `calls` ADD CONSTRAINT `calls_ticketId_tickets_id_fk` FOREIGN KEY (`ticketId`) REFERENCES `tickets`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `calls` ADD CONSTRAINT `calls_counterId_counters_id_fk` FOREIGN KEY (`counterId`) REFERENCES `counters`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `calls` ADD CONSTRAINT `calls_attendantId_attendants_id_fk` FOREIGN KEY (`attendantId`) REFERENCES `attendants`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tickets` ADD CONSTRAINT `tickets_counterId_counters_id_fk` FOREIGN KEY (`counterId`) REFERENCES `counters`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tickets` ADD CONSTRAINT `tickets_attendantId_attendants_id_fk` FOREIGN KEY (`attendantId`) REFERENCES `attendants`(`id`) ON DELETE set null ON UPDATE no action;