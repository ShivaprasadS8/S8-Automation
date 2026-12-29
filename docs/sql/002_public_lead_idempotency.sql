-- Public lead submission idempotency.
-- Existing leads remain unchanged because submission_id is nullable.

ALTER TABLE public.leads
ADD COLUMN IF NOT EXISTS submission_id UUID;

CREATE UNIQUE INDEX IF NOT EXISTS leads_submission_id_unique
ON public.leads (submission_id)
WHERE submission_id IS NOT NULL;
