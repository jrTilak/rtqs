CREATE TABLE "gmail_connection" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"google_subject" text NOT NULL,
	"email" text NOT NULL,
	"refresh_token" text NOT NULL,
	"is_primary" boolean NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "gmail_connection_organization_id_google_subject_unique" UNIQUE("organization_id","google_subject")
);
--> statement-breakpoint
CREATE TABLE "gmail_consent" (
	"session_id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"state_hash" text NOT NULL,
	"verifier" text NOT NULL,
	"expires_at" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "gmail_connection" ADD CONSTRAINT "gmail_connection_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gmail_consent" ADD CONSTRAINT "gmail_consent_session_id_session_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."session"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gmail_consent" ADD CONSTRAINT "gmail_consent_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "gmail_one_primary_per_org" ON "gmail_connection" USING btree ("organization_id") WHERE "gmail_connection"."is_primary";