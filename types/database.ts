
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// LEADS
export interface Lead {
  id: number;
  submission_id: string | null;
  created_at: string;
  Name: string | null;
  Phone: string | null;
  Source: string | null;
  Status: string | null;
  Location: string | null;
  Budget: string | null;
  Assigned_agent: string | null;
  Notes: string | null;
  user_id: string | null;
  assigned_agent: string | null;
  follow_up_date: string | null;
  last_message: string | null;
  last_contacted: string | null;
  deal_stage: string | null;
  workspace_id: string | null;
}

// CUSTOMERS
export interface Customer {
  id: number;
  created_at: string;
  CustomerName: string | null;
  Phone: string | null;
  Email: string | null;
  InterestedProperty: string | null;
  Budget: string | null;
  Status: string | null;
  FollowUpStatus: string | null;
  user_id: string | null;
  workspace_id: string | null;
  lead_id: number | null;
}

// DEALS
export interface Deal {
  id: number;
  created_at: string;
  CustomerName: string | null;
  Phone: string | null;
  Property: string | null;
  Stage: string | null;
  DealValue: string | null;
  DealValueNumber: number | null;
  Budget: string | null;
  Source: string | null;
  Notes: string | null;
  follow_up_date: string | null;
  user_id: string | null;
  workspace_id: string | null;
  lead_id: number | null;
}

// PROPERTIES
export interface Property {
  id: number;
  created_at: string;
  PropertyName: string | null;
  Location: string | null;
  Type: string | null;
  Price: string | null;
  Bedrooms: string | null;
  Area: string | null;
  Status: string | null;
  user_id: string | null;
  workspace_id: string | null;
}

// TASKS
export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  lead_id: number | null;
  customer_id: number | null;
  assigned_to: string | null;
  priority: string;
  status: string;
  due_at: string | null;
  source: string;
  workflow_id: string | null;
  created_at: string;
  updated_at: string;
  workspace_id: string | null;
}

// WORKFLOWS
export interface Workflow {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  trigger_type: string;
  condition_field: string | null;
  condition_operator: string | null;
  condition_value: string | null;
  action_type: string;
  action_config: Json | null;
  active: boolean;
  created_at: string;
  updated_at: string;
  workspace_id: string | null;
}

// WORKFLOW EXECUTIONS
export interface WorkflowExecution {
  id: string;
  workflow_id: string | null;
  user_id: string;
  status: string;
  trigger_data: Json | null;
  result: Json | null;
  error: string | null;
  executed_at: string;
  workspace_id: string | null;
}

// WORKSPACES
export interface Workspace {
  id: string;
  name: string;
  slug: string;
  workspace_type: string;
}

// WORKSPACE MEMBERS
export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: string;
  status: string;
  created_at: string;
}

// PLATFORM ADMINS
export interface PlatformAdmin {
  user_id: string;
  role: string;
  created_at: string;
}


type DatabaseTable<Row, Insert, Update = Partial<Row>> = {
    Row: Row & Record<string, unknown>;
    Insert: Insert & Record<string, unknown>;
    Update: Update & Record<string, unknown>;
    Relationships: [];
  };

  export type Database = {
    public: {
      Tables: {
        leads: DatabaseTable<Lead, Partial<Lead>>;
        customers: DatabaseTable<Customer, Partial<Customer>>;
        deals: DatabaseTable<Deal, Partial<Deal>>;
        properties: DatabaseTable<Property, Partial<Property>>;
        tasks: DatabaseTable<
          Task,
          Partial<Task> & Pick<Task, "user_id" | "title">
        >;
        workflows: DatabaseTable<
          Workflow,
          Partial<Workflow> &
            Pick<Workflow, "user_id" | "name" | "trigger_type" | "action_type">
        >;
        workflow_executions: DatabaseTable<
          WorkflowExecution,
          Partial<WorkflowExecution> & Pick<WorkflowExecution, "user_id">
        >;
        workspaces: DatabaseTable<
          Workspace,
          Partial<Workspace> & Pick<Workspace, "name" | "slug" | "workspace_type">
        >;
        workspace_members: DatabaseTable<
          WorkspaceMember,
          Partial<WorkspaceMember> &
            Pick<WorkspaceMember, "workspace_id" | "user_id" | "role">
        >;
        platform_admins: DatabaseTable<
          PlatformAdmin,
          Partial<PlatformAdmin> & Pick<PlatformAdmin, "user_id" | "role">
        >;
      };
      Views: Record<string, never>;
      Functions: {
        check_api_rate_limit: {
          Args: {
            p_route_key: string;
            p_identifier_hash: string;
            p_limit: number;
            p_window_seconds: number;
          };
          Returns: {
            allowed: boolean;
            request_count: number;
            remaining: number;
            reset_at: string;
            retry_after_seconds: number;
          }[];
        };
      };
      Enums: Record<string, never>;
      CompositeTypes: Record<string, never>;
    };
  };
