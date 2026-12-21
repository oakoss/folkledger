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
] as const;

export async function deploy(store: Store) {
  await migrate(store, release, expectedHistory);
  requireReady(await store.read(readinessQuery));
}
