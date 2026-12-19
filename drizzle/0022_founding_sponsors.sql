CREATE TABLE `founding_sponsors` (
	`email` text PRIMARY KEY NOT NULL,
	`name` text,
	`token` text NOT NULL,
	`status` text DEFAULT 'invited' NOT NULL,
	`display_name` text,
	`url` text,
	`invited_at` integer,
	`reminded_at` integer,
	`responded_at` integer,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `founding_sponsors_token_unique` ON `founding_sponsors` (`token`);