CREATE TABLE `account` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`user_id` text NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` integer,
	`refresh_token_expires_at` integer,
	`scope` text,
	`password` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_account_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `passkey` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`public_key` text NOT NULL,
	`user_id` text NOT NULL,
	`credential_id` text NOT NULL,
	`counter` integer NOT NULL,
	`device_type` text NOT NULL,
	`backed_up` integer NOT NULL,
	`transports` text,
	`created_at` integer,
	`aaguid` text,
	CONSTRAINT `fk_passkey_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` text PRIMARY KEY NOT NULL,
	`expires_at` integer NOT NULL,
	`token` text NOT NULL UNIQUE,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`user_id` text NOT NULL,
	CONSTRAINT `fk_session_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `two_factor` (
	`id` text PRIMARY KEY NOT NULL,
	`secret` text NOT NULL,
	`backup_codes` text NOT NULL,
	`user_id` text NOT NULL,
	`verified` integer DEFAULT true,
	`failed_verification_count` integer DEFAULT 0,
	`locked_until` integer,
	CONSTRAINT `fk_two_factor_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL UNIQUE,
	`email_verified` integer DEFAULT false NOT NULL,
	`image` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`two_factor_enabled` integer DEFAULT false
);
--> statement-breakpoint
CREATE TABLE `verification` (
	`id` text PRIMARY KEY NOT NULL,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tree_grant` (
	`user_id` text NOT NULL,
	`tree_id` text NOT NULL,
	`actor_id` text NOT NULL,
	`revision` integer NOT NULL,
	`permission` text NOT NULL,
	CONSTRAINT `tree_grant_pk` PRIMARY KEY(`user_id`, `tree_id`),
	CONSTRAINT `fk_tree_grant_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`),
	CONSTRAINT "tree_grant_check_3" CHECK(revision > 0),
	CONSTRAINT "tree_grant_check_4" CHECK(permission IN ('read','write','revoked'))
);
--> statement-breakpoint
CREATE TABLE `reed_host` (
	`marker` integer PRIMARY KEY,
	CONSTRAINT "reed_host_check_1" CHECK(marker = 77)
);
--> statement-breakpoint
CREATE TABLE `reed_owner` (
	`singleton` integer PRIMARY KEY,
	`user_id` text NOT NULL CONSTRAINT `reed_owner_user_id_unique` UNIQUE,
	CONSTRAINT `fk_reed_owner_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`),
	CONSTRAINT "reed_owner_check_2" CHECK(singleton = 1)
);
--> statement-breakpoint
CREATE TABLE `workspace` (
	`tree_id` text PRIMARY KEY NOT NULL,
	`label` text NOT NULL,
	`study` text,
	`comparison` text,
	CONSTRAINT "study_valid" CHECK(study IS NULL OR json_valid(study)),
	CONSTRAINT "comparison_valid" CHECK(comparison IS NULL OR json_valid(comparison))
);
--> statement-breakpoint
CREATE TABLE `question_audit` (
	`operation_id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`actor_id` text NOT NULL,
	`grant_revision` integer NOT NULL,
	`tree_id` text NOT NULL,
	`question_id` text NOT NULL,
	`revision` integer NOT NULL,
	`recorded_at` text NOT NULL,
	CONSTRAINT `fk_question_audit_tree_id_question_id_revision_question_revision_tree_id_question_id_revision_fk` FOREIGN KEY (`tree_id`,`question_id`,`revision`) REFERENCES `question_revision`(`tree_id`,`question_id`,`revision`)
);
--> statement-breakpoint
CREATE TABLE `question_receipt` (
	`operation_id` text PRIMARY KEY NOT NULL,
	`expires_at` integer NOT NULL,
	CONSTRAINT `fk_question_receipt_operation_id_question_audit_operation_id_fk` FOREIGN KEY (`operation_id`) REFERENCES `question_audit`(`operation_id`)
);
--> statement-breakpoint
CREATE TABLE `question_revision` (
	`tree_id` text NOT NULL,
	`question_id` text NOT NULL,
	`revision` integer NOT NULL,
	`title` text NOT NULL,
	`actor_id` text NOT NULL,
	`created_at` text NOT NULL,
	CONSTRAINT `question_revision_pk` PRIMARY KEY(`tree_id`, `question_id`, `revision`),
	CONSTRAINT "question_revision_check_6" CHECK(revision > 0)
);
--> statement-breakpoint
CREATE TABLE `question_work` (
	`operation_id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	CONSTRAINT `fk_question_work_operation_id_question_audit_operation_id_fk` FOREIGN KEY (`operation_id`) REFERENCES `question_audit`(`operation_id`),
	CONSTRAINT "question_work_check_7" CHECK(kind='indexQuestion')
);
--> statement-breakpoint
CREATE TABLE `preview_question` (
	`tree_id` text NOT NULL,
	`id` text NOT NULL,
	`title` text NOT NULL,
	`revision` integer NOT NULL,
	CONSTRAINT `preview_question_pk` PRIMARY KEY(`tree_id`, `id`)
);
--> statement-breakpoint
CREATE TABLE `preview_fragment` (
	`tree_id` text NOT NULL,
	`question_id` text NOT NULL,
	`id` text NOT NULL,
	`locator` text NOT NULL,
	`reading` text NOT NULL,
	`permitted` integer NOT NULL,
	`attachment_key` text NOT NULL,
	CONSTRAINT `preview_fragment_pk` PRIMARY KEY(`tree_id`, `question_id`, `id`),
	CONSTRAINT `fk_preview_fragment_tree_id_question_id_preview_question_tree_id_id_fk` FOREIGN KEY (`tree_id`,`question_id`) REFERENCES `preview_question`(`tree_id`,`id`),
	CONSTRAINT "preview_fragment_check_5" CHECK(permitted IN (0,1))
);
--> statement-breakpoint
CREATE TABLE `reed_citation` (
	`operation_id` text PRIMARY KEY NOT NULL,
	`tree_id` text NOT NULL,
	`question_id` text NOT NULL,
	`question_revision` integer NOT NULL,
	`fragment_id` text NOT NULL,
	`source_revision` integer NOT NULL,
	`actor_id` text NOT NULL,
	`user_id` text NOT NULL,
	`grant_revision` integer NOT NULL,
	`recorded_at` text NOT NULL,
	`expires_at` integer NOT NULL,
	`intent_digest` text NOT NULL,
	`reading` text,
	`origin_id` text,
	CONSTRAINT `fk_reed_citation_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk` FOREIGN KEY (`tree_id`,`question_id`,`question_revision`) REFERENCES `question_revision`(`tree_id`,`question_id`,`revision`),
	CONSTRAINT `reed_citation_tree_id_question_id_fragment_id_unique` UNIQUE(`tree_id`,`question_id`,`fragment_id`),
	CONSTRAINT "reed_citation_check_12" CHECK(source_revision=1),
	CONSTRAINT "reed_citation_check_13" CHECK((reading IS NULL) != (origin_id IS NULL)),
	CONSTRAINT "reed_citation_check_14" CHECK(origin_id != fragment_id)
);
--> statement-breakpoint
CREATE TABLE `reed_search` (
	`operation_id` text PRIMARY KEY NOT NULL,
	`tree_id` text NOT NULL,
	`question_id` text NOT NULL,
	`question_revision` integer NOT NULL,
	`fragment_id` text NOT NULL,
	`source_revision` integer NOT NULL,
	`actor_id` text NOT NULL,
	`user_id` text NOT NULL,
	`grant_revision` integer NOT NULL,
	`recorded_at` text NOT NULL,
	`expires_at` integer NOT NULL,
	`intent_digest` text NOT NULL,
	`repository` text NOT NULL,
	`collection` text NOT NULL,
	`jurisdiction` text NOT NULL,
	`terms` text NOT NULL,
	`coverage` text NOT NULL,
	`restriction` text NOT NULL,
	`next_step` text NOT NULL,
	`outcome` text NOT NULL,
	CONSTRAINT `fk_reed_search_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk` FOREIGN KEY (`tree_id`,`question_id`,`question_revision`) REFERENCES `question_revision`(`tree_id`,`question_id`,`revision`),
	CONSTRAINT "reed_search_check_15" CHECK(source_revision=1),
	CONSTRAINT "reed_search_check_16" CHECK(outcome IN ('discovered','examined','inaccessible','unexamined','noResults'))
);
--> statement-breakpoint
CREATE TABLE `source_event` (
	`operation_id` text PRIMARY KEY NOT NULL,
	`tree_id` text NOT NULL,
	`question_id` text NOT NULL,
	`question_revision` integer NOT NULL,
	`fragment_id` text NOT NULL,
	`source_revision` integer NOT NULL,
	`user_id` text NOT NULL,
	`actor_id` text NOT NULL,
	`grant_revision` integer NOT NULL,
	`action` text NOT NULL,
	`recorded_at` text NOT NULL,
	`expires_at` integer NOT NULL,
	`intent_digest` text NOT NULL,
	`content` text,
	`digest` text,
	`locator` text,
	`wording` text,
	`acquisition` text,
	`rights` text,
	CONSTRAINT `fk_source_event_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk` FOREIGN KEY (`tree_id`,`question_id`,`question_revision`) REFERENCES `question_revision`(`tree_id`,`question_id`,`revision`),
	CONSTRAINT `source_event_tree_id_question_id_fragment_id_action_unique` UNIQUE(`tree_id`,`question_id`,`fragment_id`,`action`),
	CONSTRAINT "source_event_check_8" CHECK(source_revision=1),
	CONSTRAINT "source_event_check_9" CHECK(action IN ('imported','located','inspected','checked','reviewed','withdrawn')),
	CONSTRAINT "source_event_check_10" CHECK(rights IN ('private','tree')),
	CONSTRAINT "source_event_check_11" CHECK(action!='imported' OR (content IS NOT NULL AND digest IS NOT NULL AND locator IS NOT NULL AND wording IS NOT NULL AND acquisition IS NOT NULL AND rights IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE `reed_correction` (
	`operation_id` text PRIMARY KEY NOT NULL,
	`tree_id` text NOT NULL,
	`question_id` text NOT NULL,
	`question_revision` integer NOT NULL,
	`fragment_id` text NOT NULL,
	`source_revision` integer NOT NULL,
	`actor_id` text NOT NULL,
	`user_id` text NOT NULL,
	`grant_revision` integer NOT NULL,
	`recorded_at` text NOT NULL,
	`expires_at` integer NOT NULL,
	`intent_digest` text NOT NULL,
	`action` text NOT NULL,
	`proposal_id` text CONSTRAINT `reed_correction_proposal_id_unique` UNIQUE,
	`replacement_id` text,
	`locator` text NOT NULL,
	`digest` text NOT NULL,
	`base` integer NOT NULL,
	`original` text NOT NULL,
	`proposed` text,
	`reason` text,
	CONSTRAINT `fk_reed_correction_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk` FOREIGN KEY (`tree_id`,`question_id`,`question_revision`) REFERENCES `question_revision`(`tree_id`,`question_id`,`revision`),
	CONSTRAINT `fk_reed_correction_proposal_id_reed_correction_operation_id_fk` FOREIGN KEY (`proposal_id`) REFERENCES `reed_correction`(`operation_id`),
	CONSTRAINT "reed_correction_check_17" CHECK(action IN ('propose','accept','decline','replace')),
	CONSTRAINT "reed_correction_check_18" CHECK(base>0),
	CONSTRAINT "reed_correction_check_19" CHECK((action IN ('accept','decline')) = (proposal_id IS NOT NULL)),
	CONSTRAINT "reed_correction_check_20" CHECK((action='replace') = (replacement_id IS NOT NULL)),
	CONSTRAINT "reed_correction_check_21" CHECK(action='replace' OR (proposed IS NOT NULL AND reason IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE `reed_refresh` (
	`operation_id` text NOT NULL,
	`dependent` text NOT NULL,
	CONSTRAINT `reed_refresh_pk` PRIMARY KEY(`operation_id`, `dependent`),
	CONSTRAINT `fk_reed_refresh_operation_id_reed_correction_operation_id_fk` FOREIGN KEY (`operation_id`) REFERENCES `reed_correction`(`operation_id`)
);
--> statement-breakpoint
CREATE TABLE `reed_connection` (
	`link_id` text NOT NULL,
	`left_id` text NOT NULL,
	`right_id` text NOT NULL,
	CONSTRAINT `reed_connection_pk` PRIMARY KEY(`link_id`, `left_id`, `right_id`),
	CONSTRAINT `fk_reed_connection_link_id_reed_identity_operation_id_fk` FOREIGN KEY (`link_id`) REFERENCES `reed_identity`(`operation_id`),
	CONSTRAINT "reed_connection_check_25" CHECK(left_id<>right_id)
);
--> statement-breakpoint
CREATE TABLE `reed_dependency` (
	`link_id` text NOT NULL,
	`node` text NOT NULL,
	`revision` integer NOT NULL,
	`inputs` text NOT NULL,
	`subject` text,
	`wording` text NOT NULL,
	CONSTRAINT `reed_dependency_pk` PRIMARY KEY(`link_id`, `node`, `revision`),
	CONSTRAINT `fk_reed_dependency_link_id_reed_identity_operation_id_fk` FOREIGN KEY (`link_id`) REFERENCES `reed_identity`(`operation_id`),
	CONSTRAINT "reed_dependency_check_23" CHECK(revision>0),
	CONSTRAINT "reed_dependency_check_24" CHECK(json_valid(inputs))
);
--> statement-breakpoint
CREATE TABLE `reed_identity` (
	`operation_id` text PRIMARY KEY NOT NULL,
	`tree_id` text NOT NULL,
	`question_id` text NOT NULL,
	`question_revision` integer NOT NULL,
	`fragment_id` text NOT NULL,
	`origin_id` text NOT NULL,
	`source_revision` integer NOT NULL,
	`reading_revision` integer NOT NULL,
	`actor_id` text NOT NULL,
	`user_id` text NOT NULL,
	`grant_revision` integer NOT NULL,
	`recorded_at` text NOT NULL,
	`expires_at` integer NOT NULL,
	`intent_digest` text NOT NULL,
	`left_id` text NOT NULL,
	`right_id` text NOT NULL,
	`basis` text NOT NULL,
	`dependencies` text NOT NULL,
	`decision` text NOT NULL,
	CONSTRAINT `fk_reed_identity_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk` FOREIGN KEY (`tree_id`,`question_id`,`question_revision`) REFERENCES `question_revision`(`tree_id`,`question_id`,`revision`),
	CONSTRAINT `reed_identity_tree_id_question_id_fragment_id_actor_id_user_id_decision_unique` UNIQUE(`tree_id`,`question_id`,`fragment_id`,`actor_id`,`user_id`,`decision`),
	CONSTRAINT "reed_identity_check_22" CHECK(decision IN ('link','neither'))
);
--> statement-breakpoint
CREATE TABLE `reed_impact` (
	`link_id` text NOT NULL,
	`node` text NOT NULL,
	`revision` integer NOT NULL,
	`outcome` text NOT NULL,
	`surviving` text NOT NULL,
	CONSTRAINT `reed_impact_pk` PRIMARY KEY(`link_id`, `node`),
	CONSTRAINT `fk_reed_impact_link_id_reed_withdrawal_link_id_fk` FOREIGN KEY (`link_id`) REFERENCES `reed_withdrawal`(`link_id`),
	CONSTRAINT `fk_reed_impact_link_id_node_revision_reed_dependency_link_id_node_revision_fk` FOREIGN KEY (`link_id`,`node`,`revision`) REFERENCES `reed_dependency`(`link_id`,`node`,`revision`),
	CONSTRAINT "reed_impact_check_27" CHECK(outcome IN ('review','private','keep'))
);
--> statement-breakpoint
CREATE TABLE `reed_withdrawal` (
	`operation_id` text PRIMARY KEY NOT NULL,
	`link_id` text NOT NULL CONSTRAINT `reed_withdrawal_link_id_unique` UNIQUE,
	`tree_id` text NOT NULL,
	`question_id` text NOT NULL,
	`question_revision` integer NOT NULL,
	`fragment_id` text NOT NULL,
	`origin_id` text NOT NULL,
	`reading_revision` integer NOT NULL,
	`user_id` text NOT NULL,
	`actor_id` text NOT NULL,
	`grant_revision` integer NOT NULL,
	`recorded_at` text NOT NULL,
	`expires_at` integer NOT NULL,
	`intent_digest` text NOT NULL,
	`snapshot` text NOT NULL,
	`basis` text NOT NULL,
	`effects` text NOT NULL,
	CONSTRAINT `fk_reed_withdrawal_link_id_reed_identity_operation_id_fk` FOREIGN KEY (`link_id`) REFERENCES `reed_identity`(`operation_id`),
	CONSTRAINT `fk_reed_withdrawal_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk` FOREIGN KEY (`tree_id`,`question_id`,`question_revision`) REFERENCES `question_revision`(`tree_id`,`question_id`,`revision`),
	CONSTRAINT "reed_withdrawal_check_26" CHECK(json_valid(effects))
);
--> statement-breakpoint
CREATE TABLE `reed_argument` (
	`operation_id` text PRIMARY KEY NOT NULL,
	`tree_id` text NOT NULL,
	`question_id` text NOT NULL,
	`question_revision` integer NOT NULL,
	`fragment_id` text NOT NULL,
	`origin_id` text NOT NULL,
	`user_id` text NOT NULL,
	`actor_id` text NOT NULL,
	`grant_revision` integer NOT NULL,
	`recorded_at` text NOT NULL,
	`expires_at` integer NOT NULL,
	`intent_digest` text NOT NULL,
	`version` integer NOT NULL,
	`reading_revision` integer NOT NULL,
	`evidence` text NOT NULL,
	`reasoning` text,
	`conflict` text,
	`draft_id` text CONSTRAINT `reed_argument_draft_id_unique` UNIQUE,
	`decision` text,
	`rationale` text,
	CONSTRAINT `fk_reed_argument_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk` FOREIGN KEY (`tree_id`,`question_id`,`question_revision`) REFERENCES `question_revision`(`tree_id`,`question_id`,`revision`),
	CONSTRAINT `fk_reed_argument_draft_id_reed_argument_operation_id_fk` FOREIGN KEY (`draft_id`) REFERENCES `reed_argument`(`operation_id`),
	CONSTRAINT `reed_argument_tree_id_question_id_user_id_actor_id_fragment_id_version_unique` UNIQUE(`tree_id`,`question_id`,`user_id`,`actor_id`,`fragment_id`,`version`),
	CONSTRAINT "reed_argument_check_28" CHECK(version>0),
	CONSTRAINT "reed_argument_check_29" CHECK(json_valid(evidence)),
	CONSTRAINT "reed_argument_check_30" CHECK(decision IN ('accept','reject','defer')),
	CONSTRAINT "reed_argument_check_31" CHECK((draft_id IS NULL AND reasoning IS NOT NULL AND conflict IS NOT NULL AND decision IS NULL AND rationale IS NULL) OR (draft_id IS NOT NULL AND decision IS NOT NULL AND rationale IS NOT NULL AND reasoning IS NULL AND conflict IS NULL))
);
--> statement-breakpoint
CREATE TABLE `reed_edition` (
	`operation_id` text PRIMARY KEY NOT NULL,
	`tree_id` text NOT NULL,
	`question_id` text NOT NULL,
	`fragment_id` text NOT NULL,
	`origin_id` text NOT NULL,
	`user_id` text NOT NULL,
	`actor_id` text NOT NULL,
	`grant_revision` integer NOT NULL,
	`recorded_at` text NOT NULL,
	`expires_at` integer NOT NULL,
	`intent_digest` text NOT NULL,
	`snapshot` text NOT NULL,
	`report` text NOT NULL,
	CONSTRAINT `reed_edition_tree_id_question_id_user_id_actor_id_fragment_id_snapshot_unique` UNIQUE(`tree_id`,`question_id`,`user_id`,`actor_id`,`fragment_id`,`snapshot`),
	CONSTRAINT "reed_edition_check_32" CHECK(json_valid(report))
);
--> statement-breakpoint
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
CREATE INDEX `account_userId_idx` ON `account` (`user_id`);--> statement-breakpoint
CREATE INDEX `passkey_userId_idx` ON `passkey` (`user_id`);--> statement-breakpoint
CREATE INDEX `passkey_credentialID_idx` ON `passkey` (`credential_id`);--> statement-breakpoint
CREATE INDEX `session_userId_idx` ON `session` (`user_id`);--> statement-breakpoint
CREATE INDEX `twoFactor_secret_idx` ON `two_factor` (`secret`);--> statement-breakpoint
CREATE INDEX `twoFactor_userId_idx` ON `two_factor` (`user_id`);--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);--> statement-breakpoint
CREATE INDEX `reed_search_history` ON `reed_search` (`tree_id`,`question_id`,`user_id`,`actor_id`);--> statement-breakpoint
CREATE INDEX `source_question_idx` ON `source_event` (`tree_id`,`question_id`,`action`);--> statement-breakpoint
CREATE INDEX `correction_history` ON `reed_correction` (`tree_id`,`question_id`,`fragment_id`,`action`,`base`);--> statement-breakpoint
CREATE INDEX `comparison_history` ON `comparison_event` (`tree_id`,`sequence`);