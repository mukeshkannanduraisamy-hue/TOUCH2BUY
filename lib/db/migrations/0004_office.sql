ALTER TABLE "orders" ADD COLUMN "team_note" text;--> statement-breakpoint
ALTER TABLE "variants" ADD COLUMN "active" boolean DEFAULT true NOT NULL;