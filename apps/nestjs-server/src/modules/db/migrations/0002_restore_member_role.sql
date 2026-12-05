ALTER TABLE "member" ALTER COLUMN "role" SET DEFAULT 'member';
--> statement-breakpoint
UPDATE "member" SET "role" = 'member' WHERE "role" = 'guest';
--> statement-breakpoint
UPDATE "invitation" SET "role" = 'member' WHERE "role" = 'guest';
