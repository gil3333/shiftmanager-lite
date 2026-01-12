import { api } from "./axios";

export async function registerAdmin(payload) {
    const { data } = await api.post("/api/auth/register-admin", payload);
    return data;
}

export async function getBusinesses() {
    const { data } = await api.get("/api/auth/businesses");
    return data.businesses;
}

export async function login(payload) {
    const { data } = await api.post("/api/auth/login", payload);
    return data;
}

export async function logout() {
    const { data } = await api.post("/api/auth/logout");
    return data;
}

export async function me() {
    const { data } = await api.get("/api/auth/me");
    return data.user;
}
