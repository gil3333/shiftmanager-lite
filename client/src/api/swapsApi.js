import { api } from "./axios";

export async function createSwap(payload) {
    const { data } = await api.post("/api/swaps", payload);
    return data.swap;
}

export async function listSwaps(params) {
    const { data } = await api.get("/api/swaps", { params });
    return data.swaps;
}

export async function listMySwaps() {
    const { data } = await api.get("/api/swaps/mine");
    return data.swaps;
}

export async function approveSwap(id, payload = {}) {
    const { data } = await api.post(`/api/swaps/${id}/approve`, payload);
    return data;
}

export async function rejectSwap(id) {
    const { data } = await api.post(`/api/swaps/${id}/reject`);
    return data;
}

export async function cancelSwap(id) {
    const { data } = await api.post(`/api/swaps/${id}/cancel`);
    return data;
}
