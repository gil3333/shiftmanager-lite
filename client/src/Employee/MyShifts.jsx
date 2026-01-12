import { useEffect, useState } from "react";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";

// ⚠️ עדכן לפי ה-API שלך
import { listMyShifts } from "../api/shiftsApi";

export default function MyShifts() {
    const [shifts, setShifts] = useState([]);

    useEffect(() => {
        (async () => {
            const data = await listMyShifts();
            setShifts(data || []);
        })();
    }, []);

    return (
        <div className="row">
            <div className="card">
                <div className="cardHeader">
                    <h2 className="cardTitle">My shifts</h2>
                    <p className="cardSub">Your assigned shifts</p>
                </div>
                <div className="cardBody">
                    {shifts.length === 0 ? (
                        <EmptyState title="No shifts yet" subtitle="When admin assigns shifts, they’ll appear here." />
                    ) : (
                        <div className="row row2">
                            {shifts.map((s) => (
                                <div key={s._id} className="card" style={{ boxShadow: "none" }}>
                                    <div className="cardBody">
                                        <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                                            <div style={{ fontWeight: 900 }}>
                                                {s.dayKey} · {s.startTime}-{s.endTime}
                                            </div>
                                            <Badge variant={s.status === "completed" ? "green" : s.status === "assigned" ? "blue" : "yellow"}>
                                                {s.status}
                                            </Badge>
                                        </div>
                                        <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 14 }}>
                                            Role: <b style={{ color: "var(--text)" }}>{s.roleLabel || s.role}</b>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
