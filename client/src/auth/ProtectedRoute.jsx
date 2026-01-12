import { Navigate } from "react-router-dom";
import { useAuth } from "./useAuth";

export default function ProtectedRoute({ children, role }) {
    const { user, loading } = useAuth();

    if (loading) return <div style={{ padding: 24 }}>Loading...</div>;

    // user הוא payload עם sub
    if (!user || !user.sub) return <Navigate to="/login" replace />;

    if (role && user.role !== role) return <Navigate to="/dashboard" replace />;

    return children;
}
