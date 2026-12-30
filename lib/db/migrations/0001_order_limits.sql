ALTER TABLE "orders" ADD COLUMN "connection" text;--> statement-breakpoint
CREATE INDEX "orders_connection" ON "orders" USING btree ("connection","created_at");