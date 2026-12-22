INSERT INTO reed_host(marker) VALUES (77);
--> statement-breakpoint
CREATE TRIGGER reed_apply_withdrawal AFTER INSERT ON reed_withdrawal
        BEGIN
          INSERT INTO reed_impact
          SELECT NEW.link_id,value->>'node',value->>'revision',value->>'outcome',value->'surviving'
          FROM json_each(NEW.effects);
        END;
--> statement-breakpoint
CREATE VIEW study_reference AS SELECT tree_id,value->>0 AS id,value->>1 AS revision,value->>2 AS locator,value->>3 AS wording,value->>4 AS origin FROM workspace,json_each(study,'$.references');
--> statement-breakpoint
CREATE TRIGGER link_dependencies AFTER INSERT ON reed_identity WHEN NEW.decision='link'
BEGIN
INSERT INTO reed_dependency(link_id,node,revision,inputs,subject,wording)
SELECT NEW.operation_id,value->>0,1,value->1,CASE WHEN value->>2 THEN NEW.right_id END,value->>3
FROM workspace,json_each(study,'$.dependencies') WHERE tree_id=NEW.tree_id;
END;
