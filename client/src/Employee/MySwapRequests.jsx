import { useEffect, useState } from "react";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";
import { listMySwaps, cancelSwap } from "../api/swapsApi";

function statusBadge(status) {
    if (status === "approved") return <Badge variant="green">approved</Badge>;
    if (status === "rejected") return <Badge variant="red">rejected</Badge>;
    if (status === "cancelled") return <Badge variant="red">cancelled</Badge>;
    return <Badge variant="yellow">pending</Badge>;
}

export default function MySwapRequests() {
    const [items, setItems] = useState([]);
    const [err, setErr] = useState("");
    const [ok, setOk] = useState("");

    async function load() {
        const data = await listMySwaps();
        setItems(data || []);
    }

    useEffect(() => {
        load();
    }, []);

    async function onCancel(id) {
        setErr("");
        setOk("");
        try {
            await cancelSwap(id);
            setOk("Cancelled ✅");
            await load();
        } catch (e2) {
            setErr(e2?.response?.data?.message || "Failed to cancel");
        }
    }

    return (
        <div className="row">
            <div className="card">
                <div className="cardHeader">
                    <h2 className="cardTitle">My swap requests</h2>
                    <p className="cardSub">Track status of your requests</p>
                </div>
                <div className="cardBody">
                    {ok && <div className="alert alertSuccess">{ok}</div>}
                    {err && <div className="alert alertError">{err}</div>}
                </div>
            </div>

            <div className="card">
                <div className="cardBody">
                    {items.length === 0 ? (
                        <EmptyState title="No requests" subtitle="When you request a swap, it will show here." />
                    ) : (
                        <div className="tableWrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Shift</th>
                                        <th>Status</th>
                                        <th>Created</th>
                                        <th style={{ textAlign: "right" }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((r) => (
                                        <tr key={r._id}>
                                            <td style={{ fontWeight: 900 }}>
                                                {r.shift?.dayKey || r.shift?.day || "—"}{" "}
                                                {r.shift?.startTime || "?"}-{r.shift?.endTime || "?"}
                                            </td>
                                            <td>{statusBadge(r.status)}</td>
                                            <td style={{ color: "var(--muted)" }}>
                                                {r.createdAt ? new Date(r.createdAt).toLocaleString() : "—"}
                                            </td>
                                            <td style={{ textAlign: "right" }}>
                                                {r.status === "pending" ? (
                                                    <button className="btn btnGhost" type="button" onClick={() => onCancel(r._id)}>
                                                        Cancel
                                                    </button>
                                                ) : (
                                                    "—"
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
