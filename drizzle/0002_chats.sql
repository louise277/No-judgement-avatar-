CREATE TABLE "chats" (
	"id" serial PRIMARY KEY NOT NULL,
	"question_id" integer NOT NULL,
	"helper_id" integer NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"is_solution" boolean DEFAULT false NOT NULL,
	"points_awarded" integer DEFAULT 0 NOT NULL,
	"helper_celebrated" boolean DEFAULT false NOT NULL,
	"asker_read_at" timestamp with time zone,
	"helper_read_at" timestamp with time zone,
	"demo_step" integer DEFAULT 0 NOT NULL,
	"demo_due_at" timestamp with time zone,
	"is_sample" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "answers" ADD COLUMN "chat_id" integer;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "sample_key" text;--> statement-breakpoint
ALTER TABLE "chats" ADD CONSTRAINT "chats_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats" ADD CONSTRAINT "chats_helper_id_users_id_fk" FOREIGN KEY ("helper_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "chats_question_idx" ON "chats" USING btree ("question_id");--> statement-breakpoint
CREATE UNIQUE INDEX "chats_question_helper_uq" ON "chats" USING btree ("question_id","helper_id");--> statement-breakpoint
ALTER TABLE "answers" ADD CONSTRAINT "answers_chat_id_chats_id_fk" FOREIGN KEY ("chat_id") REFERENCES "public"."chats"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "answers_chat_idx" ON "answers" USING btree ("chat_id");--> statement-breakpoint
-- Bestehende Antworten (V1/V2) in Chats umwandeln: ein Chat pro Frage und helfender Person.
INSERT INTO "chats" ("question_id", "helper_id", "status", "is_solution", "is_sample", "created_at", "helper_celebrated")
SELECT a."question_id", a."author_id",
  CASE WHEN q."solved" THEN 'closed' ELSE 'open' END,
  bool_or(a."helpful"), bool_or(a."is_sample"), min(a."created_at"), true
FROM "answers" a JOIN "questions" q ON q."id" = a."question_id"
WHERE a."author_id" <> q."author_id"
GROUP BY a."question_id", a."author_id", q."solved";--> statement-breakpoint
UPDATE "answers" a SET "chat_id" = c."id" FROM "chats" c
WHERE c."question_id" = a."question_id" AND c."helper_id" = a."author_id";--> statement-breakpoint
-- Rückfragen der fragenden Person landen im ersten Chat der Frage.
UPDATE "answers" a SET "chat_id" = (SELECT min(c."id") FROM "chats" c WHERE c."question_id" = a."question_id")
WHERE a."chat_id" IS NULL;
