import { prisma } from "@/server/db/prisma";
import type { ActorType } from "@/generated/prisma/enums";

export async function createAuditLog(input: {
    workspaceId: string;
    actorType: ActorType;
    action: string;
    targetType: string;
    targetId?: string;
    metadataJson?: unknown;
}) {
    return prisma.auditLog.create({
        data: {
            workspaceId: input.workspaceId,
            actorType: input.actorType,
            action: input.action,
            targetType: input.targetType,
            targetId: input.targetId,
            metadataJson: input.metadataJson ?? undefined,
        },
    });
}