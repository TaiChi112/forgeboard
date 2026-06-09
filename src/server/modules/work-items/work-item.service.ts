import {
    WorkItemPriority,
    WorkItemStatus,
} from "@/generated/prisma/enums";
import { prisma } from "@/server/db/prisma";
import { getOrCreateDefaultWorkspace } from "@/server/modules/workspaces/workspace.service";

export async function listWorkItems() {
    const workspace = await getOrCreateDefaultWorkspace();

    return prisma.workItem.findMany({
        where: {
            workspaceId: workspace.id,
        },
        include: {
            checklistItems: {
                orderBy: {
                    order: "asc",
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
}

export async function createWorkItem(input: {
    title: string;
    description?: string;
    priority?: WorkItemPriority;
}) {
    const workspace = await getOrCreateDefaultWorkspace();

    return prisma.workItem.create({
        data: {
            workspaceId: workspace.id,
            title: input.title,
            description: input.description,
            priority: input.priority ?? WorkItemPriority.MEDIUM,
        },
    });
}

export async function updateWorkItemStatus(input: {
    id: string;
    status: WorkItemStatus;
}) {
    return prisma.workItem.update({
        where: {
            id: input.id,
        },
        data: {
            status: input.status,
        },
    });
}