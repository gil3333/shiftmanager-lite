import { createContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/axios";

export const AuthContext = createContext(null);

function isValidUser(u) {
    // אצלך /me מחזיר payload של JWT => יש sub
    return !!(u && (u.sub || u._id) && u.email && u.role);
}

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    async function refreshMe() {
        try {
            const { data } = await api.get("/api/auth/me");
            // השרת מחזיר { user: payload }
            const u = data?.user ?? data;
            setUser(isValidUser(u) ? u : null);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        refreshMe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function login({ businessId, email, password }) {
        await api.post("/api/auth/login", { businessId, email, password });
        await refreshMe(); // מביא user אמיתי מה-/me
    }

    async function logout() {
        try {
            await api.post("/api/auth/logout");
        } finally {
            setUser(null);
        }
    }

    const value = useMemo(
        () => ({ user, loading, login, logout, refreshMe }),
        [user, loading]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
