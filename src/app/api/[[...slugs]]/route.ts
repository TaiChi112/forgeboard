import { Elysia } from "elysia";

const app = new Elysia({ prefix: "/api" }).get("/health", () => {
    return {
        ok: true,
        service: "forgeboard-api",
    };
});

export const GET = app.fetch;
export const POST = app.fetch;
export const PATCH = app.fetch;
export const DELETE = app.fetch;

export type App = typeof app;