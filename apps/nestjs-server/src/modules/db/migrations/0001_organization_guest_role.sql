ALTER TABLE "member" ALTER COLUMN "role" SET DEFAULT 'guest';
--> statement-breakpoint
UPDATE "member" SET "role" = 'guest' WHERE "role" = 'member';
--> statement-breakpoint
UPDATE "invitation" SET "role" = 'guest' WHERE "role" = 'member' OR "role" IS NULL;
