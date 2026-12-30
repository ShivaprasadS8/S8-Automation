-- Additive CRM fields for deal conversion.
ALTER TABLE public.deals
  ADD COLUMN IF NOT EXISTS "Budget" text,
  ADD COLUMN IF NOT EXISTS "Source" text,
  ADD COLUMN IF NOT EXISTS "Notes" text,
  ADD COLUMN IF NOT EXISTS follow_up_date timestamptz;
