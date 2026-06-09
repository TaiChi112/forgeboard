import {
    ActorType,
    ApprovalStatus,
    WorkItemPriority,
} from "@/generated/prisma/enums";
import { prisma } from "@/server/db/prisma";
import { createAuditLog } from "@/server/modules/audit/audit-log.service";
import { createWorkItem } from "@/server/modules/work-items/work-item.service";
import { getOrCreateDefaultWorkspace } from "@/server/modules/workspaces/workspace.service";

type CreateWorkItemToolInput = {
    title: string;
    description?: string;
    priority?: WorkItemPriority;
};

function parseCreateWorkItemInput(value: unknown): CreateWorkItemToolInput {
    if (typeof value !== "object" || value === null) {
        throw new Error("Tool input must be an object");
    }

    const input = value as Partial<CreateWorkItemToolInput>;

    if (!input.title || typeof input.title !== "string") {
        throw new Error("Tool input title is required");
    }

    return {
        title: input.title,
        description:
            typeof input.description === "string" ? input.description : undefined,
        priority: input.priority ?? WorkItemPriority.MEDIUM,
    };
}

export async function listPendingApprovalRequests() {
    const workspace = await getOrCreateDefaultWorkspace();

    return prisma.approvalRequest.findMany({
        where: {
            workspaceId: workspace.id,
            status: ApprovalStatus.PENDING,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
}

export async function createMockCreateWorkItemApproval() {
    const workspace = await getOrCreateDefaultWorkspace();

    const approval = await prisma.approvalRequest.create({
        data: {
            workspaceId: workspace.id,
            requestedAction: "Create a new work item for agent approval flow",
            toolName: "create_work_item",
            toolInputJson: {
                title: "Implement approval request foundation",
                description:
                    "Create pending approval flow before agent actions can mutate workspace data",
                priority: WorkItemPriority.HIGH,
            },
            status: ApprovalStatus.PENDING,
        },
    });

    await createAuditLog({
        workspaceId: workspace.id,
        actorType: ActorType.AGENT,
        action: "approval_requested",
        targetType: "ApprovalRequest",
        targetId: approval.id,
        metadataJson: {
            toolName: approval.toolName,
            requestedAction: approval.requestedAction,
        },
    });

    return approval;
}

export async function approveRequest(id: string) {
    const approval = await prisma.approvalRequest.findUnique({
        where: {
            id,
        },
    });

    if (!approval) {
        throw new Error("Approval request not found");
    }

    if (approval.status !== ApprovalStatus.PENDING) {
        throw new Error("Only pending approval requests can be approved");
    }

    if (approval.toolName !== "create_work_item") {
        throw new Error(`Unsupported tool: ${approval.toolName}`);
    }

    const toolInput = parseCreateWorkItemInput(approval.toolInputJson);
    const workItem = await createWorkItem(toolInput);

    const updatedApproval = await prisma.approvalRequest.update({
        where: {
            id,
        },
        data: {
            status: ApprovalStatus.EXECUTED,
            decidedAt: new Date(),
            executedAt: new Date(),
        },
    });

    await createAuditLog({
        workspaceId: approval.workspaceId,
        actorType: ActorType.USER,
        action: "approval_executed",
        targetType: "ApprovalRequest",
        targetId: approval.id,
        metadataJson: {
            toolName: approval.toolName,
            createdWorkItemId: workItem.id,
        },
    });

    return {
        approval: updatedApproval,
        result: workItem,
    };
}

export async function cancelRequest(id: string) {
    const approval = await prisma.approvalRequest.findUnique({
        where: {
            id,
        },
    });

    if (!approval) {
        throw new Error("Approval request not found");
    }

    if (approval.status !== ApprovalStatus.PENDING) {
        throw new Error("Only pending approval requests can be canceled");
    }

    const updatedApproval = await prisma.approvalRequest.update({
        where: {
            id,
        },
        data: {
            status: ApprovalStatus.CANCELED,
            decidedAt: new Date(),
        },
    });

    await createAuditLog({
        workspaceId: approval.workspaceId,
        actorType: ActorType.USER,
        action: "approval_canceled",
        targetType: "ApprovalRequest",
        targetId: approval.id,
        metadataJson: {
            toolName: approval.toolName,
        },
    });

    return updatedApproval;
}