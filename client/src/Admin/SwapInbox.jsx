import { useEffect, useState } from "react";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";
import { listSwaps, approveSwap, rejectSwap } from "../api/swapsApi";

function statusBadge(status) {
    if (status === "approved") return <Badge variant="green">approved</Badge>;
    if (status === "rejected") return <Badge variant="red">rejected</Badge>;
    if (status === "cancelled") return <Badge variant="red">cancelled</Badge>;
    return <Badge variant="yellow">pending</Badge>;
}

export default function SwapInbox() {
    const [items, setItems] = useState([]);
    const [err, setErr] = useState("");
    const [ok, setOk] = useState("");

    async function load() {
        // אם השרת שלך תומך בפילטרים, אפשר להעביר { status: 'pending' } וכו'
        const data = await listSwaps();
        setItems(data || []);
    }

    useEffect(() => {
        load();
    }, []);

    async function onApprove(id) {
        setErr("");
        setOk("");
        try {
            await approveSwap(id);
            setOk("Approved ✅");
            await load();
        } catch (e2) {
            setErr(e2?.response?.data?.message || "Failed to approve");
        }
    }

    async function onReject(id) {
        setErr("");
        setOk("");
        try {
            await rejectSwap(id);
            setOk("Rejected ✅");
            await load();
        } catch (e2) {
            setErr(e2?.response?.data?.message || "Failed to reject");
        }
    }

    return (
        <div className="row">
            <div className="card">
                <div className="cardHeader">
                    <h2 className="cardTitle">Swap inbox</h2>
                    <p className="cardSub">Approve or reject swap requests</p>
                </div>
                <div className="cardBody">
                    {ok && <div className="alert alertSuccess">{ok}</div>}
                    {err && <div className="alert alertError">{err}</div>}
                </div>
            </div>

            <div className="card">
                <div className="cardBody">
                    {items.length === 0 ? (
                        <EmptyState title="No swap requests" subtitle="When employees request swaps, they’ll appear here." />
                    ) : (
                        <div className="tableWrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>From</th>
                                        <th>Shift</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: "right" }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((r) => (
                                        <tr key={r._id}>
                                            <td style={{ fontWeight: 900 }}>{r.requester?.name || "—"}</td>
                                            <td style={{ color: "var(--muted)" }}>
                                                {r.shift?.dayKey || r.shift?.day || "—"}{" "}
                                                {r.shift?.startTime || "?"}-{r.shift?.endTime || "?"}
                                            </td>
                                            <td>{statusBadge(r.status)}</td>
                                            <td style={{ textAlign: "right" }}>
                                                <div style={{ display: "inline-flex", gap: 8 }}>
                                                    <button className="btn btnPrimary" type="button" onClick={() => onApprove(r._id)}>
                                                        Approve
                                                    </button>
                                                    <button className="btn btnGhost" type="button" onClick={() => onReject(r._id)}>
                                                        Reject
                                                    </button>
                                                </div>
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
