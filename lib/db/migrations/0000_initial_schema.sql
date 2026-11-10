CREATE TYPE "public"."currency" AS ENUM('KES', 'USD');--> statement-breakpoint
CREATE TYPE "public"."fee_type" AS ENUM('percent', 'fixed');--> statement-breakpoint
CREATE TYPE "public"."ad_kind" AS ENUM('linkedin', 'social');--> statement-breakpoint
CREATE TYPE "public"."ad_tone" AS ENUM('professional', 'friendly');--> statement-breakpoint
CREATE TYPE "public"."draft_status" AS ENUM('draft', 'approved');--> statement-breakpoint
CREATE TYPE "public"."job_status" AS ENUM('draft', 'open', 'on_hold', 'filled', 'closed');--> statement-breakpoint
CREATE TYPE "public"."salary_period" AS ENUM('monthly', 'annual');--> statement-breakpoint
CREATE TYPE "public"."work_mode" AS ENUM('onsite', 'hybrid', 'remote');--> statement-breakpoint
CREATE TYPE "public"."candidate_source" AS ENUM('apply_page', 'email', 'whatsapp', 'linkedin', 'referral', 'talent_pool', 'other');--> statement-breakpoint
CREATE TYPE "public"."consent_method" AS ENUM('apply_form', 'email_reply', 'whatsapp_message', 'verbal', 'other');--> statement-breakpoint
CREATE TYPE "public"."interview_type" AS ENUM('phone', 'video', 'in_person');--> statement-breakpoint
CREATE TYPE "public"."stage" AS ENUM('applied', 'screened', 'interview', 'shortlisted', 'submitted', 'client_interview', 'offer', 'placed', 'rejected', 'withdrawn');--> statement-breakpoint
CREATE TYPE "public"."invoice_status" AS ENUM('draft', 'sent', 'paid', 'overdue');--> statement-breakpoint
CREATE TYPE "public"."entity_type" AS ENUM('client', 'job', 'candidate', 'application', 'interview', 'summary', 'submission', 'placement', 'invoice');--> statement-breakpoint
CREATE TYPE "public"."template_kind" AS ENUM('email', 'ad', 'interview');--> statement-breakpoint
CREATE TABLE "client_contacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"name" text NOT NULL,
	"role" text,
	"email" text,
	"phone" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "client_contacts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_name" text NOT NULL,
	"industry" text,
	"location" text,
	"fee_type" "fee_type" DEFAULT 'percent' NOT NULL,
	"fee_percent_bps" integer,
	"fee_fixed_minor" bigint,
	"fee_currency" "currency" DEFAULT 'KES' NOT NULL,
	"payment_terms_days" integer DEFAULT 30 NOT NULL,
	"guarantee_days" integer DEFAULT 90 NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "clients_fee_terms_check" CHECK (("clients"."fee_type" = 'percent' and "clients"."fee_percent_bps" between 0 and 10000)
       or ("clients"."fee_type" = 'fixed' and "clients"."fee_fixed_minor" >= 0)),
	CONSTRAINT "clients_terms_positive_check" CHECK ("clients"."payment_terms_days" >= 0 and "clients"."guarantee_days" >= 0)
);
--> statement-breakpoint
ALTER TABLE "clients" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "job_ads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_id" uuid NOT NULL,
	"kind" "ad_kind" NOT NULL,
	"tone" "ad_tone" DEFAULT 'professional' NOT NULL,
	"content" text NOT NULL,
	"hashtags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_current" boolean DEFAULT false NOT NULL,
	"status" "draft_status" DEFAULT 'draft' NOT NULL,
	"approved_at" timestamp with time zone,
	"model" text,
	"prompt_version" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "job_ads" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"title" text NOT NULL,
	"location" text,
	"work_mode" "work_mode",
	"employment_type" text,
	"salary_min_minor" bigint,
	"salary_max_minor" bigint,
	"salary_currency" "currency" DEFAULT 'KES' NOT NULL,
	"salary_period" "salary_period" DEFAULT 'monthly' NOT NULL,
	"must_haves" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"nice_to_haves" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"min_years" integer,
	"qualifications" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"responsibilities" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"benefits" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"start_date" text,
	"deadline" date,
	"confidential" boolean DEFAULT false NOT NULL,
	"status" "job_status" DEFAULT 'draft' NOT NULL,
	"raw_brief_text" text,
	"questions_for_client" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"apply_slug" text NOT NULL,
	"brief_model" text,
	"brief_prompt_version" text,
	"brief_approved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "jobs_salary_range_check" CHECK ("jobs"."salary_min_minor" is null or "jobs"."salary_max_minor" is null or "jobs"."salary_min_minor" <= "jobs"."salary_max_minor")
);
--> statement-breakpoint
ALTER TABLE "jobs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "candidates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" text NOT NULL,
	"email" text,
	"phone" text,
	"location" text,
	"linkedin_url" text,
	"current_title" text,
	"current_employer" text,
	"years_experience" integer,
	"cv_file_path" text,
	"cv_text" text,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"source" "candidate_source" DEFAULT 'other' NOT NULL,
	"consent_at" timestamp with time zone,
	"consent_method" "consent_method",
	"consent_note" text,
	"last_contacted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "candidates_email_lowercase_check" CHECK ("candidates"."email" = lower("candidates"."email")),
	CONSTRAINT "candidates_phone_e164_check" CHECK ("candidates"."phone" ~ '^\+[1-9][0-9]{6,14}$'),
	CONSTRAINT "candidates_consent_check" CHECK ("candidates"."consent_at" is null or "candidates"."consent_method" is not null)
);
--> statement-breakpoint
ALTER TABLE "candidates" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_id" uuid NOT NULL,
	"candidate_id" uuid NOT NULL,
	"stage" "stage" DEFAULT 'applied' NOT NULL,
	"stage_changed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"score" integer,
	"score_override" integer,
	"knockout_failed" boolean,
	"screening" jsonb,
	"screening_model" text,
	"screening_prompt_version" text,
	"screened_at" timestamp with time zone,
	"board_position" double precision,
	"rejected_reason" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "applications_score_range_check" CHECK ("applications"."score" between 0 and 100 and "applications"."score_override" between 0 and 100)
);
--> statement-breakpoint
ALTER TABLE "applications" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "interviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" uuid NOT NULL,
	"date" timestamp with time zone,
	"type" "interview_type",
	"scorecard" jsonb,
	"overall_impression" text,
	"notes" text,
	"transcript" text,
	"voice_note_path" text,
	"salary_currency" "currency" DEFAULT 'KES' NOT NULL,
	"current_salary_minor" bigint,
	"expected_salary_minor" bigint,
	"notice_period" text,
	"availability" text,
	"reason_for_leaving" text,
	"current_location" text,
	"relocation" text,
	"other_processes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "interviews" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "summaries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" uuid NOT NULL,
	"content" text NOT NULL,
	"status" "draft_status" DEFAULT 'draft' NOT NULL,
	"approved_at" timestamp with time zone,
	"model" text,
	"prompt_version" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "summaries_approval_check" CHECK (("summaries"."status" = 'approved') = ("summaries"."approved_at" is not null))
);
--> statement-breakpoint
ALTER TABLE "summaries" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "invoices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"placement_id" uuid NOT NULL,
	"number" text NOT NULL,
	"issue_date" date NOT NULL,
	"due_date" date NOT NULL,
	"amount_minor" bigint NOT NULL,
	"currency" "currency" DEFAULT 'KES' NOT NULL,
	"status" "invoice_status" DEFAULT 'draft' NOT NULL,
	"candidate_name" text,
	"role_title" text,
	"file_path" text,
	"paid_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invoices_amount_check" CHECK ("invoices"."amount_minor" >= 0),
	CONSTRAINT "invoices_dates_check" CHECK ("invoices"."due_date" >= "invoices"."issue_date")
);
--> statement-breakpoint
ALTER TABLE "invoices" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "placements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" uuid,
	"job_id" uuid NOT NULL,
	"offer_salary_minor" bigint,
	"start_date" date,
	"fee_amount_minor" bigint,
	"currency" "currency" DEFAULT 'KES' NOT NULL,
	"guarantee_end" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "placements" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "submission_applications" (
	"submission_id" uuid NOT NULL,
	"application_id" uuid NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "submission_applications_submission_id_application_id_pk" PRIMARY KEY("submission_id","application_id")
);
--> statement-breakpoint
ALTER TABLE "submission_applications" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "submissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_id" uuid NOT NULL,
	"sent_to_contact_id" uuid,
	"sent_at" timestamp with time zone,
	"pack_file_path" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "submissions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "activity_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_type" "entity_type" NOT NULL,
	"entity_id" uuid NOT NULL,
	"action" text NOT NULL,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "activity_log" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "reminders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"due_at" timestamp with time zone NOT NULL,
	"title" text NOT NULL,
	"related_type" "entity_type",
	"related_id" uuid,
	"done" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "reminders" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "templates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "template_kind" NOT NULL,
	"name" text NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "templates" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "client_contacts" ADD CONSTRAINT "client_contacts_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_ads" ADD CONSTRAINT "job_ads_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_candidate_id_candidates_id_fk" FOREIGN KEY ("candidate_id") REFERENCES "public"."candidates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interviews" ADD CONSTRAINT "interviews_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "summaries" ADD CONSTRAINT "summaries_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_placement_id_placements_id_fk" FOREIGN KEY ("placement_id") REFERENCES "public"."placements"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submission_applications" ADD CONSTRAINT "submission_applications_submission_id_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submission_applications" ADD CONSTRAINT "submission_applications_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_sent_to_contact_id_client_contacts_id_fk" FOREIGN KEY ("sent_to_contact_id") REFERENCES "public"."client_contacts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "client_contacts_client_id_idx" ON "client_contacts" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "clients_company_name_idx" ON "clients" USING btree ("company_name");--> statement-breakpoint
CREATE INDEX "job_ads_job_id_idx" ON "job_ads" USING btree ("job_id");--> statement-breakpoint
CREATE UNIQUE INDEX "job_ads_current_idx" ON "job_ads" USING btree ("job_id","kind") WHERE "job_ads"."is_current";--> statement-breakpoint
CREATE UNIQUE INDEX "jobs_apply_slug_idx" ON "jobs" USING btree ("apply_slug");--> statement-breakpoint
CREATE INDEX "jobs_client_id_idx" ON "jobs" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "jobs_status_idx" ON "jobs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "jobs_deadline_idx" ON "jobs" USING btree ("deadline");--> statement-breakpoint
CREATE UNIQUE INDEX "candidates_email_idx" ON "candidates" USING btree ("email") WHERE "candidates"."email" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "candidates_phone_idx" ON "candidates" USING btree ("phone") WHERE "candidates"."phone" is not null;--> statement-breakpoint
CREATE INDEX "candidates_full_name_idx" ON "candidates" USING btree ("full_name");--> statement-breakpoint
CREATE INDEX "candidates_location_idx" ON "candidates" USING btree ("location");--> statement-breakpoint
CREATE INDEX "candidates_current_title_idx" ON "candidates" USING btree ("current_title");--> statement-breakpoint
CREATE INDEX "candidates_last_contacted_at_idx" ON "candidates" USING btree ("last_contacted_at");--> statement-breakpoint
CREATE INDEX "candidates_tags_idx" ON "candidates" USING gin ("tags");--> statement-breakpoint
CREATE UNIQUE INDEX "applications_job_candidate_idx" ON "applications" USING btree ("job_id","candidate_id");--> statement-breakpoint
CREATE INDEX "applications_candidate_id_idx" ON "applications" USING btree ("candidate_id");--> statement-breakpoint
CREATE INDEX "applications_job_stage_idx" ON "applications" USING btree ("job_id","stage");--> statement-breakpoint
CREATE INDEX "applications_job_score_idx" ON "applications" USING btree ("job_id",coalesce("score_override", "score") desc nulls last);--> statement-breakpoint
CREATE INDEX "interviews_application_id_idx" ON "interviews" USING btree ("application_id");--> statement-breakpoint
CREATE UNIQUE INDEX "summaries_application_id_idx" ON "summaries" USING btree ("application_id");--> statement-breakpoint
CREATE INDEX "summaries_status_idx" ON "summaries" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "invoices_number_idx" ON "invoices" USING btree ("number");--> statement-breakpoint
CREATE INDEX "invoices_placement_id_idx" ON "invoices" USING btree ("placement_id");--> statement-breakpoint
CREATE INDEX "invoices_status_due_date_idx" ON "invoices" USING btree ("status","due_date");--> statement-breakpoint
CREATE UNIQUE INDEX "placements_application_id_idx" ON "placements" USING btree ("application_id") WHERE "placements"."application_id" is not null;--> statement-breakpoint
CREATE INDEX "placements_job_id_idx" ON "placements" USING btree ("job_id");--> statement-breakpoint
CREATE INDEX "placements_guarantee_end_idx" ON "placements" USING btree ("guarantee_end");--> statement-breakpoint
CREATE INDEX "submission_applications_application_id_idx" ON "submission_applications" USING btree ("application_id");--> statement-breakpoint
CREATE INDEX "submissions_job_id_idx" ON "submissions" USING btree ("job_id");--> statement-breakpoint
CREATE INDEX "submissions_sent_to_contact_id_idx" ON "submissions" USING btree ("sent_to_contact_id");--> statement-breakpoint
CREATE INDEX "activity_log_entity_idx" ON "activity_log" USING btree ("entity_type","entity_id","created_at");--> statement-breakpoint
CREATE INDEX "reminders_open_due_at_idx" ON "reminders" USING btree ("due_at") WHERE not "reminders"."done";--> statement-breakpoint
CREATE INDEX "reminders_related_idx" ON "reminders" USING btree ("related_type","related_id");--> statement-breakpoint
CREATE INDEX "templates_kind_idx" ON "templates" USING btree ("kind");