CREATE TABLE `workspace` (
	`tree_id` text PRIMARY KEY NOT NULL,
	`label` text NOT NULL,
	`study` text,
	`comparison` text,
	CONSTRAINT "study_valid" CHECK(study IS NULL OR json_valid(study)),
	CONSTRAINT "comparison_valid" CHECK(comparison IS NULL OR json_valid(comparison))
);
--> statement-breakpoint
INSERT INTO workspace(tree_id,label,study,comparison)
SELECT DISTINCT tree_id,CASE tree_id WHEN 'reed' THEN 'Reed tree' WHEN 'bell' THEN 'Bell tree' WHEN 'control' THEN 'Mill tree' ELSE tree_id END,
CASE WHEN tree_id='reed' THEN '{"linkKey":"L","directoryContext":{"name":"M. Reed","occupation":"clerk","language":"en","script":"Latn","place":"Nashville","date":"1904","precision":"year","calendar":"Gregorian","identity":"uncertain","leads":["Cedar Quay Goods","18 Example Row"]},"originals":{"76e347ab016fdca9dcb970b5eb53080c939ccd41f34e77c35202edfc78f77458":{"locator":"Directory, page 118","wording":"M. Reed, clerk","kind":"directory","context":{"name":"M. Reed","occupation":"clerk","language":"en","script":"Latn","place":"Nashville","date":"1904","precision":"year","calendar":"Gregorian","identity":"uncertain","leads":["Cedar Quay Goods","18 Example Row"]}},"19f9dc4d29897fc1ddc42cdcc5fa16be957544e5158441cc58bc9d1c0b71eef3":{"locator":"Index, entry 17","wording":"Mary","kind":"index"}},"searches":{"indexQuery":{"repository":"Reed study archive","jurisdiction":"Nashville, Tennessee","collection":"Directory index","coverage":"1904 · Reed entries","restriction":"Index only","outcome":"discovered","nextStep":"Inspect directory page 118."},"pageInspection":{"repository":"Reed study archive","jurisdiction":"Nashville, Tennessee","collection":"City directory","coverage":"1904 · page 118 only","restriction":"Study copy","outcome":"examined","nextStep":"Check the license register and partnership filings."},"license":{"repository":"Reed study archive","jurisdiction":"Nashville, Tennessee","collection":"Business license register","coverage":"1904 · volume requested, no pages examined","restriction":"Volume unavailable for consultation","outcome":"inaccessible","nextStep":"Request the volume again. Check partnership filings in parallel."},"partnership":{"repository":"Reed study archive","jurisdiction":"Nashville, Tennessee","collection":"Partnership filings","coverage":"1904 · catalog index only","restriction":"Originals available in the reading room only","outcome":"unexamined","nextStep":"Request the original filing for inspection."},"partnershipEmpty":{"repository":"Reed study archive","jurisdiction":"Nashville, Tennessee","collection":"Partnership filings","coverage":"1904 · catalog index only","restriction":"Originals available in the reading room only","outcome":"noResults","nextStep":"Check alternate spellings and the unindexed volumes."}},"reading":"Mary Reed","indexTerms":"Reed","dependencies":[["J",["O","L"],true,"Martha Reid worked as a clerk."],["K",["L","H"],true,"Proposed member of the Reid household"],["S",["J"],true,"Martha worked as a clerk in Nashville."],["T",["J","U"],true,"Martha lived at 7 Sample Lane and worked as a clerk."],["X",["L"],false,"Which name belongs on this note?"],["Y",["H"],true,"Clarify the household locator as row 8."]],"references":[["H",1,"Household list, row 8","Martha Reid household, 7 Sample Lane",null],["P",1,"Residence register, entry 42","Martha Reid, 7 Sample Lane, Nashville",null],["U",1,null,"Martha Reid lived at 7 Sample Lane.","P"]]}' END,
CASE WHEN tree_id='bell' THEN '{"household":{"citation":"Nashville census, 1910, household 12 · 14 Pine Street","lines":["Thomas Bell, head.","Alex Bell, 19, boarder."],"copy":"Copied tree, household 12 · Alex Bell, son of Thomas Bell"},"people":[{"name":"Alex Bell","id":"a","parent":"Ruth Bell","birth":1891},{"name":"Alex Bell","id":"b","parent":"Henry Bell","birth":1893}],"attributed":"a"}' END FROM tree_grant;
--> statement-breakpoint
DROP VIEW reed_references;
--> statement-breakpoint
DROP TRIGGER reed_link_exercise;
--> statement-breakpoint
CREATE VIEW study_reference AS SELECT tree_id,value->>0 AS id,value->>1 AS revision,value->>2 AS locator,value->>3 AS wording,value->>4 AS origin FROM workspace,json_each(study,'$.references');
--> statement-breakpoint
CREATE TRIGGER link_dependencies AFTER INSERT ON reed_identity WHEN NEW.decision='link'
BEGIN
INSERT INTO reed_dependency(link_id,node,revision,inputs,subject,wording)
SELECT NEW.operation_id,value->>0,1,value->1,CASE WHEN value->>2 THEN NEW.right_id END,value->>3
FROM workspace,json_each(study,'$.dependencies') WHERE tree_id=NEW.tree_id;
END;
