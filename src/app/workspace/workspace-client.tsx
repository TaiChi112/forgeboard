"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  approveRequestClient,
  cancelRequestClient,
  createMockApprovalClient,
  listPendingApprovalsClient,
} from "@/shared/contracts/approvals.client";
import {
  createWorkItemClient,
  listWorkItemsClient,
  updateWorkItemStatusClient,
} from "@/shared/contracts/work-items.client";
import type { ApprovalRequestDto } from "@/shared/types/approval";
import type {
  WorkItemDto,
  WorkItemPriority,
  WorkItemStatus,
} from "@/shared/types/work-item";

const statuses: WorkItemStatus[] = [
  "BACKLOG",
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
  "CANCELED",
];

const priorities: WorkItemPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

function formatToolInput(value: unknown) {
  if (typeof value === "string") return value;

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return "Unable to display tool input";
  }
}

export function WorkspaceClient({
  initialItems,
  initialApprovals,
}: {
  initialItems: WorkItemDto[];
  initialApprovals: ApprovalRequestDto[];
}) {
  const [items, setItems] = useState<WorkItemDto[]>(initialItems);
  const [approvals, setApprovals] =
    useState<ApprovalRequestDto[]>(initialApprovals);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<WorkItemPriority>("MEDIUM");

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isCreatingMockApproval, setIsCreatingMockApproval] = useState(false);
  const [processingApprovalId, setProcessingApprovalId] = useState<
    string | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  async function refreshItems() {
    const data = await listWorkItemsClient();
    setItems(data);
  }

  async function refreshApprovals() {
    const data = await listPendingApprovalsClient();
    setApprovals(data);
  }

  async function refreshWorkspace() {
    setIsRefreshing(true);
    setError(null);

    try {
      await Promise.all([refreshItems(), refreshApprovals()]);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to refresh workspace",
      );
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      await createWorkItemClient({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
      });

      setTitle("");
      setDescription("");
      setPriority("MEDIUM");

      await refreshWorkspace();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to create work item",
      );
    } finally {
      setIsCreating(false);
    }
  }

  async function handleStatusChange(id: string, status: WorkItemStatus) {
    setError(null);

    try {
      await updateWorkItemStatusClient(id, { status });
      await refreshWorkspace();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to update status",
      );
    }
  }

  async function handleCreateMockApproval() {
    setIsCreatingMockApproval(true);
    setError(null);

    try {
      await createMockApprovalClient();
      await refreshWorkspace();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to create mock approval",
      );
    } finally {
      setIsCreatingMockApproval(false);
    }
  }

  async function handleApprove(id: string) {
    setProcessingApprovalId(id);
    setError(null);

    try {
      await approveRequestClient(id);
      await refreshWorkspace();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to approve request",
      );
    } finally {
      setProcessingApprovalId(null);
    }
  }

  async function handleCancel(id: string) {
    setProcessingApprovalId(id);
    setError(null);

    try {
      await cancelRequestClient(id);
      await refreshWorkspace();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to cancel request",
      );
    } finally {
      setProcessingApprovalId(null);
    }
  }

  const groupedItems = useMemo(() => {
    return statuses.map((status) => ({
      status,
      items: items.filter((item) => item.status === status),
    }));
  }, [items]);

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-8 text-zinc-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-2">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-zinc-500">
            ForgeBoard
          </p>

          <h1 className="text-3xl font-semibold tracking-tight">
            Agentic Dev Workflow Workspace
          </h1>

          <p className="max-w-2xl text-sm leading-6 text-zinc-400">
            Manual workspace first. Agent proposals must become approval
            requests before they can mutate workspace data.
          </p>

          {isRefreshing ? (
            <p className="text-sm text-zinc-500">Refreshing workspace...</p>
          ) : null}
        </header>

        {error ? (
          <p className="rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        ) : null}

        <section className="rounded-2xl border border-amber-900/40 bg-amber-950/20 p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.25em] text-amber-500/80">
                Approval Gate
              </p>

              <h2 className="mt-2 text-lg font-medium text-amber-50">
                Pending agent action proposals
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-amber-100/60">
                This is the first agentic layer: proposed tool calls are stored
                as approval requests. Nothing mutates workspace data until you
                approve it.
              </p>
            </div>

            <button
              className="rounded-xl bg-amber-100 px-4 py-2 text-sm font-medium text-amber-950 disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              disabled={isCreatingMockApproval}
              onClick={() => void handleCreateMockApproval()}
            >
              {isCreatingMockApproval
                ? "Creating proposal..."
                : "Create mock agent proposal"}
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-3">
            {approvals.length === 0 ? (
              <p className="rounded-xl border border-amber-900/30 bg-zinc-950/50 px-4 py-3 text-sm text-amber-100/50">
                No pending approvals
              </p>
            ) : (
              approvals.map((approval) => {
                const isProcessing = processingApprovalId === approval.id;

                return (
                  <article
                    key={approval.id}
                    className="rounded-xl border border-amber-900/30 bg-zinc-950/70 p-4"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-amber-900/50 px-2 py-1 text-xs text-amber-200/80">
                            {approval.status}
                          </span>

                          <span className="rounded-full border border-zinc-800 px-2 py-1 text-xs text-zinc-400">
                            {approval.toolName}
                          </span>
                        </div>

                        <h3 className="mt-3 text-sm font-medium text-zinc-100">
                          {approval.requestedAction}
                        </h3>

                        <pre className="mt-3 max-h-56 overflow-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-xs leading-5 text-zinc-400">
                          {formatToolInput(approval.toolInputJson)}
                        </pre>
                      </div>

                      <div className="flex gap-2">
                        <button
                          className="rounded-xl bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                          type="button"
                          disabled={isProcessing}
                          onClick={() => void handleApprove(approval.id)}
                        >
                          {isProcessing ? "Processing..." : "Approve"}
                        </button>

                        <button
                          className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 disabled:cursor-not-allowed disabled:opacity-50"
                          type="button"
                          disabled={isProcessing}
                          onClick={() => void handleCancel(approval.id)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
          <h2 className="mb-4 text-lg font-medium">
            Create work item manually
          </h2>

          <form
            className="grid gap-4 md:grid-cols-[1fr_1fr_auto]"
            onSubmit={handleCreate}
          >
            <label className="flex flex-col gap-2">
              <span className="text-sm text-zinc-400">Title</span>
              <input
                className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-zinc-500"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Design agent approval flow"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm text-zinc-400">Description</span>
              <input
                className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-zinc-500"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Define approve/cancel execution model"
              />
            </label>

            <div className="flex gap-3">
              <label className="flex flex-col gap-2">
                <span className="text-sm text-zinc-400">Priority</span>
                <select
                  className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-zinc-500"
                  value={priority}
                  onChange={(event) =>
                    setPriority(event.target.value as WorkItemPriority)
                  }
                >
                  {priorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </label>

              <button
                className="self-end rounded-xl bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                type="submit"
                disabled={isCreating}
              >
                {isCreating ? "Creating..." : "Create"}
              </button>
            </div>
          </form>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          {groupedItems.map((group) => (
            <div
              key={group.status}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-medium text-zinc-200">
                  {group.status}
                </h2>

                <span className="rounded-full bg-zinc-800 px-2 py-1 text-xs text-zinc-400">
                  {group.items.length}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {group.items.length === 0 ? (
                  <p className="text-sm text-zinc-600">No work items</p>
                ) : (
                  group.items.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-medium text-zinc-100">
                            {item.title}
                          </h3>

                          {item.description ? (
                            <p className="mt-1 text-sm leading-5 text-zinc-500">
                              {item.description}
                            </p>
                          ) : null}
                        </div>

                        <span className="rounded-full border border-zinc-800 px-2 py-1 text-xs text-zinc-400">
                          {item.priority}
                        </span>
                      </div>

                      <label className="mt-4 flex flex-col gap-2">
                        <span className="text-xs text-zinc-500">Status</span>

                        <select
                          className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-2 text-xs outline-none focus:border-zinc-500"
                          value={item.status}
                          onChange={(event) =>
                            void handleStatusChange(
                              item.id,
                              event.target.value as WorkItemStatus,
                            )
                          }
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </label>
                    </article>
                  ))
                )}
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
