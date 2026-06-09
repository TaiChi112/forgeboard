export type ApprovalStatus =
    | "PENDING"
    | "APPROVED"
    | "REJECTED"
    | "EXECUTED"
    | "CANCELED";

export type ApprovalRequestDto = {
    id: string;
    workspaceId: string;
    requestedAction: string;
    toolName: string;
    toolInputJson: unknown;
    status: ApprovalStatus;
    createdAt: string;
    decidedAt: string | null;
    executedAt: string | null;
};