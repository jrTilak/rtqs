CREATE TABLE "quiz_level" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quiz_id" uuid NOT NULL,
	"title" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quiz_question" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"round_id" uuid NOT NULL,
	"prompt" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quiz_round" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"level_id" uuid NOT NULL,
	"title" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "quiz_level" ADD CONSTRAINT "quiz_level_quiz_id_quiz_id_fk" FOREIGN KEY ("quiz_id") REFERENCES "public"."quiz"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_question" ADD CONSTRAINT "quiz_question_round_id_quiz_round_id_fk" FOREIGN KEY ("round_id") REFERENCES "public"."quiz_round"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_round" ADD CONSTRAINT "quiz_round_level_id_quiz_level_id_fk" FOREIGN KEY ("level_id") REFERENCES "public"."quiz_level"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "quiz_level_order_idx" ON "quiz_level" USING btree ("quiz_id","position");--> statement-breakpoint
CREATE INDEX "quiz_question_order_idx" ON "quiz_question" USING btree ("round_id","position");--> statement-breakpoint
CREATE INDEX "quiz_round_order_idx" ON "quiz_round" USING btree ("level_id","position");