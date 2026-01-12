import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { useToast } from "./ToastProvider";

function Tab({ to, children }) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) => `tab ${isActive ? "tabActive" : ""}`}
        >
            {children}
        </NavLink>
    );
}

export default function Navbar() {
    const { user, logout } = useAuth();
    const nav = useNavigate();
    const toast = useToast();

    async function onLogout() {
        await logout();
        toast.push("Logged out", "success");
        nav("/login");
    }

    return (
        <header className="navbar">
            <div className="container">
                <div className="navbarInner">
                    <Link to="/dashboard" className="brand">
                        ShiftManager <span>Lite</span>
                    </Link>

                    <div style={{ flex: 1 }} />

                    {user ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div className="tabs">
                                {user.role === "admin" ? (
                                    <>
                                        <Tab to="/admin/week">Week</Tab>
                                        <Tab to="/admin/users">Users</Tab>
                                        <Tab to="/admin/swaps">Swaps</Tab>
                                        <Tab to="/admin/roles">Roles</Tab>
                                    </>
                                ) : (
                                    <>
                                        <Tab to="/employee/shifts">My shifts</Tab>
                                        <Tab to="/employee/swaps">My swaps</Tab>
                                    </>
                                )}
                            </div>

                            <div className="userPill">
                                <div style={{ fontSize: 12, color: "var(--muted)", maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {user.email}
                                </div>
                                <div className="role">{user.role}</div>
                            </div>

                            <button className="btn btnPrimary" onClick={onLogout}>
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link className="btn btnPrimary" to="/login">
                            Login
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}
