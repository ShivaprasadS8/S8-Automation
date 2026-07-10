export interface Workflow {
    id: number;
    title: string;
    description: string;
    active: boolean;
  }
  
  export const defaultWorkflows: Workflow[] = [
    {
      id: 1,
      title: "New Lead → WhatsApp",
      description: "Automatically sends a welcome WhatsApp.",
      active: true,
    },
    {
      id: 2,
      title: "Deal Closed",
      description: "Notify the manager instantly.",
      active: true,
    },
    {
      id: 3,
      title: "Lead Reminder",
      description: "Remind sales team after 2 days.",
      active: true,
    },
    {
      id: 4,
      title: "Daily Report",
      description: "Email daily business summary.",
      active: true,
    },
  ];