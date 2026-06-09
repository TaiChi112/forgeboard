import type {
    CreateWorkItemInput,
    UpdateWorkItemStatusInput,
    WorkItemDto,
} from "@/shared/types/work-item";

const API_BASE_URL = "/api";

async function parseResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const text = await response.text();

        throw new Error(
            text || `Request failed with status ${response.status}`,
        );
    }

    return response.json() as Promise<T>;
}

export async function listWorkItemsClient(): Promise<WorkItemDto[]> {
    const response = await fetch(`${API_BASE_URL}/work-items`, {
        method: "GET",
        cache: "no-store",
    });

    return parseResponse<WorkItemDto[]>(response);
}

export async function createWorkItemClient(
    input: CreateWorkItemInput,
): Promise<WorkItemDto> {
    const response = await fetch(`${API_BASE_URL}/work-items`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
    });

    return parseResponse<WorkItemDto>(response);
}

export async function updateWorkItemStatusClient(
    id: string,
    input: UpdateWorkItemStatusInput,
): Promise<WorkItemDto> {
    const response = await fetch(`${API_BASE_URL}/work-items/${id}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
    });

    return parseResponse<WorkItemDto>(response);
}