export const API_URL = (process.env.REACT_APP_API_URL || "http://localhost:5050/api").replace(/\/$/, "");

export class ApiError extends Error {
    constructor(message: string, public readonly status: number) {
        super(message);
    }
}

export async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
    const headers = new Headers(options.headers);
    if (options.body) headers.set("Content-Type", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    const response = await fetch(`${API_URL}/${path}`, { ...options, headers });
    const isJson = response.headers.get("content-type")?.includes("application/json");
    const data = isJson ? await response.json() : await response.text();
    if (!response.ok) {
        const message = typeof data === "string" ? data : data?.message;
        throw new ApiError(message || "The request failed. Please try again.", response.status);
    }
    return data as T;
}
