ALTER TABLE "topics" ADD COLUMN "icon" text DEFAULT 'lightbulb' NOT NULL;--> statement-breakpoint
UPDATE "topics" SET "icon" = 'database' WHERE "name" = 'Neues CRM-Tool';--> statement-breakpoint
UPDATE "topics" SET "icon" = 'kanban' WHERE "name" = 'Agile Methoden & Scrum';--> statement-breakpoint
UPDATE "topics" SET "icon" = 'bot' WHERE "name" = 'KI-Tools im Alltag';--> statement-breakpoint
UPDATE "topics" SET "icon" = 'workflow' WHERE "name" = 'Interne Prozesse';--> statement-breakpoint
UPDATE "topics" SET "icon" = 'table' WHERE "name" = 'Excel & Daten';
