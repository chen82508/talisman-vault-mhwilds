CREATE TABLE `charm_comments` (
	`id` text PRIMARY KEY NOT NULL,
	`charm_id` text,
	`weapon_id` text,
	`board_scope` text DEFAULT 'charm' NOT NULL,
	`user_id` text NOT NULL,
	`body` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer,
	FOREIGN KEY (`charm_id`) REFERENCES `charms`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`weapon_id`) REFERENCES `weapons`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_comments_charm` ON `charm_comments` (`charm_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_comments_weapon_scope` ON `charm_comments` (`weapon_id`,`board_scope`);--> statement-breakpoint
CREATE TABLE `charm_votes` (
	`id` text PRIMARY KEY NOT NULL,
	`charm_id` text NOT NULL,
	`weapon_id` text,
	`user_id` text NOT NULL,
	`proposed_tier` text NOT NULL,
	`comment_note` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`charm_id`) REFERENCES `charms`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`weapon_id`) REFERENCES `weapons`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_votes_charm_weapon` ON `charm_votes` (`charm_id`,`weapon_id`);--> statement-breakpoint
CREATE INDEX `idx_votes_user` ON `charm_votes` (`user_id`);--> statement-breakpoint
CREATE TABLE `charms` (
	`id` text PRIMARY KEY NOT NULL,
	`ruleset_version` text DEFAULT 'base-v1' NOT NULL,
	`rarity_id` text,
	`slot_1_skill_id` text,
	`slot_2_skill_id` text,
	`slot_3_skill_id` text,
	`decoration_pattern` text,
	`signature_key` text NOT NULL,
	`focus_tag` text DEFAULT 'current_meta' NOT NULL,
	`is_rule_verified` integer DEFAULT 1 NOT NULL,
	`notes_zh_tw` text,
	`notes_ja` text,
	`notes_en` text,
	`created_by_user_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`rarity_id`) REFERENCES `rulesets`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`slot_1_skill_id`) REFERENCES `skills`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`slot_2_skill_id`) REFERENCES `skills`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`slot_3_skill_id`) REFERENCES `skills`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `charms_signature_key_unique` ON `charms` (`signature_key`);--> statement-breakpoint
CREATE INDEX `idx_charms_version_focus` ON `charms` (`ruleset_version`,`focus_tag`);--> statement-breakpoint
CREATE TABLE `cross_weapon_summary` (
	`charm_id` text PRIMARY KEY NOT NULL,
	`ruleset_version` text DEFAULT 'base-v1' NOT NULL,
	`summary_tier` text NOT NULL,
	`s_count` integer DEFAULT 0 NOT NULL,
	`a_count` integer DEFAULT 0 NOT NULL,
	`b_count` integer DEFAULT 0 NOT NULL,
	`c_count` integer DEFAULT 0 NOT NULL,
	`promotion_reason` text NOT NULL,
	`computed_at` integer NOT NULL,
	FOREIGN KEY (`charm_id`) REFERENCES `charms`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_summary_version_tier` ON `cross_weapon_summary` (`ruleset_version`,`summary_tier`);--> statement-breakpoint
CREATE TABLE `rulesets` (
	`id` text PRIMARY KEY NOT NULL,
	`ruleset_version` text DEFAULT 'base-v1' NOT NULL,
	`rarity_code` text NOT NULL,
	`drop_rate_percent` integer NOT NULL,
	`name_en` text NOT NULL,
	`name_ja` text NOT NULL,
	`name_zh_tw` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_rulesets_version` ON `rulesets` (`ruleset_version`);--> statement-breakpoint
CREATE TABLE `skill_groups` (
	`id` text PRIMARY KEY NOT NULL,
	`ruleset_version` text DEFAULT 'base-v1' NOT NULL,
	`code` text NOT NULL,
	`name_en` text NOT NULL,
	`name_ja` text NOT NULL,
	`name_zh_tw` text NOT NULL,
	`slot_category` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_skill_groups_version_code` ON `skill_groups` (`ruleset_version`,`code`);--> statement-breakpoint
CREATE TABLE `skills` (
	`id` text PRIMARY KEY NOT NULL,
	`group_id` text NOT NULL,
	`skill_key` text NOT NULL,
	`level` integer DEFAULT 1 NOT NULL,
	`name_en` text NOT NULL,
	`name_ja` text NOT NULL,
	`name_zh_tw` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`group_id`) REFERENCES `skill_groups`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_skills_group` ON `skills` (`group_id`);--> statement-breakpoint
CREATE INDEX `idx_skills_key` ON `skills` (`skill_key`);--> statement-breakpoint
CREATE TABLE `talisman_slot_rules` (
	`id` text PRIMARY KEY NOT NULL,
	`ruleset_id` text NOT NULL,
	`slot_1_group_id` text NOT NULL,
	`slot_2_group_id` text NOT NULL,
	`slot_3_group_id` text,
	`valid_decorations_json` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`ruleset_id`) REFERENCES `rulesets`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`slot_1_group_id`) REFERENCES `skill_groups`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`slot_2_group_id`) REFERENCES `skill_groups`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`slot_3_group_id`) REFERENCES `skill_groups`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_slot_rules_ruleset` ON `talisman_slot_rules` (`ruleset_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`discord_id` text NOT NULL,
	`discord_username` text NOT NULL,
	`discord_global_name` text,
	`discord_avatar_hash` text,
	`role` text DEFAULT 'member' NOT NULL,
	`created_at` integer NOT NULL,
	`last_login_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_discord_id_unique` ON `users` (`discord_id`);--> statement-breakpoint
CREATE TABLE `weapon_charm_tiers` (
	`id` text PRIMARY KEY NOT NULL,
	`charm_id` text NOT NULL,
	`weapon_id` text NOT NULL,
	`tier` text NOT NULL,
	`rationale_zh_tw` text,
	`rationale_ja` text,
	`rationale_en` text,
	`updated_by_user_id` text,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`charm_id`) REFERENCES `charms`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`weapon_id`) REFERENCES `weapons`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`updated_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_weapon_charm_tier` ON `weapon_charm_tiers` (`charm_id`,`weapon_id`);--> statement-breakpoint
CREATE INDEX `idx_wct_weapon_tier` ON `weapon_charm_tiers` (`weapon_id`,`tier`);--> statement-breakpoint
CREATE TABLE `weapons` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name_en` text NOT NULL,
	`name_ja` text NOT NULL,
	`name_zh_tw` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `weapons_slug_unique` ON `weapons` (`slug`);