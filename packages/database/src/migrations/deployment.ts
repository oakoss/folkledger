import { migrate } from './migrations.ts';
import type { Store } from '../store.ts';
import { expectedHistory, readinessQuery, requireReady } from './readiness.ts';

export { sqliteDeployment, d1Deployment } from './migrations.ts';

export const release = [
  {
    name: '001-reed-host',
    statements: [
      'CREATE TABLE reed_host(marker INTEGER PRIMARY KEY CHECK(marker = 77))',
      'INSERT INTO reed_host VALUES (77)',
    ],
  },
  {
    name: '002-auth',
    statements: [
      "CREATE TABLE `account` (\n\t`id` text PRIMARY KEY,\n\t`account_id` text NOT NULL,\n\t`provider_id` text NOT NULL,\n\t`user_id` text NOT NULL,\n\t`access_token` text,\n\t`refresh_token` text,\n\t`id_token` text,\n\t`access_token_expires_at` integer,\n\t`refresh_token_expires_at` integer,\n\t`scope` text,\n\t`password` text,\n\t`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,\n\t`updated_at` integer NOT NULL,\n\tCONSTRAINT `fk_account_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE\n);\n",
      'CREATE TABLE `passkey` (\n\t`id` text PRIMARY KEY,\n\t`name` text,\n\t`public_key` text NOT NULL,\n\t`user_id` text NOT NULL,\n\t`credential_id` text NOT NULL,\n\t`counter` integer NOT NULL,\n\t`device_type` text NOT NULL,\n\t`backed_up` integer NOT NULL,\n\t`transports` text,\n\t`created_at` integer,\n\t`aaguid` text,\n\tCONSTRAINT `fk_passkey_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE\n);\n',
      "CREATE TABLE `session` (\n\t`id` text PRIMARY KEY,\n\t`expires_at` integer NOT NULL,\n\t`token` text NOT NULL UNIQUE,\n\t`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,\n\t`updated_at` integer NOT NULL,\n\t`ip_address` text,\n\t`user_agent` text,\n\t`user_id` text NOT NULL,\n\tCONSTRAINT `fk_session_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE\n);\n",
      'CREATE TABLE `two_factor` (\n\t`id` text PRIMARY KEY,\n\t`secret` text NOT NULL,\n\t`backup_codes` text NOT NULL,\n\t`user_id` text NOT NULL,\n\t`verified` integer DEFAULT true,\n\t`failed_verification_count` integer DEFAULT 0,\n\t`locked_until` integer,\n\tCONSTRAINT `fk_two_factor_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE\n);\n',
      "CREATE TABLE `user` (\n\t`id` text PRIMARY KEY,\n\t`name` text NOT NULL,\n\t`email` text NOT NULL UNIQUE,\n\t`email_verified` integer DEFAULT false NOT NULL,\n\t`image` text,\n\t`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,\n\t`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,\n\t`two_factor_enabled` integer DEFAULT false\n);\n",
      "CREATE TABLE `verification` (\n\t`id` text PRIMARY KEY,\n\t`identifier` text NOT NULL,\n\t`value` text NOT NULL,\n\t`expires_at` integer NOT NULL,\n\t`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,\n\t`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL\n);\n",
      'CREATE INDEX `account_userId_idx` ON `account` (`user_id`);',
      'CREATE INDEX `passkey_userId_idx` ON `passkey` (`user_id`);',
      'CREATE INDEX `passkey_credentialID_idx` ON `passkey` (`credential_id`);',
      'CREATE INDEX `session_userId_idx` ON `session` (`user_id`);',
      'CREATE INDEX `twoFactor_secret_idx` ON `two_factor` (`secret`);',
      'CREATE INDEX `twoFactor_userId_idx` ON `two_factor` (`user_id`);',
      'CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);',
    ],
  },
  {
    name: '003-reed-access',
    statements: [
      'CREATE TABLE reed_owner (singleton INTEGER PRIMARY KEY CHECK(singleton = 1), user_id TEXT NOT NULL UNIQUE REFERENCES user(id))',
      "CREATE TABLE tree_grant (user_id TEXT NOT NULL REFERENCES user(id), tree_id TEXT NOT NULL, actor_id TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision > 0), permission TEXT NOT NULL CHECK(permission IN ('read','write','revoked')), PRIMARY KEY(user_id, tree_id))",
    ],
  },
  {
    name: '004-reed-preview',
    statements: [
      'CREATE TABLE preview_question (tree_id TEXT NOT NULL, id TEXT NOT NULL, title TEXT NOT NULL, revision INTEGER NOT NULL, PRIMARY KEY(tree_id,id))',
      'CREATE TABLE preview_fragment (tree_id TEXT NOT NULL, question_id TEXT NOT NULL, id TEXT NOT NULL, locator TEXT NOT NULL, reading TEXT NOT NULL, permitted INTEGER NOT NULL CHECK(permitted IN (0,1)), attachment_key TEXT NOT NULL, PRIMARY KEY(tree_id,question_id,id), FOREIGN KEY(tree_id,question_id) REFERENCES preview_question(tree_id,id))',
    ],
  },
  {
    name: '005-question-revisions',
    statements: [
      'CREATE TABLE question_revision (tree_id TEXT NOT NULL, question_id TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision > 0), title TEXT NOT NULL, actor_id TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(tree_id,question_id,revision))',
      'CREATE TABLE question_audit (operation_id TEXT PRIMARY KEY NOT NULL, user_id TEXT NOT NULL, actor_id TEXT NOT NULL, grant_revision INTEGER NOT NULL, tree_id TEXT NOT NULL, question_id TEXT NOT NULL, revision INTEGER NOT NULL, recorded_at TEXT NOT NULL, FOREIGN KEY(tree_id,question_id,revision) REFERENCES question_revision(tree_id,question_id,revision))',
      'CREATE TABLE question_receipt (operation_id TEXT PRIMARY KEY NOT NULL REFERENCES question_audit(operation_id), expires_at INTEGER NOT NULL)',
      "CREATE TABLE question_work (operation_id TEXT PRIMARY KEY NOT NULL REFERENCES question_audit(operation_id), kind TEXT NOT NULL CHECK(kind='indexQuestion'))",
    ],
  },
  {
    name: '006-reed-sources',
    statements: [
      `CREATE TABLE source_event (
        operation_id TEXT PRIMARY KEY NOT NULL, tree_id TEXT NOT NULL, question_id TEXT NOT NULL,
        question_revision INTEGER NOT NULL, fragment_id TEXT NOT NULL, source_revision INTEGER NOT NULL CHECK(source_revision=1),
        user_id TEXT NOT NULL, actor_id TEXT NOT NULL, grant_revision INTEGER NOT NULL,
        action TEXT NOT NULL CHECK(action IN ('imported','located','inspected','checked','reviewed','withdrawn')),
        recorded_at TEXT NOT NULL, expires_at INTEGER NOT NULL, intent_digest TEXT NOT NULL,
        content TEXT, digest TEXT, locator TEXT, wording TEXT, acquisition TEXT, rights TEXT CHECK(rights IN ('private','tree')),
        CHECK(action!='imported' OR (content IS NOT NULL AND digest IS NOT NULL AND locator IS NOT NULL AND wording IS NOT NULL AND acquisition IS NOT NULL AND rights IS NOT NULL)),
        FOREIGN KEY(tree_id,question_id,question_revision) REFERENCES question_revision(tree_id,question_id,revision),
        UNIQUE(tree_id,question_id,fragment_id,action)
      )`,
      'CREATE INDEX source_question_idx ON source_event(tree_id,question_id,action)',
    ],
  },
  {
    name: '007-reed-citations',
    statements: [
      `CREATE TABLE reed_citation (
        operation_id TEXT PRIMARY KEY NOT NULL, tree_id TEXT NOT NULL, question_id TEXT NOT NULL,
        question_revision INTEGER NOT NULL, fragment_id TEXT NOT NULL, source_revision INTEGER NOT NULL CHECK(source_revision=1),
        actor_id TEXT NOT NULL, user_id TEXT NOT NULL, grant_revision INTEGER NOT NULL,
        recorded_at TEXT NOT NULL, expires_at INTEGER NOT NULL, intent_digest TEXT NOT NULL,
        reading TEXT, origin_id TEXT,
        CHECK((reading IS NULL) != (origin_id IS NULL)), CHECK(origin_id != fragment_id),
        FOREIGN KEY(tree_id,question_id,question_revision) REFERENCES question_revision(tree_id,question_id,revision),
        UNIQUE(tree_id,question_id,fragment_id)
      )`,
    ],
  },
  {
    name: '008-reed-searches',
    statements: [
      `CREATE TABLE reed_search (
        operation_id TEXT PRIMARY KEY NOT NULL, tree_id TEXT NOT NULL, question_id TEXT NOT NULL,
        question_revision INTEGER NOT NULL, fragment_id TEXT NOT NULL, source_revision INTEGER NOT NULL CHECK(source_revision=1),
        actor_id TEXT NOT NULL, user_id TEXT NOT NULL, grant_revision INTEGER NOT NULL,
        recorded_at TEXT NOT NULL, expires_at INTEGER NOT NULL, intent_digest TEXT NOT NULL,
        repository TEXT NOT NULL, collection TEXT NOT NULL, jurisdiction TEXT NOT NULL,
        terms TEXT NOT NULL, coverage TEXT NOT NULL, restriction TEXT NOT NULL, next_step TEXT NOT NULL,
        outcome TEXT NOT NULL CHECK(outcome IN ('discovered','examined','inaccessible','unexamined','noResults')),
        FOREIGN KEY(tree_id,question_id,question_revision) REFERENCES question_revision(tree_id,question_id,revision)
      )`,
      'CREATE INDEX reed_search_history ON reed_search(tree_id,question_id,user_id,actor_id)',
    ],
  },
  {
    name: '009-reed-corrections',
    statements: [
      `CREATE TABLE reed_correction (
        operation_id TEXT PRIMARY KEY NOT NULL, tree_id TEXT NOT NULL, question_id TEXT NOT NULL,
        question_revision INTEGER NOT NULL, fragment_id TEXT NOT NULL, source_revision INTEGER NOT NULL,
        actor_id TEXT NOT NULL, user_id TEXT NOT NULL, grant_revision INTEGER NOT NULL,
        recorded_at TEXT NOT NULL, expires_at INTEGER NOT NULL, intent_digest TEXT NOT NULL,
        action TEXT NOT NULL CHECK(action IN ('propose','accept','decline','replace')),
        proposal_id TEXT UNIQUE REFERENCES reed_correction(operation_id),
        replacement_id TEXT, locator TEXT NOT NULL, digest TEXT NOT NULL, base INTEGER NOT NULL CHECK(base>0),
        original TEXT NOT NULL, proposed TEXT, reason TEXT,
        CHECK((action IN ('accept','decline')) = (proposal_id IS NOT NULL)),
        CHECK((action='replace') = (replacement_id IS NOT NULL)),
        CHECK(action='replace' OR (proposed IS NOT NULL AND reason IS NOT NULL)),
        FOREIGN KEY(tree_id,question_id,question_revision) REFERENCES question_revision(tree_id,question_id,revision)
      )`,
      'CREATE INDEX correction_history ON reed_correction(tree_id,question_id,fragment_id,action,base)',
      `CREATE TABLE reed_refresh (
        operation_id TEXT NOT NULL REFERENCES reed_correction(operation_id),
        dependent TEXT NOT NULL, PRIMARY KEY(operation_id,dependent)
      )`,
    ],
  },
  {
    name: '010-reed-identity',
    statements: [
      `CREATE VIEW reed_references(id,revision,locator,wording,origin) AS VALUES
        ('H',1,'Household list, row 8','Martha Reid household, 7 Sample Lane',NULL),
        ('P',1,'Residence register, entry 42','Martha Reid, 7 Sample Lane, Nashville',NULL),
        ('U',1,NULL,'Martha Reid lived at 7 Sample Lane.','P')`,
      `CREATE TABLE reed_identity (
        operation_id TEXT PRIMARY KEY NOT NULL, tree_id TEXT NOT NULL, question_id TEXT NOT NULL,
        question_revision INTEGER NOT NULL, fragment_id TEXT NOT NULL, origin_id TEXT NOT NULL,
        source_revision INTEGER NOT NULL, reading_revision INTEGER NOT NULL,
        actor_id TEXT NOT NULL, user_id TEXT NOT NULL, grant_revision INTEGER NOT NULL,
        recorded_at TEXT NOT NULL, expires_at INTEGER NOT NULL, intent_digest TEXT NOT NULL,
        left_id TEXT NOT NULL, right_id TEXT NOT NULL, basis TEXT NOT NULL, dependencies TEXT NOT NULL,
        decision TEXT NOT NULL CHECK(decision IN ('link','neither')),
        FOREIGN KEY(tree_id,question_id,question_revision) REFERENCES question_revision(tree_id,question_id,revision),
        UNIQUE(tree_id,question_id,fragment_id,actor_id,user_id,decision)
      )`,
      `CREATE TABLE reed_dependency (
        link_id TEXT NOT NULL REFERENCES reed_identity(operation_id),
        node TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision>0),
        inputs TEXT NOT NULL CHECK(json_valid(inputs)), subject TEXT, wording TEXT NOT NULL,
        PRIMARY KEY(link_id,node,revision)
      )`,
      `CREATE TABLE reed_connection (
        link_id TEXT NOT NULL REFERENCES reed_identity(operation_id),
        left_id TEXT NOT NULL, right_id TEXT NOT NULL,
        PRIMARY KEY(link_id,left_id,right_id), CHECK(left_id<>right_id)
      )`,
      `CREATE TRIGGER reed_link_exercise AFTER INSERT ON reed_identity WHEN NEW.decision='link'
        BEGIN
          INSERT INTO reed_dependency VALUES
            (NEW.operation_id,'J',1,'["O","L"]',NEW.right_id,'Martha Reid worked as a clerk.'),
            (NEW.operation_id,'K',1,'["L","H"]',NEW.right_id,'Proposed member of the Reid household'),
            (NEW.operation_id,'S',1,'["J"]',NEW.right_id,'Martha worked as a clerk in Nashville.'),
            (NEW.operation_id,'T',1,'["J","U"]',NEW.right_id,'Martha lived at 7 Sample Lane and worked as a clerk.');
          INSERT INTO reed_dependency VALUES
            (NEW.operation_id,'X',1,'["L"]',NULL,'Which name belongs on this note?'),
            (NEW.operation_id,'Y',1,'["H"]',NEW.right_id,'Clarify the household locator as row 8.');
        END`,
    ],
  },
  {
    name: '011-reed-withdrawal',
    statements: [
      `CREATE TABLE reed_withdrawal (
        operation_id TEXT PRIMARY KEY NOT NULL, link_id TEXT UNIQUE NOT NULL REFERENCES reed_identity(operation_id),
        tree_id TEXT NOT NULL, question_id TEXT NOT NULL, question_revision INTEGER NOT NULL,
        fragment_id TEXT NOT NULL, origin_id TEXT NOT NULL, reading_revision INTEGER NOT NULL,
        user_id TEXT NOT NULL, actor_id TEXT NOT NULL, grant_revision INTEGER NOT NULL,
        recorded_at TEXT NOT NULL, expires_at INTEGER NOT NULL, intent_digest TEXT NOT NULL,
        snapshot TEXT NOT NULL, basis TEXT NOT NULL, effects TEXT NOT NULL CHECK(json_valid(effects)),
        FOREIGN KEY(tree_id,question_id,question_revision) REFERENCES question_revision(tree_id,question_id,revision)
      )`,
      `CREATE TABLE reed_impact (
        link_id TEXT NOT NULL REFERENCES reed_withdrawal(link_id), node TEXT NOT NULL, revision INTEGER NOT NULL,
        outcome TEXT NOT NULL CHECK(outcome IN ('review','private','keep')), surviving TEXT NOT NULL,
        PRIMARY KEY(link_id,node),
        FOREIGN KEY(link_id,node,revision) REFERENCES reed_dependency(link_id,node,revision)
      )`,
      `CREATE TRIGGER reed_apply_withdrawal AFTER INSERT ON reed_withdrawal
        BEGIN
          INSERT INTO reed_impact
          SELECT NEW.link_id,value->>'node',value->>'revision',value->>'outcome',value->'surviving'
          FROM json_each(NEW.effects);
        END`,
    ],
  },
  {
    name: '012-reed-arguments',
    statements: [
      `CREATE TABLE reed_argument (
        operation_id TEXT PRIMARY KEY NOT NULL, tree_id TEXT NOT NULL, question_id TEXT NOT NULL,
        question_revision INTEGER NOT NULL, fragment_id TEXT NOT NULL, origin_id TEXT NOT NULL,
        user_id TEXT NOT NULL, actor_id TEXT NOT NULL, grant_revision INTEGER NOT NULL,
        recorded_at TEXT NOT NULL, expires_at INTEGER NOT NULL, intent_digest TEXT NOT NULL,
        version INTEGER NOT NULL CHECK(version>0), reading_revision INTEGER NOT NULL, evidence TEXT NOT NULL CHECK(json_valid(evidence)),
        reasoning TEXT, conflict TEXT, draft_id TEXT UNIQUE REFERENCES reed_argument(operation_id),
        decision TEXT CHECK(decision IN ('accept','reject','defer')), rationale TEXT,
        CHECK((draft_id IS NULL AND reasoning IS NOT NULL AND conflict IS NOT NULL AND decision IS NULL AND rationale IS NULL)
          OR (draft_id IS NOT NULL AND decision IS NOT NULL AND rationale IS NOT NULL AND reasoning IS NULL AND conflict IS NULL)),
        UNIQUE(tree_id,question_id,user_id,actor_id,fragment_id,version),
        FOREIGN KEY(tree_id,question_id,question_revision) REFERENCES question_revision(tree_id,question_id,revision)
      )`,
    ],
  },
  {
    name: '013-reed-editions',
    statements: [
      `CREATE TABLE reed_edition (
        operation_id TEXT PRIMARY KEY NOT NULL, tree_id TEXT NOT NULL, question_id TEXT NOT NULL,
        fragment_id TEXT NOT NULL, origin_id TEXT NOT NULL, user_id TEXT NOT NULL, actor_id TEXT NOT NULL,
        grant_revision INTEGER NOT NULL, recorded_at TEXT NOT NULL, expires_at INTEGER NOT NULL,
        intent_digest TEXT NOT NULL, snapshot TEXT NOT NULL, report TEXT NOT NULL CHECK(json_valid(report)),
        UNIQUE(tree_id,question_id,user_id,actor_id,fragment_id,snapshot)
      )`,
    ],
  },
  {
    name: '014-bell-review',
    statements: [
      `CREATE TABLE bell_event (
        sequence INTEGER PRIMARY KEY, operation_id TEXT NOT NULL UNIQUE,
        user_id TEXT NOT NULL REFERENCES user(id), actor_id TEXT NOT NULL,
        grant_revision INTEGER NOT NULL, recorded_at TEXT NOT NULL,
        prior TEXT NOT NULL UNIQUE, kind TEXT NOT NULL CHECK(kind IN ('rename','restrict','withdraw','neither')),
        subject TEXT NOT NULL CHECK(subject IN ('a','b','entry')),
        detail TEXT NOT NULL
      )`,
      `INSERT INTO tree_grant(user_id,tree_id,actor_id,revision,permission)
       SELECT user_id,'bell',lower(hex(randomblob(16))),1,'write' FROM reed_owner`,
    ],
  },
  {
    name: '015-workspaces',
    statements: [
      'CREATE TABLE `workspace` (\n\t`tree_id` text PRIMARY KEY NOT NULL,\n\t`label` text NOT NULL,\n\t`study` text,\n\t`comparison` text,\n\tCONSTRAINT "study_valid" CHECK(study IS NULL OR json_valid(study)),\n\tCONSTRAINT "comparison_valid" CHECK(comparison IS NULL OR json_valid(comparison))\n)',
      'INSERT INTO workspace(tree_id,label,study,comparison)\nSELECT DISTINCT tree_id,CASE tree_id WHEN \'reed\' THEN \'Reed tree\' WHEN \'bell\' THEN \'Bell tree\' WHEN \'control\' THEN \'Mill tree\' ELSE tree_id END,\nCASE WHEN tree_id=\'reed\' THEN \'{"linkKey":"L","directoryContext":{"name":"M. Reed","occupation":"clerk","language":"en","script":"Latn","place":"Nashville","date":"1904","precision":"year","calendar":"Gregorian","identity":"uncertain","leads":["Cedar Quay Goods","18 Example Row"]},"originals":{"76e347ab016fdca9dcb970b5eb53080c939ccd41f34e77c35202edfc78f77458":{"locator":"Directory, page 118","wording":"M. Reed, clerk","kind":"directory","context":{"name":"M. Reed","occupation":"clerk","language":"en","script":"Latn","place":"Nashville","date":"1904","precision":"year","calendar":"Gregorian","identity":"uncertain","leads":["Cedar Quay Goods","18 Example Row"]}},"19f9dc4d29897fc1ddc42cdcc5fa16be957544e5158441cc58bc9d1c0b71eef3":{"locator":"Index, entry 17","wording":"Mary","kind":"index"}},"searches":{"indexQuery":{"repository":"Reed study archive","jurisdiction":"Nashville, Tennessee","collection":"Directory index","coverage":"1904 · Reed entries","restriction":"Index only","outcome":"discovered","nextStep":"Inspect directory page 118."},"pageInspection":{"repository":"Reed study archive","jurisdiction":"Nashville, Tennessee","collection":"City directory","coverage":"1904 · page 118 only","restriction":"Study copy","outcome":"examined","nextStep":"Check the license register and partnership filings."},"license":{"repository":"Reed study archive","jurisdiction":"Nashville, Tennessee","collection":"Business license register","coverage":"1904 · volume requested, no pages examined","restriction":"Volume unavailable for consultation","outcome":"inaccessible","nextStep":"Request the volume again. Check partnership filings in parallel."},"partnership":{"repository":"Reed study archive","jurisdiction":"Nashville, Tennessee","collection":"Partnership filings","coverage":"1904 · catalog index only","restriction":"Originals available in the reading room only","outcome":"unexamined","nextStep":"Request the original filing for inspection."},"partnershipEmpty":{"repository":"Reed study archive","jurisdiction":"Nashville, Tennessee","collection":"Partnership filings","coverage":"1904 · catalog index only","restriction":"Originals available in the reading room only","outcome":"noResults","nextStep":"Check alternate spellings and the unindexed volumes."}},"reading":"Mary Reed","indexTerms":"Reed","dependencies":[["J",["O","L"],true,"Martha Reid worked as a clerk."],["K",["L","H"],true,"Proposed member of the Reid household"],["S",["J"],true,"Martha worked as a clerk in Nashville."],["T",["J","U"],true,"Martha lived at 7 Sample Lane and worked as a clerk."],["X",["L"],false,"Which name belongs on this note?"],["Y",["H"],true,"Clarify the household locator as row 8."]],"references":[["H",1,"Household list, row 8","Martha Reid household, 7 Sample Lane",null],["P",1,"Residence register, entry 42","Martha Reid, 7 Sample Lane, Nashville",null],["U",1,null,"Martha Reid lived at 7 Sample Lane.","P"]]}\' END,\nCASE WHEN tree_id=\'bell\' THEN \'{"household":{"citation":"Nashville census, 1910, household 12 · 14 Pine Street","lines":["Thomas Bell, head.","Alex Bell, 19, boarder."],"copy":"Copied tree, household 12 · Alex Bell, son of Thomas Bell"},"people":[{"name":"Alex Bell","id":"a","parent":"Ruth Bell","birth":1891},{"name":"Alex Bell","id":"b","parent":"Henry Bell","birth":1893}],"attributed":"a"}\' END FROM tree_grant',
      'DROP VIEW reed_references',
      'DROP TRIGGER reed_link_exercise',
      "CREATE VIEW study_reference AS SELECT tree_id,value->>0 AS id,value->>1 AS revision,value->>2 AS locator,value->>3 AS wording,value->>4 AS origin FROM workspace,json_each(study,'$.references')",
      "CREATE TRIGGER link_dependencies AFTER INSERT ON reed_identity WHEN NEW.decision='link'\nBEGIN\nINSERT INTO reed_dependency(link_id,node,revision,inputs,subject,wording)\nSELECT NEW.operation_id,value->>0,1,value->1,CASE WHEN value->>2 THEN NEW.right_id END,value->>3\nFROM workspace,json_each(study,'$.dependencies') WHERE tree_id=NEW.tree_id;\nEND",
    ],
  },
  {
    name: '016-comparison-history',
    statements: [
      "CREATE TABLE `comparison_event` (\n\t`sequence` integer PRIMARY KEY,\n\t`tree_id` text NOT NULL,\n\t`operation_id` text NOT NULL CONSTRAINT `comparison_event_operation_id_unique` UNIQUE,\n\t`user_id` text NOT NULL,\n\t`actor_id` text NOT NULL,\n\t`grant_revision` integer NOT NULL,\n\t`recorded_at` text NOT NULL,\n\t`prior` text NOT NULL,\n\t`kind` text NOT NULL,\n\t`subject` text NOT NULL,\n\t`detail` text NOT NULL,\n\tCONSTRAINT `fk_comparison_event_tree_id_workspace_tree_id_fk` FOREIGN KEY (`tree_id`) REFERENCES `workspace`(`tree_id`),\n\tCONSTRAINT `fk_comparison_event_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`),\n\tCONSTRAINT `comparison_event_prior_unique` UNIQUE(`tree_id`,`prior`),\n\tCONSTRAINT \"comparison_event_check_33\" CHECK(kind IN ('rename','restrict','withdraw','neither')),\n\tCONSTRAINT \"comparison_event_check_34\" CHECK(subject IN ('a','b','entry'))\n)",
      'CREATE INDEX `comparison_history` ON `comparison_event` (`tree_id`,`sequence`)',
      "INSERT INTO comparison_event(sequence,tree_id,operation_id,user_id,actor_id,grant_revision,recorded_at,prior,kind,subject,detail) SELECT sequence,'bell',operation_id,user_id,actor_id,grant_revision,recorded_at,prior,kind,subject,detail FROM bell_event",
      'DROP TABLE bell_event',
    ],
  },
  {
    name: '017-auth-ids',
    statements: [
      'PRAGMA defer_foreign_keys=ON',
      'CREATE TABLE auth_rebuild_guard (\n  known_objects INTEGER NOT NULL CONSTRAINT unexpected_object CHECK(known_objects=1),\n  valid_ids INTEGER NOT NULL CONSTRAINT null_auth_id CHECK(valid_ids=1)\n)',
      "INSERT INTO auth_rebuild_guard SELECT\n  NOT EXISTS (\n    SELECT 1 FROM sqlite_schema\n    WHERE sql IS NOT NULL AND name NOT GLOB 'sqlite_*'\n      AND NOT (type='table' AND name='_cf_KV')\n      AND name NOT IN (\n        'auth_rebuild_guard',\n        'account',\n        'account_userId_idx',\n        'comparison_event',\n        'comparison_history',\n        'correction_history',\n        'folkledger_migrations',\n        'link_dependencies',\n        'passkey',\n        'passkey_credentialID_idx',\n        'passkey_userId_idx',\n        'preview_fragment',\n        'preview_question',\n        'question_audit',\n        'question_receipt',\n        'question_revision',\n        'question_work',\n        'reed_apply_withdrawal',\n        'reed_argument',\n        'reed_citation',\n        'reed_connection',\n        'reed_correction',\n        'reed_dependency',\n        'reed_edition',\n        'reed_host',\n        'reed_identity',\n        'reed_impact',\n        'reed_owner',\n        'reed_refresh',\n        'reed_search',\n        'reed_search_history',\n        'reed_withdrawal',\n        'session',\n        'session_userId_idx',\n        'source_event',\n        'source_question_idx',\n        'study_reference',\n        'tree_grant',\n        'twoFactor_secret_idx',\n        'twoFactor_userId_idx',\n        'two_factor',\n        'user',\n        'verification',\n        'verification_identifier_idx',\n        'workspace'\n      )\n  ),\n  NOT EXISTS (SELECT 1 FROM user WHERE id IS NULL)\n  AND NOT EXISTS (SELECT 1 FROM account WHERE id IS NULL)\n  AND NOT EXISTS (SELECT 1 FROM passkey WHERE id IS NULL)\n  AND NOT EXISTS (SELECT 1 FROM session WHERE id IS NULL)\n  AND NOT EXISTS (SELECT 1 FROM two_factor WHERE id IS NULL)\n  AND NOT EXISTS (SELECT 1 FROM verification WHERE id IS NULL)",
      'DROP TABLE auth_rebuild_guard',
      'CREATE TABLE stage_user AS SELECT id,name,email,email_verified,image,created_at,updated_at,two_factor_enabled FROM user',
      'CREATE TABLE stage_account AS SELECT id,account_id,provider_id,user_id,access_token,refresh_token,id_token,access_token_expires_at,refresh_token_expires_at,scope,password,created_at,updated_at FROM account',
      'CREATE TABLE stage_session AS SELECT id,expires_at,token,created_at,updated_at,ip_address,user_agent,user_id FROM session',
      'CREATE TABLE stage_verification AS SELECT id,identifier,value,expires_at,created_at,updated_at FROM verification',
      'CREATE TABLE stage_passkey AS SELECT id,name,public_key,user_id,credential_id,counter,device_type,backed_up,transports,created_at,aaguid FROM passkey',
      'CREATE TABLE stage_two_factor AS SELECT id,secret,backup_codes,user_id,verified,failed_verification_count,locked_until FROM two_factor',
      'DROP TABLE two_factor',
      'DROP TABLE passkey',
      'DROP TABLE verification',
      'DROP TABLE session',
      'DROP TABLE account',
      'DROP TABLE user',
      "CREATE TABLE `account` (\n\t`id` text PRIMARY KEY NOT NULL,\n\t`account_id` text NOT NULL,\n\t`provider_id` text NOT NULL,\n\t`user_id` text NOT NULL,\n\t`access_token` text,\n\t`refresh_token` text,\n\t`id_token` text,\n\t`access_token_expires_at` integer,\n\t`refresh_token_expires_at` integer,\n\t`scope` text,\n\t`password` text,\n\t`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,\n\t`updated_at` integer NOT NULL,\n\tCONSTRAINT `fk_account_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE\n);\n",
      'CREATE TABLE `passkey` (\n\t`id` text PRIMARY KEY NOT NULL,\n\t`name` text,\n\t`public_key` text NOT NULL,\n\t`user_id` text NOT NULL,\n\t`credential_id` text NOT NULL,\n\t`counter` integer NOT NULL,\n\t`device_type` text NOT NULL,\n\t`backed_up` integer NOT NULL,\n\t`transports` text,\n\t`created_at` integer,\n\t`aaguid` text,\n\tCONSTRAINT `fk_passkey_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE\n);\n',
      "CREATE TABLE `session` (\n\t`id` text PRIMARY KEY NOT NULL,\n\t`expires_at` integer NOT NULL,\n\t`token` text NOT NULL UNIQUE,\n\t`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,\n\t`updated_at` integer NOT NULL,\n\t`ip_address` text,\n\t`user_agent` text,\n\t`user_id` text NOT NULL,\n\tCONSTRAINT `fk_session_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE\n);\n",
      'CREATE TABLE `two_factor` (\n\t`id` text PRIMARY KEY NOT NULL,\n\t`secret` text NOT NULL,\n\t`backup_codes` text NOT NULL,\n\t`user_id` text NOT NULL,\n\t`verified` integer DEFAULT true,\n\t`failed_verification_count` integer DEFAULT 0,\n\t`locked_until` integer,\n\tCONSTRAINT `fk_two_factor_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE\n);\n',
      "CREATE TABLE `user` (\n\t`id` text PRIMARY KEY NOT NULL,\n\t`name` text NOT NULL,\n\t`email` text NOT NULL UNIQUE,\n\t`email_verified` integer DEFAULT false NOT NULL,\n\t`image` text,\n\t`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,\n\t`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,\n\t`two_factor_enabled` integer DEFAULT false\n);\n",
      "CREATE TABLE `verification` (\n\t`id` text PRIMARY KEY NOT NULL,\n\t`identifier` text NOT NULL,\n\t`value` text NOT NULL,\n\t`expires_at` integer NOT NULL,\n\t`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,\n\t`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL\n);\n",
      'INSERT INTO user(id,name,email,email_verified,image,created_at,updated_at,two_factor_enabled) SELECT id,name,email,email_verified,image,created_at,updated_at,two_factor_enabled FROM stage_user',
      'INSERT INTO account(id,account_id,provider_id,user_id,access_token,refresh_token,id_token,access_token_expires_at,refresh_token_expires_at,scope,password,created_at,updated_at) SELECT id,account_id,provider_id,user_id,access_token,refresh_token,id_token,access_token_expires_at,refresh_token_expires_at,scope,password,created_at,updated_at FROM stage_account',
      'INSERT INTO session(id,expires_at,token,created_at,updated_at,ip_address,user_agent,user_id) SELECT id,expires_at,token,created_at,updated_at,ip_address,user_agent,user_id FROM stage_session',
      'INSERT INTO verification(id,identifier,value,expires_at,created_at,updated_at) SELECT id,identifier,value,expires_at,created_at,updated_at FROM stage_verification',
      'INSERT INTO passkey(id,name,public_key,user_id,credential_id,counter,device_type,backed_up,transports,created_at,aaguid) SELECT id,name,public_key,user_id,credential_id,counter,device_type,backed_up,transports,created_at,aaguid FROM stage_passkey',
      'INSERT INTO two_factor(id,secret,backup_codes,user_id,verified,failed_verification_count,locked_until) SELECT id,secret,backup_codes,user_id,verified,failed_verification_count,locked_until FROM stage_two_factor',
      'CREATE INDEX `account_userId_idx` ON `account` (`user_id`)',
      'CREATE INDEX `passkey_userId_idx` ON `passkey` (`user_id`)',
      'CREATE INDEX `passkey_credentialID_idx` ON `passkey` (`credential_id`)',
      'CREATE INDEX `session_userId_idx` ON `session` (`user_id`)',
      'CREATE INDEX `twoFactor_secret_idx` ON `two_factor` (`secret`)',
      'CREATE INDEX `twoFactor_userId_idx` ON `two_factor` (`user_id`)',
      'CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`)',
      'DROP TABLE stage_user',
      'DROP TABLE stage_account',
      'DROP TABLE stage_session',
      'DROP TABLE stage_verification',
      'DROP TABLE stage_passkey',
      'DROP TABLE stage_two_factor',
    ],
  },
] as const;

export async function deploy(store: Store) {
  await migrate(store, release, expectedHistory);
  requireReady(await store.read(readinessQuery));
}
