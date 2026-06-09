import type { ApprovalRequestDto } from "@/shared/types/approval";

const API_BASE_URL = "/api";

async function parseResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const text = await response.text();

        throw new Error(text || `Request failed with status ${response.status}`);
    }

    return response.json() as Promise<T>;
}

export async function listPendingApprovalsClient(): Promise<
    ApprovalRequestDto[]
> {
    const response = await fetch(`${API_BASE_URL}/approvals/pending`, {
        method: "GET",
        cache: "no-store",
    });

    return parseResponse<ApprovalRequestDto[]>(response);
}

export async function createMockApprovalClient(): Promise<ApprovalRequestDto> {
    const response = await fetch(`${API_BASE_URL}/approvals/mock-create-work-item`, {
        method: "POST",
    });

    return parseResponse<ApprovalRequestDto>(response);
}

export async function approveRequestClient(id: string): Promise<unknown> {
    const response = await fetch(`${API_BASE_URL}/approvals/${id}/approve`, {
        method: "POST",
    });

    return parseResponse<unknown>(response);
}

export async function cancelRequestClient(id: string): Promise<ApprovalRequestDto> {
    const response = await fetch(`${API_BASE_URL}/approvals/${id}/cancel`, {
        method: "POST",
    });

    return parseResponse<ApprovalRequestDto>(response);
}