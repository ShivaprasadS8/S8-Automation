"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

import {
  Workflow,
  defaultWorkflows,
} from "@/lib/automation/workflows";

interface AutomationContextType {
  workflows: Workflow[];

  addWorkflow: (
    workflow: Omit<Workflow, "id">
  ) => void;

  updateWorkflow: (
    id: number,
    data: Partial<Workflow>
  ) => void;

  deleteWorkflow: (
    id: number
  ) => void;

  toggleWorkflow: (
    id: number
  ) => void;
}

const AutomationContext =
  createContext<AutomationContextType | null>(null);

export function AutomationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [workflows, setWorkflows] =
    useState(defaultWorkflows);

  function addWorkflow(
    workflow: Omit<Workflow, "id">
  ) {
    setWorkflows((prev) => [
      ...prev,
      {
        id: Date.now(),
        ...workflow,
      },
    ]);
  }

  function updateWorkflow(
    id: number,
    data: Partial<Workflow>
  ) {
    setWorkflows((prev) =>
      prev.map((workflow) =>
        workflow.id === id
          ? {
              ...workflow,
              ...data,
            }
          : workflow
      )
    );
  }

  function deleteWorkflow(id: number) {
    setWorkflows((prev) =>
      prev.filter((workflow) => workflow.id !== id)
    );
  }

  function toggleWorkflow(id: number) {
    setWorkflows((prev) =>
      prev.map((workflow) =>
        workflow.id === id
          ? {
              ...workflow,
              active: !workflow.active,
            }
          : workflow
      )
    );
  }

  return (
    <AutomationContext.Provider
      value={{
        workflows,
        addWorkflow,
        updateWorkflow,
        deleteWorkflow,
        toggleWorkflow,
      }}
    >
      {children}
    </AutomationContext.Provider>
  );
}

export function useAutomation() {
  const context = useContext(AutomationContext);

  if (!context) {
    throw new Error("Automation Context missing.");
  }

  return context;
}