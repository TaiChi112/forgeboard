import { listPendingApprovalRequests } from "@/server/modules/approvals/approval.service";
import { listWorkItems } from "@/server/modules/work-items/work-item.service";
import type { ApprovalRequestDto } from "@/shared/types/approval";
import type { WorkItemDto } from "@/shared/types/work-item";
import { WorkspaceClient } from "./workspace-client";

function toWorkItemDto(
  item: Awaited<ReturnType<typeof listWorkItems>>[number],
): WorkItemDto {
  return {
    id: item.id,
    workspaceId: item.workspaceId,
    title: item.title,
    description: item.description,
    status: item.status,
    priority: item.priority,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    checklistItems: item.checklistItems.map((checklistItem) => ({
      id: checklistItem.id,
      workItemId: checklistItem.workItemId,
      content: checklistItem.content,
      isDone: checklistItem.isDone,
      order: checklistItem.order,
      createdAt: checklistItem.createdAt.toISOString(),
      updatedAt: checklistItem.updatedAt.toISOString(),
    })),
  };
}

function toApprovalRequestDto(
  approval: Awaited<ReturnType<typeof listPendingApprovalRequests>>[number],
): ApprovalRequestDto {
  return {
    id: approval.id,
    workspaceId: approval.workspaceId,
    requestedAction: approval.requestedAction,
    toolName: approval.toolName,
    toolInputJson: approval.toolInputJson,
    status: approval.status,
    createdAt: approval.createdAt.toISOString(),
    decidedAt: approval.decidedAt ? approval.decidedAt.toISOString() : null,
    executedAt: approval.executedAt ? approval.executedAt.toISOString() : null,
  };
}

export default async function WorkspacePage() {
  const [items, pendingApprovals] = await Promise.all([
    listWorkItems(),
    listPendingApprovalRequests(),
  ]);

  return (
    <WorkspaceClient
      initialItems={items.map(toWorkItemDto)}
      initialApprovals={pendingApprovals.map(toApprovalRequestDto)}
    />
  );
}
