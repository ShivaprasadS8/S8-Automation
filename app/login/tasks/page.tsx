"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { Task } from "@/types/database";

type LeadOption = {
  id: number;
  Name: string | null;
};

type Filter = "all" | "pending" | "in_progress" | "completed" | "overdue";

const inputClass =
  "w-full rounded-xl border border-slate-700 bg-[#101e30] px-4 py-3 text-white outline-none focus:border-blue-500";

export default function TasksPage() {
  const { activeWorkspace, loading: workspaceLoading } = useWorkspace();
  const workspaceId = activeWorkspace?.id;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [leads, setLeads] = useState<LeadOption[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [status, setStatus] = useState("pending");
  const [dueAt, setDueAt] = useState("");
  const [leadId, setLeadId] = useState("");

  const loadData = useCallback(async () => {
    if (!workspaceId) {
      setTasks([]);
      setLeads([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setError("Your session has expired. Please sign in again.");
      setLoading(false);
      return;
    }

    setUserId(user.id);

    const [taskResult, leadResult] = await Promise.all([
      supabase
        .from("tasks")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false }),
      supabase
        .from("leads")
        .select("id, Name")
        .eq("workspace_id", workspaceId)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

    if (taskResult.error) {
      console.error("Task loading failed:", taskResult.error);
      setError("Unable to load tasks. Check your access permissions.");
      setTasks([]);
    } else {
      setTasks((taskResult.data ?? []) as Task[]);
    }

    if (leadResult.error) {
      console.error("Lead options loading failed:", leadResult.error);
      setLeads([]);
    } else {
      setLeads((leadResult.data ?? []) as LeadOption[]);
    }

    setLoading(false);
  }, [workspaceId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function resetForm() {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setStatus("pending");
    setDueAt("");
    setLeadId("");
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(task: Task) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description ?? "");
    setPriority(task.priority);
    setStatus(task.status);
    setDueAt(
      task.due_at
        ? new Date(task.due_at).toISOString().slice(0, 16)
        : ""
    );
    setLeadId(task.lead_id?.toString() ?? "");
    setShowForm(true);
    setMessage("");
    setError("");
  }

  async function saveTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!workspaceId || !userId || !title.trim()) {
      setError("A workspace, active session and task title are required.");
      return;
    }

    if (leadId && !leads.some((lead) => lead.id === Number(leadId))) {
      setError("Please select a valid lead from this workspace.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      priority,
      status,
      due_at: dueAt ? new Date(dueAt).toISOString() : null,
      lead_id: leadId ? Number(leadId) : null,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase
          .from("tasks")
          .update(payload)
          .eq("id", editingId)
          .eq("workspace_id", workspaceId)
          .select("id")
          .maybeSingle()
      : await supabase
          .from("tasks")
          .insert({
            ...payload,
            user_id: userId,
            workspace_id: workspaceId,
            assigned_to: userId,
            source: "manual",
          })
          .select("id")
          .single();

    if (result.error || !result.data) {
      console.error("Task save failed:", result.error);
      setError(
        result.error?.message ??
          "Task was not saved. You may not have permission to modify it."
      );
      setSaving(false);
      return;
    }

    resetForm();
    setMessage(editingId ? "Task updated successfully." : "Task created successfully.");
    setSaving(false);
    await loadData();
  }

  async function changeStatus(task: Task, nextStatus: string) {
    if (!workspaceId) return;

    setError("");
    setMessage("");

    const { data, error: updateError } = await supabase
      .from("tasks")
      .update({
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", task.id)
      .eq("workspace_id", workspaceId)
      .select("id")
      .maybeSingle();

    if (updateError || !data) {
      setError(updateError?.message ?? "You do not have permission to update this task.");
      return;
    }

    setMessage("Task status updated.");
    await loadData();
  }

  async function deleteTask(task: Task) {
    if (!workspaceId) return;
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;

    const { data, error: deleteError } = await supabase
      .from("tasks")
      .delete()
      .eq("id", task.id)
      .eq("workspace_id", workspaceId)
      .select("id")
      .maybeSingle();

    if (deleteError || !data) {
      setError(deleteError?.message ?? "You do not have permission to delete this task.");
      return;
    }

    setMessage("Task deleted.");
    await loadData();
  }

  const filteredTasks = useMemo(() => {
    const term = search.trim().toLowerCase();
    const now = Date.now();

    return tasks.filter((task) => {
      const matchesSearch =
        !term ||
        task.title.toLowerCase().includes(term) ||
        (task.description ?? "").toLowerCase().includes(term) ||
        String(task.lead_id ?? "").includes(term);

      const overdue =
        task.status !== "completed" &&
        !!task.due_at &&
        new Date(task.due_at).getTime() < now;

      const matchesFilter =
        filter === "all" ||
        (filter === "overdue" && overdue) ||
        (filter === "pending" && task.status === "pending") ||
        (filter === "in_progress" && task.status === "in_progress") ||
        (filter === "completed" && task.status === "completed");

      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  const counts = useMemo(() => {
    const now = Date.now();
    return {
      all: tasks.length,
      pending: tasks.filter((task) => task.status === "pending").length,
      in_progress: tasks.filter((task) => task.status === "in_progress").length,
      completed: tasks.filter((task) => task.status === "completed").length,
      overdue: tasks.filter(
        (task) =>
          task.status !== "completed" &&
          task.due_at &&
          new Date(task.due_at).getTime() < now
      ).length,
    };
  }, [tasks]);

  const leadName = (id: number | null) =>
    id === null
      ? "No linked lead"
      : leads.find((lead) => lead.id === id)?.Name || `Lead #${id}`;

  if (workspaceLoading || loading) {
    return (
      <div className="min-h-screen bg-[#081120] p-10 text-slate-300">
        Loading workspace tasks...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#081120] p-5 text-white sm:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-400">WORKSPACE MANAGEMENT</p>
            <h1 className="mt-2 text-3xl font-bold">Tasks</h1>
            <p className="mt-2 text-sm text-slate-400">
              Manage follow-ups, deadlines and daily work.
            </p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
              setError("");
            }}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
          >
            + Create Task
          </button>
        </header>

        {error && (
          <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}
        {message && (
          <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            {message}
          </div>
        )}

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {([
            ["all", "All Tasks"],
            ["pending", "Pending"],
            ["in_progress", "In Progress"],
            ["completed", "Completed"],
            ["overdue", "Overdue"],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded-2xl border p-4 text-left transition ${
                filter === key
                  ? "border-blue-500 bg-blue-600/15"
                  : "border-white/10 bg-[#101e30] hover:border-white/30"
              }`}
            >
              <p className="text-sm text-slate-400">{label}</p>
              <p className="mt-2 text-2xl font-bold">{counts[key]}</p>
            </button>
          ))}
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks, descriptions or lead IDs..."
            className={inputClass}
          />
          <button
            onClick={() => void loadData()}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm hover:bg-white/5"
          >
            Refresh
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={saveTask}
            className="space-y-5 rounded-2xl border border-white/10 bg-[#101e30] p-5 sm:p-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {editingId ? "Edit Task" : "Create Task"}
              </h2>
              <button type="button" onClick={resetForm} className="text-slate-400 hover:text-white">
                Close
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm text-slate-300 sm:col-span-2">
                Task title *
                <input required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} placeholder="e.g. Call new property enquiry" />
              </label>

              <label className="space-y-2 text-sm text-slate-300 sm:col-span-2">
                Description
                <textarea maxLength={5000} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} placeholder="Add task details..." />
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                Priority
                <select value={priority} onChange={(e) => setPriority(e.target.value)} className={inputClass}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                Status
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                Due date
                <input type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} className={inputClass} />
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                Link to lead
                <select value={leadId} onChange={(e) => setLeadId(e.target.value)} className={inputClass}>
                  <option value="">No linked lead</option>
                  {leads.map((lead) => (
                    <option key={lead.id} value={lead.id}>
                      {lead.Name || `Lead #${lead.id}`} (#{lead.id})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <p className="text-xs text-slate-500">
              Assigned to your current account. Agent assignment will be enabled after team permissions are implemented.
            </p>

            <div className="flex flex-wrap gap-3">
              <button disabled={saving} type="submit" className="rounded-xl bg-blue-600 px-6 py-3 font-semibold disabled:opacity-50">
                {saving ? "Saving..." : editingId ? "Save Changes" : "Create Task"}
              </button>
              <button type="button" onClick={resetForm} className="rounded-xl border border-white/10 px-6 py-3">
                Cancel
              </button>
            </div>
          </form>
        )}

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Task list</h2>
            <span className="text-sm text-slate-400">{filteredTasks.length} tasks</span>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#101e30] p-12 text-center">
              <p className="text-lg font-semibold">No tasks found</p>
              <p className="mt-2 text-sm text-slate-400">
                Create a task or change your search and filters.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => {
                const overdue =
                  task.status !== "completed" &&
                  !!task.due_at &&
                  new Date(task.due_at).getTime() < Date.now();

                return (
                  <article key={task.id} className="rounded-2xl border border-white/10 bg-[#101e30] p-5">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="break-words text-lg font-semibold">{task.title}</h3>
                          <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">
                            {task.source === "automation" ? "Automation" : "Manual"}
                          </span>
                          <span className={`rounded-full px-3 py-1 text-xs ${
                            task.priority === "urgent" ? "bg-red-500/15 text-red-300" :
                            task.priority === "high" ? "bg-orange-500/15 text-orange-300" :
                            "bg-blue-500/15 text-blue-300"
                          }`}>
                            {task.priority.toUpperCase()}
                          </span>
                        </div>

                        {task.description && (
                          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-400">{task.description}</p>
                        )}

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
                          <span>{leadName(task.lead_id)}</span>
                          <span>
                            {task.due_at
                              ? `Due ${new Date(task.due_at).toLocaleString()}`
                              : "No due date"}
                          </span>
                          {overdue && <span className="font-semibold text-red-400">OVERDUE</span>}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Status for ${task.title}`}
                          value={task.status}
                          onChange={(e) => void changeStatus(task, e.target.value)}
                          className="rounded-xl border border-slate-700 bg-[#081120] px-3 py-2 text-sm text-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                        <button onClick={() => startEdit(task)} className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/5">
                          Edit
                        </button>
                        <button onClick={() => void deleteTask(task)} className="rounded-xl border border-red-500/30 px-3 py-2 text-sm text-red-300 hover:bg-red-500/10">
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
