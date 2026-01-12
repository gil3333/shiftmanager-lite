import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

function Tile({ to, title, desc }) {
    return (
        <Link to={to} className="card" style={{ padding: 16, display: "block" }}>
            <div style={{ fontWeight: 900, letterSpacing: "-0.02em" }}>{title}</div>
            <div style={{ marginTop: 6, fontSize: 14, color: "var(--muted)" }}>{desc}</div>
        </Link>
    );
}

export default function Dashboard() {
    const { user, loading } = useAuth();

    // אם Auth עדיין טוען את /me
    if (loading) {
        return (
            <div className="card">
                <div className="cardBody" style={{ color: "var(--muted)" }}>
                    Loading dashboard...
                </div>
            </div>
        );
    }

    // אם לא מחובר בכלל
    if (!user) {
        return (
            <div className="card">
                <div className="cardBody">
                    <div style={{ fontWeight: 900 }}>Not logged in</div>
                    <div style={{ marginTop: 6, color: "var(--muted)" }}>
                        Please login to continue.
                    </div>
                </div>
            </div>
        );
    }

    // תמיכה גם במבנה {user:{...}} אם איכשהו הגיע ככה
    const u = user.user ?? user;

    const email = u?.email || "—";
    const role = u?.role || "employee";

    return (
        <div className="row">
            <div className="card">
                <div className="cardBody">
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                        <div>
                            <h2 className="cardTitle" style={{ margin: 0 }}>Dashboard</h2>
                            <p className="cardSub" style={{ margin: "6px 0 0 0" }}>
                                Logged in as <b>{email}</b> · <b>{role}</b>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row row2">
                {role === "admin" ? (
                    <>
                        <Tile to="/admin/week" title="Week schedule" desc="Manage shifts in weekly view." />
                        <Tile to="/admin/users" title="Users" desc="Create employees and manage access." />
                        <Tile to="/admin/swaps" title="Swap inbox" desc="Approve/reject swap requests." />
                    </>
                ) : (
                    <>
                        <Tile to="/employee/shifts" title="My shifts" desc="See your assigned shifts." />
                        <Tile to="/employee/swaps" title="My swaps" desc="Track swap requests." />
                    </>
                )}
            </div>
        </div>
    );
}
