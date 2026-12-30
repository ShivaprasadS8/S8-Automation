ALTER TABLE public.deals
ADD COLUMN IF NOT EXISTS lead_id bigint;

ALTER TABLE public.customers
ADD COLUMN IF NOT EXISTS lead_id bigint;

CREATE UNIQUE INDEX IF NOT EXISTS deals_workspace_lead_unique
ON public.deals (workspace_id, lead_id)
WHERE lead_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS customers_workspace_lead_unique
ON public.customers (workspace_id, lead_id)
WHERE lead_id IS NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'deals_workspace_lead_fk'
  ) THEN
    ALTER TABLE public.deals
    ADD CONSTRAINT deals_workspace_lead_fk
    FOREIGN KEY (workspace_id, lead_id)
    REFERENCES public.leads (workspace_id, id)
    ON DELETE RESTRICT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'customers_workspace_lead_fk'
  ) THEN
    ALTER TABLE public.customers
    ADD CONSTRAINT customers_workspace_lead_fk
    FOREIGN KEY (workspace_id, lead_id)
    REFERENCES public.leads (workspace_id, id)
    ON DELETE RESTRICT;
  END IF;
END $$;
