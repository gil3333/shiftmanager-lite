import { api } from "./axios";

export async function createShift(payload) {
    const { data } = await api.post("/api/shifts", payload);
    return data.shift;
}

export async function listShifts(params) {
    const { data } = await api.get("/api/shifts", { params });
    return data.shifts;
}

export async function listMyShifts(params) {
    const { data } = await api.get("/api/shifts/mine", { params });
    return data.shifts;
}

export async function updateShift(id, patch) {
    const { data } = await api.patch(`/api/shifts/${id}`, patch);
    return data.shift;
}

export async function deleteShift(id) {
    const { data } = await api.delete(`/api/shifts/${id}`);
    return data;
}
export async function listWeekShifts(from, to) {
    const { data } = await api.get("/api/shifts", { params: { from, to } });
    return data.shifts;
}

