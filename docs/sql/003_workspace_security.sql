-- S8 workspace security migration
-- DRAFT ONLY: review before production execution.
BEGIN;

-- 1. Preflight: stop if ownership data or workspace relationships are invalid.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.leads
    WHERE user_id IS NULL OR workspace_id IS NULL
  ) OR EXISTS (
    SELECT 1 FROM public.customers
    WHERE user_id IS NULL OR workspace_id IS NULL
  ) OR EXISTS (
    SELECT 1 FROM public.deals
    WHERE user_id IS NULL OR workspace_id IS NULL
  ) OR EXISTS (
    SELECT 1 FROM public.properties
    WHERE user_id IS NULL OR workspace_id IS NULL
  ) OR EXISTS (
    SELECT 1 FROM public.tasks
    WHERE user_id IS NULL OR workspace_id IS NULL
  ) OR EXISTS (
    SELECT 1 FROM public.workflows
    WHERE user_id IS NULL OR workspace_id IS NULL
  ) OR EXISTS (
    SELECT 1 FROM public.workflow_executions
    WHERE user_id IS NULL OR workspace_id IS NULL
  ) THEN
    RAISE EXCEPTION 'Null ownership fields found; migration stopped';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.leads x
    WHERE NOT EXISTS (
      SELECT 1 FROM public.workspace_members m
      WHERE m.workspace_id=x.workspace_id
        AND m.user_id=x.user_id AND m.status='active'
    )
    UNION ALL
    SELECT 1 FROM public.customers x
    WHERE NOT EXISTS (
      SELECT 1 FROM public.workspace_members m
      WHERE m.workspace_id=x.workspace_id
        AND m.user_id=x.user_id AND m.status='active'
    )
    UNION ALL
    SELECT 1 FROM public.deals x
    WHERE NOT EXISTS (
      SELECT 1 FROM public.workspace_members m
      WHERE m.workspace_id=x.workspace_id
        AND m.user_id=x.user_id AND m.status='active'
    )
    UNION ALL
    SELECT 1 FROM public.properties x
    WHERE NOT EXISTS (
      SELECT 1 FROM public.workspace_members m
      WHERE m.workspace_id=x.workspace_id
        AND m.user_id=x.user_id AND m.status='active'
    )
    UNION ALL
    SELECT 1 FROM public.tasks x
    WHERE NOT EXISTS (
      SELECT 1 FROM public.workspace_members m
      WHERE m.workspace_id=x.workspace_id
        AND m.user_id=x.user_id AND m.status='active'
    )
    UNION ALL
    SELECT 1 FROM public.workflows x
    WHERE NOT EXISTS (
      SELECT 1 FROM public.workspace_members m
      WHERE m.workspace_id=x.workspace_id
        AND m.user_id=x.user_id AND m.status='active'
    )
    UNION ALL
    SELECT 1 FROM public.workflow_executions x
    WHERE NOT EXISTS (
      SELECT 1 FROM public.workspace_members m
      WHERE m.workspace_id=x.workspace_id
        AND m.user_id=x.user_id AND m.status='active'
    )
  ) THEN
    RAISE EXCEPTION 'Records without active workspace membership found';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.tasks t
    JOIN public.leads l ON l.id=t.lead_id
    WHERE t.workspace_id IS DISTINCT FROM l.workspace_id
  ) OR EXISTS (
    SELECT 1 FROM public.tasks t
    JOIN public.customers c ON c.id=t.customer_id
    WHERE t.workspace_id IS DISTINCT FROM c.workspace_id
  ) OR EXISTS (
    SELECT 1 FROM public.tasks t
    JOIN public.workflows w ON w.id=t.workflow_id
    WHERE t.workspace_id IS DISTINCT FROM w.workspace_id
  ) OR EXISTS (
    SELECT 1 FROM public.workflow_executions e
    JOIN public.workflows w ON w.id=e.workflow_id
    WHERE e.workspace_id IS DISTINCT FROM w.workspace_id
  ) THEN
    RAISE EXCEPTION 'Cross-workspace references found';
  END IF;
END $$;

-- 2. Make ownership mandatory.
ALTER TABLE public.leads
  ALTER COLUMN user_id SET NOT NULL,
  ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE public.customers
  ALTER COLUMN user_id SET NOT NULL,
  ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE public.deals
  ALTER COLUMN user_id SET NOT NULL,
  ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE public.properties
  ALTER COLUMN user_id SET NOT NULL,
  ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE public.tasks
  ALTER COLUMN user_id SET NOT NULL,
  ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE public.workflows
  ALTER COLUMN user_id SET NOT NULL,
  ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE public.workflow_executions
  ALTER COLUMN user_id SET NOT NULL,
  ALTER COLUMN workspace_id SET NOT NULL;

-- 3. Workspace-scoped reference keys.
ALTER TABLE public.leads
  ADD CONSTRAINT leads_workspace_id_id_key UNIQUE (workspace_id,id);
ALTER TABLE public.customers
  ADD CONSTRAINT customers_workspace_id_id_key UNIQUE (workspace_id,id);
ALTER TABLE public.workflows
  ADD CONSTRAINT workflows_workspace_id_id_key UNIQUE (workspace_id,id);

ALTER TABLE public.tasks
  DROP CONSTRAINT IF EXISTS tasks_lead_id_fkey,
  DROP CONSTRAINT IF EXISTS tasks_customer_id_fkey,
  DROP CONSTRAINT IF EXISTS tasks_workflow_id_fkey;

ALTER TABLE public.workflow_executions
  DROP CONSTRAINT IF EXISTS workflow_executions_workflow_id_fkey;

ALTER TABLE public.tasks
  ADD CONSTRAINT tasks_workspace_lead_fkey
  FOREIGN KEY (workspace_id,lead_id)
  REFERENCES public.leads(workspace_id,id)
  ON DELETE SET NULL (lead_id);

ALTER TABLE public.tasks
  ADD CONSTRAINT tasks_workspace_customer_fkey
  FOREIGN KEY (workspace_id,customer_id)
  REFERENCES public.customers(workspace_id,id)
  ON DELETE SET NULL (customer_id);

ALTER TABLE public.tasks
  ADD CONSTRAINT tasks_workspace_workflow_fkey
  FOREIGN KEY (workspace_id,workflow_id)
  REFERENCES public.workflows(workspace_id,id)
  ON DELETE SET NULL (workflow_id);

ALTER TABLE public.workflow_executions
  ADD CONSTRAINT executions_workspace_workflow_fkey
  FOREIGN KEY (workspace_id,workflow_id)
  REFERENCES public.workflows(workspace_id,id)
  ON DELETE CASCADE;

-- 4. Trusted membership/role helper.
CREATE OR REPLACE FUNCTION public.has_workspace_role(
  p_workspace_id uuid,
  p_roles text[]
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.workspace_members wm
    WHERE wm.workspace_id = p_workspace_id
      AND wm.user_id = auth.uid()
      AND wm.status = 'active'
      AND wm.role = ANY(p_roles)
  );
$function$;

REVOKE ALL ON FUNCTION public.has_workspace_role(uuid,text[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.has_workspace_role(uuid,text[]) FROM anon;
GRANT EXECUTE ON FUNCTION public.has_workspace_role(uuid,text[]) TO authenticated;

-- Check whether a proposed task assignee is an active member.
-- SECURITY DEFINER avoids exposing workspace_members to authenticated users.
CREATE OR REPLACE FUNCTION public.is_active_workspace_member(
  p_workspace_id uuid,
  p_user_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT
    CASE
      WHEN p_user_id = auth.uid() THEN
        public.has_workspace_role(
          p_workspace_id,
          ARRAY['company_owner','company_admin','manager','employee']
        )
      WHEN public.has_workspace_role(
        p_workspace_id,
        ARRAY['company_owner','company_admin','manager']
      ) THEN EXISTS (
        SELECT 1
        FROM public.workspace_members wm
        WHERE wm.workspace_id = p_workspace_id
          AND wm.user_id = p_user_id
          AND wm.status = 'active'
      )
      ELSE false
    END;
$function$;

REVOKE ALL ON FUNCTION public.is_active_workspace_member(uuid,uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_active_workspace_member(uuid,uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.is_active_workspace_member(uuid,uuid) TO authenticated;

-- 4B. Secure the workspace control-plane tables as well as business data.
-- Membership changes remain server/service-role controlled; authenticated
-- users receive read access only to their own membership, while workspace
-- owners/admins/managers can read workspace membership lists.
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_executions ENABLE ROW LEVEL SECURITY;

-- The API currently reads these tables with service_role. These grants also
-- support authenticated read paths, constrained by the policies below.
GRANT SELECT ON TABLE public.workspaces, public.workspace_members
TO authenticated;

DROP POLICY IF EXISTS s8_workspaces_member_select ON public.workspaces;
CREATE POLICY s8_workspaces_member_select
ON public.workspaces
FOR SELECT TO authenticated
USING (
  public.has_workspace_role(
    id,
    ARRAY['company_owner','company_admin','manager','employee']
  )
);

DROP POLICY IF EXISTS s8_workspace_members_select ON public.workspace_members;
CREATE POLICY s8_workspace_members_select
ON public.workspace_members
FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR public.has_workspace_role(
    workspace_id,
    ARRAY['company_owner','company_admin','manager']
  )
);

-- No authenticated INSERT/UPDATE/DELETE policy is intentionally created
-- for workspace membership. Membership administration must be server-side.

-- 4A. Permanently protect record ownership and workspace boundaries.
-- Ordinary updates cannot transfer records between users or workspaces.
CREATE OR REPLACE FUNCTION public.s8_guard_immutable_workspace_ownership()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.workspace_id IS DISTINCT FROM OLD.workspace_id THEN
    RAISE EXCEPTION
      'Record ownership and workspace cannot be changed through ordinary updates'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$function$;

DO $ownership_triggers$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'leads',
    'customers',
    'deals',
    'properties',
    'tasks',
    'workflows',
    'workflow_executions'
  ]
  LOOP
    EXECUTE format(
      'CREATE TRIGGER %I
       BEFORE UPDATE OF user_id, workspace_id
       ON public.%I
       FOR EACH ROW
       EXECUTE FUNCTION public.s8_guard_immutable_workspace_ownership()',
      's8_immutable_ownership_' || t,
      t
    );
  END LOOP;
END;
$ownership_triggers$;

REVOKE ALL ON FUNCTION
  public.s8_guard_immutable_workspace_ownership()
  FROM PUBLIC;

REVOKE ALL ON FUNCTION
  public.s8_guard_immutable_workspace_ownership()
  FROM anon, authenticated;

-- 5. Remove old permissive user-only policies.
DROP POLICY IF EXISTS "Users can delete own customers" ON public.customers;
DROP POLICY IF EXISTS "Users can insert own customers" ON public.customers;
DROP POLICY IF EXISTS "Users can view own customers" ON public.customers;
DROP POLICY IF EXISTS "Users can update own customers" ON public.customers;

DROP POLICY IF EXISTS "Users can delete own deals" ON public.deals;
DROP POLICY IF EXISTS "Users can insert own deals" ON public.deals;
DROP POLICY IF EXISTS "Users can view own deals" ON public.deals;
DROP POLICY IF EXISTS "Users can update own deals" ON public.deals;

DROP POLICY IF EXISTS "Users can delete own leads" ON public.leads;
DROP POLICY IF EXISTS "Users can insert own leads" ON public.leads;
DROP POLICY IF EXISTS "Users can view own leads" ON public.leads;
DROP POLICY IF EXISTS "Users can update own leads" ON public.leads;

DROP POLICY IF EXISTS "Users can delete own properties" ON public.properties;
DROP POLICY IF EXISTS "Users can insert own properties" ON public.properties;
DROP POLICY IF EXISTS "Users can view own properties" ON public.properties;
DROP POLICY IF EXISTS "Users can update own properties" ON public.properties;

DROP POLICY IF EXISTS "Users can delete their own tasks" ON public.tasks;
DROP POLICY IF EXISTS "Users can create their own tasks" ON public.tasks;
DROP POLICY IF EXISTS "Users can view their own tasks" ON public.tasks;
DROP POLICY IF EXISTS "Users can update their own tasks" ON public.tasks;

DROP POLICY IF EXISTS "Users can create their own workflow executions" ON public.workflow_executions;
DROP POLICY IF EXISTS "Users can read their own workflow executions" ON public.workflow_executions;

DROP POLICY IF EXISTS "Users can delete their own workflows" ON public.workflows;
DROP POLICY IF EXISTS "Users can insert their own workflows" ON public.workflows;
DROP POLICY IF EXISTS "Users can view their own workflows" ON public.workflows;
DROP POLICY IF EXISTS "Users can update their own workflows" ON public.workflows;

-- 6. CRM policies: managers and above see workspace rows;
-- employees see their own rows. Only owners/admins can delete.
DO $policies$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['leads','customers','deals','properties'] LOOP
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (
        public.has_workspace_role(workspace_id, ARRAY[''company_owner'',''company_admin'',''manager''])
        OR (public.has_workspace_role(workspace_id, ARRAY[''employee'']) AND user_id=auth.uid())
      )', t||'_workspace_select',t);

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK (
        user_id=auth.uid()
        AND public.has_workspace_role(workspace_id, ARRAY[''company_owner'',''company_admin'',''manager'',''employee''])
      )', t||'_workspace_insert',t);

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated
      USING (
        public.has_workspace_role(workspace_id, ARRAY[''company_owner'',''company_admin'',''manager''])
        OR (public.has_workspace_role(workspace_id, ARRAY[''employee'']) AND user_id=auth.uid())
      )
      WITH CHECK (
        public.has_workspace_role(workspace_id, ARRAY[''company_owner'',''company_admin'',''manager''])
        OR (public.has_workspace_role(workspace_id, ARRAY[''employee'']) AND user_id=auth.uid())
      )', t||'_workspace_update',t);

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (
        public.has_workspace_role(workspace_id, ARRAY[''company_owner'',''company_admin''])
      )', t||'_workspace_delete',t);
  END LOOP;
END;
$policies$;

-- 7. Tasks: employees access tasks they created or are assigned.
CREATE POLICY tasks_workspace_select ON public.tasks
FOR SELECT TO authenticated USING (
  public.has_workspace_role(workspace_id, ARRAY['company_owner','company_admin','manager'])
  OR (
    public.has_workspace_role(workspace_id, ARRAY['employee'])
    AND (user_id=auth.uid() OR assigned_to=auth.uid())
  )
);

CREATE POLICY tasks_workspace_insert ON public.tasks
FOR INSERT TO authenticated WITH CHECK (
  user_id=auth.uid()
  AND public.has_workspace_role(workspace_id, ARRAY['company_owner','company_admin','manager','employee'])
  AND (
    assigned_to IS NULL
    OR public.is_active_workspace_member(workspace_id, assigned_to)
  )
);

CREATE POLICY tasks_workspace_update ON public.tasks
FOR UPDATE TO authenticated
USING (
  public.has_workspace_role(workspace_id, ARRAY['company_owner','company_admin','manager'])
  OR (
    public.has_workspace_role(workspace_id, ARRAY['employee'])
    AND (user_id=auth.uid() OR assigned_to=auth.uid())
  )
)
WITH CHECK (
  (
    public.has_workspace_role(workspace_id, ARRAY['company_owner','company_admin','manager'])
    OR (
      public.has_workspace_role(workspace_id, ARRAY['employee'])
      AND (user_id=auth.uid() OR assigned_to=auth.uid())
    )
  )
  AND (
    assigned_to IS NULL
    OR public.is_active_workspace_member(workspace_id, assigned_to)
  )
);

CREATE POLICY tasks_workspace_delete ON public.tasks
FOR DELETE TO authenticated USING (
  public.has_workspace_role(workspace_id, ARRAY['company_owner','company_admin'])
);

-- 8. Workflows: employees have no direct workflow access.
CREATE POLICY workflows_workspace_select ON public.workflows
FOR SELECT TO authenticated USING (
  public.has_workspace_role(workspace_id, ARRAY['company_owner','company_admin','manager'])
);
CREATE POLICY workflows_workspace_insert ON public.workflows
FOR INSERT TO authenticated WITH CHECK (
  user_id=auth.uid()
  AND public.has_workspace_role(workspace_id, ARRAY['company_owner','company_admin','manager'])
);
CREATE POLICY workflows_workspace_update ON public.workflows
FOR UPDATE TO authenticated
USING (public.has_workspace_role(workspace_id, ARRAY['company_owner','company_admin','manager']))
WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['company_owner','company_admin','manager']));
CREATE POLICY workflows_workspace_delete ON public.workflows
FOR DELETE TO authenticated USING (
  public.has_workspace_role(workspace_id, ARRAY['company_owner','company_admin'])
);

-- 9. Execution history. Direct authenticated inserts are not permitted.
CREATE POLICY executions_workspace_select ON public.workflow_executions
FOR SELECT TO authenticated USING (
  public.has_workspace_role(workspace_id, ARRAY['company_owner','company_admin','manager'])
  OR (
    public.has_workspace_role(workspace_id, ARRAY['employee'])
    AND user_id=auth.uid()
  )
);

COMMIT;
