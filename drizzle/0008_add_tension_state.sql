CREATE TABLE IF NOT EXISTS "tension_state" (
  "id" serial PRIMARY KEY NOT NULL,
  "level" text NOT NULL,
  "score" double precision NOT NULL,
  "headline" text NOT NULL,
  "recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
