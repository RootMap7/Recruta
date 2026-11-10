CREATE TYPE "public"."reminder_kind" AS ENUM('client_call', 'follow_up', 'deadline', 'other');--> statement-breakpoint
ALTER TABLE "reminders" ADD COLUMN "kind" "reminder_kind" DEFAULT 'other' NOT NULL;--> statement-breakpoint
ALTER TABLE "reminders" ADD COLUMN "notes" text;--> statement-breakpoint
CREATE INDEX "interviews_date_idx" ON "interviews" USING btree ("date");