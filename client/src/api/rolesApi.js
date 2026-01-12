import { api } from "./axios";

export async function listRoles() {
    const { data } = await api.get("/api/roles");
    return data.roles;
}

export async function createRole(name) {
    const { data } = await api.post("/api/roles", { name });
    return data.role;
}

export async function deleteRole(id) {
    const { data } = await api.delete(`/api/roles/${id}`);
    return data;
}
