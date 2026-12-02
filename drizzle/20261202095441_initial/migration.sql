CREATE TABLE "admins" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "admins_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"github_id" text NOT NULL UNIQUE,
	"login" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "home_page" (
	"id" integer PRIMARY KEY DEFAULT 1,
	"header" jsonb,
	"seo" jsonb,
	"blocks" jsonb DEFAULT '[]' NOT NULL,
	CONSTRAINT "home_page_singleton" CHECK ("id" = 1)
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"storage_key" text NOT NULL UNIQUE,
	"alt" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pages" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "pages_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL UNIQUE,
	"navigation_label" text NOT NULL,
	"position" integer NOT NULL CONSTRAINT "pages_position_unique" UNIQUE,
	"header" jsonb,
	"seo" jsonb,
	"blocks" jsonb DEFAULT '[]' NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pages_slug_not_home_page" CHECK ("slug" <> '/'),
	CONSTRAINT "pages_navigation_label_required" CHECK (char_length(btrim("navigation_label")) > 0),
	CONSTRAINT "pages_position_positive" CHECK ("position" > 0)
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" integer PRIMARY KEY DEFAULT 1,
	"name" text NOT NULL,
	"logo" jsonb,
	"seo" jsonb,
	CONSTRAINT "site_settings_singleton" CHECK ("id" = 1),
	CONSTRAINT "site_settings_name_required" CHECK (char_length(btrim("name")) > 0)
);
--> statement-breakpoint
INSERT INTO "home_page" ("id") VALUES (1);
