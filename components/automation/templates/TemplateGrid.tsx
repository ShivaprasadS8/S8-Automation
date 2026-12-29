"use client";

import { useRef, useState } from "react";
import TemplateCard from "./TemplateCard";
import { useAutomation } from "@/context/AutomationContext";

const templates = [
  {
    title: "Lead Welcome",
    description: "Send a welcome WhatsApp when a lead is created.",
  },
  {
    title: "Deal Won",
    description: "Notify manager after a successful booking.",
  },
  {
    title: "Daily Report",
    description: "Email business report every evening.",
  },
  {
    title: "AI Follow-up",
    description: "Generate AI follow-up message automatically.",
  },
];

export default function TemplateGrid() {
  const { addWorkflow } = useAutomation();

  const [installed, setInstalled] = useState<string[]>([]);
  const installingRef = useRef(new Set<string>());

  async function installTemplate(title: string, description: string) {
    if (installed.includes(title)) {
      alert("Template already installed.");
      return;
    }

    if (installingRef.current.has(title)) return;

    installingRef.current.add(title);

    try {
      await addWorkflow({
        title,
        description,
        active: true,
      });

      setInstalled((prev) =>
        prev.includes(title) ? prev : [...prev, title]
      );

      alert(`"${title}" installed successfully.`);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Template installation failed.";

      alert(`Could not install "${title}": ${message}`);
    } finally {
      installingRef.current.delete(title);
    }
  }

  return (
    <div className="mb-10">

      <h2 className="mb-6 text-3xl font-bold">
        Automation Templates
      </h2>

      <div className="grid gap-6 lg:grid-cols-2">

        {templates.map((template) => (
          <TemplateCard
            key={template.title}
            title={template.title}
            description={template.description}
            installed={installed.includes(template.title)}
            onUse={() =>
              installTemplate(
                template.title,
                template.description
              )
            }
          />
        ))}

      </div>

    </div>
  );
}