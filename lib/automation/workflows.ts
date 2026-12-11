
export interface WorkflowActionConfig {
  taskTitle?: string;
  taskDescription?: string;
  taskPriority?: "low" | "medium" | "high" | "urgent";
  dueInHours?: number;
}

export interface Workflow {
  id: string;
  title: string;
  description: string;
  active: boolean;

  triggerType?: string;
  conditionField?: string;
  conditionOperator?: string;
  conditionValue?: string;
  actionType?: string;

  actionConfig?: WorkflowActionConfig;
}

export const defaultWorkflows: Workflow[] = [];
