import { Elysia, t } from "elysia";
import {
    createMockCreateWorkItemApproval,
    approveRequest,
    cancelRequest,
    listPendingApprovalRequests,
} from "@/server/modules/approvals/approval.service";
import {
    createWorkItem,
    listWorkItems,
    updateWorkItemStatus,
} from "@/server/modules/work-items/work-item.service";
import {
    WorkItemPriority,
    WorkItemStatus,
} from "@/generated/prisma/enums";

export const api = new Elysia({ prefix: "/api" })
    .get("/health", () => {
        return {
            ok: true,
            service: "forgeboard-api",
        };
    })
    .get("/work-items", async () => {
        return listWorkItems();
    })
    .post(
        "/work-items",
        async ({ body }) => {
            return createWorkItem({
                title: body.title,
                description: body.description,
                priority: body.priority,
            });
        },
        {
            body: t.Object({
                title: t.String({
                    minLength: 1,
                }),
                description: t.Optional(t.String()),
                priority: t.Optional(
                    t.Union([
                        t.Literal(WorkItemPriority.LOW),
                        t.Literal(WorkItemPriority.MEDIUM),
                        t.Literal(WorkItemPriority.HIGH),
                        t.Literal(WorkItemPriority.URGENT),
                    ]),
                ),
            }),
        },
    )
    .patch(
        "/work-items/:id/status",
        async ({ params, body }) => {
            return updateWorkItemStatus({
                id: params.id,
                status: body.status,
            });
        },
        {
            body: t.Object({
                status: t.Union([
                    t.Literal(WorkItemStatus.BACKLOG),
                    t.Literal(WorkItemStatus.TODO),
                    t.Literal(WorkItemStatus.IN_PROGRESS),
                    t.Literal(WorkItemStatus.IN_REVIEW),
                    t.Literal(WorkItemStatus.DONE),
                    t.Literal(WorkItemStatus.CANCELED),
                ]),
            }),
        },
    )
    .get("/approvals/pending", async () => {
        return listPendingApprovalRequests();
    })
    .post("/approvals/mock-create-work-item", async () => {
        return createMockCreateWorkItemApproval();
    })
    .post("/approvals/:id/approve", async ({ params }) => {
        return approveRequest(params.id);
    })
    .post("/approvals/:id/cancel", async ({ params }) => {
        return cancelRequest(params.id);
    });

export type Api = typeof api;