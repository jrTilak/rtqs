CREATE TABLE "quiz_level_invitation" (
	"level_id" uuid NOT NULL,
	"email" text NOT NULL,
	"invited_at" timestamp with time zone DEFAULT now() NOT NULL,
	"joined_at" timestamp with time zone,
	CONSTRAINT "quiz_level_invitation_level_id_email_pk" PRIMARY KEY("level_id","email")
);
--> statement-breakpoint
CREATE TABLE "quiz_invitation" (
	"quiz_id" uuid NOT NULL,
	"email" text NOT NULL,
	"invited_at" timestamp with time zone DEFAULT now() NOT NULL,
	"joined_at" timestamp with time zone,
	CONSTRAINT "quiz_invitation_quiz_id_email_pk" PRIMARY KEY("quiz_id","email")
);
--> statement-breakpoint
CREATE TABLE "quiz_round_invitation" (
	"round_id" uuid NOT NULL,
	"email" text NOT NULL,
	"invited_at" timestamp with time zone DEFAULT now() NOT NULL,
	"joined_at" timestamp with time zone,
	CONSTRAINT "quiz_round_invitation_round_id_email_pk" PRIMARY KEY("round_id","email")
);
--> statement-breakpoint
ALTER TABLE "quiz_level_invitation" ADD CONSTRAINT "quiz_level_invitation_level_id_quiz_level_id_fk" FOREIGN KEY ("level_id") REFERENCES "public"."quiz_level"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_invitation" ADD CONSTRAINT "quiz_invitation_quiz_id_quiz_id_fk" FOREIGN KEY ("quiz_id") REFERENCES "public"."quiz"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_round_invitation" ADD CONSTRAINT "quiz_round_invitation_round_id_quiz_round_id_fk" FOREIGN KEY ("round_id") REFERENCES "public"."quiz_round"("id") ON DELETE cascade ON UPDATE no action;