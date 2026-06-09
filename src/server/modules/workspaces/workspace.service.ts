import { prisma } from "@/server/db/prisma";

const DEFAULT_WORKSPACE_NAME = "Default Workspace";

export async function getOrCreateDefaultWorkspace() {
    const existing = await prisma.workspace.findFirst({
        where: {
            name: DEFAULT_WORKSPACE_NAME,
        },
    });

    if (existing) return existing;

    return prisma.workspace.create({
        data: {
            name: DEFAULT_WORKSPACE_NAME,
        },
    });
}