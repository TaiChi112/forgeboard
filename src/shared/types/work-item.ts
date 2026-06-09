export type WorkItemStatus =
    | "BACKLOG"
    | "TODO"
    | "IN_PROGRESS"
    | "IN_REVIEW"
    | "DONE"
    | "CANCELED";

export type WorkItemPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type ChecklistItemDto = {
    id: string;
    workItemId: string;
    content: string;
    isDone: boolean;
    order: number;
    createdAt: string;
    updatedAt: string;
};

export type WorkItemDto = {
    id: string;
    workspaceId: string;
    title: string;
    description: string | null;
    status: WorkItemStatus;
    priority: WorkItemPriority;
    createdAt: string;
    updatedAt: string;
    checklistItems: ChecklistItemDto[];
};

export type CreateWorkItemInput = {
    title: string;
    description?: string;
    priority?: WorkItemPriority;
};

export type UpdateWorkItemStatusInput = {
    status: WorkItemStatus;
};