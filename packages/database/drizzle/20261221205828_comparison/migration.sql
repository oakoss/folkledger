CREATE TABLE `comparison_event` (
	`sequence` integer PRIMARY KEY,
	`tree_id` text NOT NULL,
	`operation_id` text NOT NULL CONSTRAINT `comparison_event_operation_id_unique` UNIQUE,
	`user_id` text NOT NULL,
	`actor_id` text NOT NULL,
	`grant_revision` integer NOT NULL,
	`recorded_at` text NOT NULL,
	`prior` text NOT NULL,
	`kind` text NOT NULL,
	`subject` text NOT NULL,
	`detail` text NOT NULL,
	CONSTRAINT `fk_comparison_event_tree_id_workspace_tree_id_fk` FOREIGN KEY (`tree_id`) REFERENCES `workspace`(`tree_id`),
	CONSTRAINT `fk_comparison_event_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`),
	CONSTRAINT `comparison_event_prior_unique` UNIQUE(`tree_id`,`prior`),
	CONSTRAINT "comparison_event_check_33" CHECK(kind IN ('rename','restrict','withdraw','neither')),
	CONSTRAINT "comparison_event_check_34" CHECK(subject IN ('a','b','entry'))
);
--> statement-breakpoint
CREATE INDEX `comparison_history` ON `comparison_event` (`tree_id`,`sequence`);
--> statement-breakpoint
INSERT INTO comparison_event(sequence,tree_id,operation_id,user_id,actor_id,grant_revision,recorded_at,prior,kind,subject,detail) SELECT sequence,'bell',operation_id,user_id,actor_id,grant_revision,recorded_at,prior,kind,subject,detail FROM bell_event;
--> statement-breakpoint
DROP TABLE bell_event;
