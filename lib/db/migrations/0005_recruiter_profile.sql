CREATE TABLE "recruiter_profile" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"singleton" boolean DEFAULT true NOT NULL,
	"full_name" text,
	"username" text,
	"job_title" text,
	"email" text,
	"phone" text,
	"trading_name" text,
	"kra_pin" text,
	"vat_registered" boolean DEFAULT false NOT NULL,
	"physical_address" text,
	"postal_address" text,
	"website" text,
	"mpesa_paybill" text,
	"mpesa_account_ref" text,
	"mpesa_till" text,
	"bank_name" text,
	"bank_branch" text,
	"bank_account_name" text,
	"bank_account_number" text,
	"bank_swift" text,
	"invoice_prefix" text DEFAULT 'INV' NOT NULL,
	"next_invoice_number" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "recruiter_profile" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE UNIQUE INDEX "recruiter_profile_singleton_idx" ON "recruiter_profile" USING btree ("singleton");--> statement-breakpoint
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.recruiter_profile FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
