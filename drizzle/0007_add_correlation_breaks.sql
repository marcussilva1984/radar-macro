CREATE TABLE IF NOT EXISTS "correlation_breaks" (
  "id" serial PRIMARY KEY NOT NULL,
  "week_start" timestamp with time zone NOT NULL,
  "pair_a" text NOT NULL,
  "pair_b" text NOT NULL,
  "corr7d" double precision,
  "corr30d" double precision,
  "shift" double precision,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "correlation_breaks_week_idx" ON "correlation_breaks" ("week_start");
