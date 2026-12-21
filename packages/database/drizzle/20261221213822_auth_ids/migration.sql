PRAGMA defer_foreign_keys=ON;
--> statement-breakpoint
CREATE TABLE auth_rebuild_guard (
  known_objects INTEGER NOT NULL CONSTRAINT unexpected_object CHECK(known_objects=1),
  valid_ids INTEGER NOT NULL CONSTRAINT null_auth_id CHECK(valid_ids=1)
);
--> statement-breakpoint
INSERT INTO auth_rebuild_guard SELECT
  NOT EXISTS (
    SELECT 1 FROM sqlite_schema
    WHERE sql IS NOT NULL AND name NOT GLOB 'sqlite_*'
      AND NOT (type='table' AND name='_cf_KV')
      AND name NOT IN (
        'auth_rebuild_guard',
        'account',
        'account_userId_idx',
        'comparison_event',
        'comparison_history',
        'correction_history',
        'folkledger_migrations',
        'link_dependencies',
        'passkey',
        'passkey_credentialID_idx',
        'passkey_userId_idx',
        'preview_fragment',
        'preview_question',
        'question_audit',
        'question_receipt',
        'question_revision',
        'question_work',
        'reed_apply_withdrawal',
        'reed_argument',
        'reed_citation',
        'reed_connection',
        'reed_correction',
        'reed_dependency',
        'reed_edition',
        'reed_host',
        'reed_identity',
        'reed_impact',
        'reed_owner',
        'reed_refresh',
        'reed_search',
        'reed_search_history',
        'reed_withdrawal',
        'session',
        'session_userId_idx',
        'source_event',
        'source_question_idx',
        'study_reference',
        'tree_grant',
        'twoFactor_secret_idx',
        'twoFactor_userId_idx',
        'two_factor',
        'user',
        'verification',
        'verification_identifier_idx',
        'workspace'
      )
  ),
  NOT EXISTS (SELECT 1 FROM user WHERE id IS NULL)
  AND NOT EXISTS (SELECT 1 FROM account WHERE id IS NULL)
  AND NOT EXISTS (SELECT 1 FROM passkey WHERE id IS NULL)
  AND NOT EXISTS (SELECT 1 FROM session WHERE id IS NULL)
  AND NOT EXISTS (SELECT 1 FROM two_factor WHERE id IS NULL)
  AND NOT EXISTS (SELECT 1 FROM verification WHERE id IS NULL);
--> statement-breakpoint
DROP TABLE auth_rebuild_guard;
--> statement-breakpoint
CREATE TABLE stage_user AS SELECT id,name,email,email_verified,image,created_at,updated_at,two_factor_enabled FROM user;
--> statement-breakpoint
CREATE TABLE stage_account AS SELECT id,account_id,provider_id,user_id,access_token,refresh_token,id_token,access_token_expires_at,refresh_token_expires_at,scope,password,created_at,updated_at FROM account;
--> statement-breakpoint
CREATE TABLE stage_session AS SELECT id,expires_at,token,created_at,updated_at,ip_address,user_agent,user_id FROM session;
--> statement-breakpoint
CREATE TABLE stage_verification AS SELECT id,identifier,value,expires_at,created_at,updated_at FROM verification;
--> statement-breakpoint
CREATE TABLE stage_passkey AS SELECT id,name,public_key,user_id,credential_id,counter,device_type,backed_up,transports,created_at,aaguid FROM passkey;
--> statement-breakpoint
CREATE TABLE stage_two_factor AS SELECT id,secret,backup_codes,user_id,verified,failed_verification_count,locked_until FROM two_factor;
--> statement-breakpoint
DROP TABLE two_factor;
--> statement-breakpoint
DROP TABLE passkey;
--> statement-breakpoint
DROP TABLE verification;
--> statement-breakpoint
DROP TABLE session;
--> statement-breakpoint
DROP TABLE account;
--> statement-breakpoint
DROP TABLE user;
--> statement-breakpoint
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
;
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
;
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
;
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
;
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
;
--> statement-breakpoint
CREATE TABLE `verification` (
	`id` text PRIMARY KEY NOT NULL,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
;
--> statement-breakpoint
INSERT INTO user(id,name,email,email_verified,image,created_at,updated_at,two_factor_enabled) SELECT id,name,email,email_verified,image,created_at,updated_at,two_factor_enabled FROM stage_user;
--> statement-breakpoint
INSERT INTO account(id,account_id,provider_id,user_id,access_token,refresh_token,id_token,access_token_expires_at,refresh_token_expires_at,scope,password,created_at,updated_at) SELECT id,account_id,provider_id,user_id,access_token,refresh_token,id_token,access_token_expires_at,refresh_token_expires_at,scope,password,created_at,updated_at FROM stage_account;
--> statement-breakpoint
INSERT INTO session(id,expires_at,token,created_at,updated_at,ip_address,user_agent,user_id) SELECT id,expires_at,token,created_at,updated_at,ip_address,user_agent,user_id FROM stage_session;
--> statement-breakpoint
INSERT INTO verification(id,identifier,value,expires_at,created_at,updated_at) SELECT id,identifier,value,expires_at,created_at,updated_at FROM stage_verification;
--> statement-breakpoint
INSERT INTO passkey(id,name,public_key,user_id,credential_id,counter,device_type,backed_up,transports,created_at,aaguid) SELECT id,name,public_key,user_id,credential_id,counter,device_type,backed_up,transports,created_at,aaguid FROM stage_passkey;
--> statement-breakpoint
INSERT INTO two_factor(id,secret,backup_codes,user_id,verified,failed_verification_count,locked_until) SELECT id,secret,backup_codes,user_id,verified,failed_verification_count,locked_until FROM stage_two_factor;
--> statement-breakpoint
CREATE INDEX `account_userId_idx` ON `account` (`user_id`);
--> statement-breakpoint
CREATE INDEX `passkey_userId_idx` ON `passkey` (`user_id`);
--> statement-breakpoint
CREATE INDEX `passkey_credentialID_idx` ON `passkey` (`credential_id`);
--> statement-breakpoint
CREATE INDEX `session_userId_idx` ON `session` (`user_id`);
--> statement-breakpoint
CREATE INDEX `twoFactor_secret_idx` ON `two_factor` (`secret`);
--> statement-breakpoint
CREATE INDEX `twoFactor_userId_idx` ON `two_factor` (`user_id`);
--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);
--> statement-breakpoint
DROP TABLE stage_user;
--> statement-breakpoint
DROP TABLE stage_account;
--> statement-breakpoint
DROP TABLE stage_session;
--> statement-breakpoint
DROP TABLE stage_verification;
--> statement-breakpoint
DROP TABLE stage_passkey;
--> statement-breakpoint
DROP TABLE stage_two_factor;
