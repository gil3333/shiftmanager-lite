import { api } from "./axios";

export async function listUsers() {
    const { data } = await api.get("/api/users");
    return data.users;
}

export async function createEmployee(payload) {
    const { data } = await api.post("/api/users", payload);
    return data;
}

export async function updateUser(id, patch) {
    const { data } = await api.patch(`/api/users/${id}`, patch);
    return data.user;
}
