import { useEffect, useMemo, useState } from "react";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";
import { createShift, listWeekShifts, updateShift, deleteShift } from "../api/shiftsApi";
import { listUsers } from "../api/usersApi";
import { listRoles } from "../api/rolesApi";
import { daysOfWeek, startOfWeekISO, addDaysISO, endOfWeekISO } from "../utils/dates";

function prettyISO(iso) {
    return new Date(iso).toLocaleDateString("he-IL");
}

function Modal({ open, title, children, onClose }) {
    if (!open) return null;
    return (
        <div
            onMouseDown={onClose}
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.35)",
                display: "grid",
                placeItems: "center",
                zIndex: 80,
                padding: 16,
            }}
        >
            <div
                onMouseDown={(e) => e.stopPropagation()}
                className="card"
                style={{ width: "100%", maxWidth: 560 }}
            >
                <div className="cardHeader" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <div>
                        <div className="cardTitle">{title}</div>
                        <div className="cardSub">Fill details and save</div>
                    </div>
                    <button className="btn btnGhost" type="button" onClick={onClose}>
                        ✕
                    </button>
                </div>
                <div className="cardBody">{children}</div>
            </div>
        </div>
    );
}

export default function WeekSchedule() {
    const [shifts, setShifts] = useState([]);
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);

    const [err, setErr] = useState("");
    const [ok, setOk] = useState("");

    const [weekStartISO, setWeekStartISO] = useState(() => startOfWeekISO(new Date()));
    const weekEndISO = endOfWeekISO(weekStartISO);

    // Modal state
    const [open, setOpen] = useState(false);
    const [mode, setMode] = useState("create"); // "create" | "edit"
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        date: "",
        startTime: "09:00",
        endTime: "17:00",
        roleId: "",
        assignedTo: "",
        notes: "",
    });

    const days = useMemo(() => {
        return daysOfWeek.map((key, idx) => ({
            key,
            iso: addDaysISO(weekStartISO, idx),
        }));
    }, [weekStartISO]);

    async function loadShifts() {
        setErr("");
        const data = await listWeekShifts(weekStartISO, weekEndISO);
        setShifts(data || []);
    }

    async function loadUsers() {
        try {
            const data = await listUsers();
            setUsers((data || []).filter((u) => u.isActive));
        } catch {
            setUsers([]);
        }
    }

    async function loadRoles() {
        try {
            const data = await listRoles();
            setRoles(data || []);
        } catch {
            setRoles([]);
        }
    }

    useEffect(() => {
        loadShifts();
        loadUsers();
        loadRoles();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [weekStartISO]);

    const byDate = useMemo(() => {
        const map = new Map();
        for (const d of days) map.set(d.iso, []);

        for (const s of shifts) {
            const iso = s.date;
            if (!iso) continue;
            if (!map.has(iso)) map.set(iso, []);
            map.get(iso).push(s);
        }

        for (const [iso, arr] of map) {
            arr.sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));
            map.set(iso, arr);
        }

        return map;
    }, [shifts, days]);

    function prevWeek() {
        setWeekStartISO(addDaysISO(weekStartISO, -7));
    }
    function nextWeek() {
        setWeekStartISO(addDaysISO(weekStartISO, 7));
    }
    function thisWeek() {
        setWeekStartISO(startOfWeekISO(new Date()));
    }

    function onChange(e) {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
    }

    function openCreateForDate(iso) {
        setErr("");
        setOk("");
        setMode("create");
        setEditingId(null);

        const defaultRoleId = roles?.[0]?._id || "";

        setForm({
            date: iso,
            startTime: "09:00",
            endTime: "17:00",
            roleId: defaultRoleId,
            assignedTo: "",
            notes: "",
        });
        setOpen(true);
    }

    function openEdit(shift) {
        setErr("");
        setOk("");
        setMode("edit");
        setEditingId(shift._id);

        // אם המשמרת נשמרה בעבר כ-roleLabel בלבד, ננסה למצוא roleId מתאים לפי שם
        const roleIdFromShift =
            shift.roleId ||
            roles.find((r) => r.name === shift.roleLabel)?._id ||
            roles?.[0]?._id ||
            "";

        setForm({
            date: shift.date || "",
            startTime: shift.startTime || "09:00",
            endTime: shift.endTime || "17:00",
            roleId: roleIdFromShift,
            assignedTo: shift.assignedTo?._id || shift.assignedTo || "",
            notes: shift.notes || "",
        });

        setOpen(true);
    }

    function resolveRoleName(roleId) {
        const r = roles.find((x) => x._id === roleId);
        return r?.name || "";
    }

    async function onSubmit(e) {
        e.preventDefault();
        setErr("");
        setOk("");

        if (!form.date || !form.startTime || !form.endTime || !form.roleId) {
            setErr("Please fill: role, start, end");
            return;
        }

        // השרת אצלך יוצר משמרת עם roleId + ממיר ל-roleLabel (או לפחות roleLabel)
        // אנחנו שולחים roleId. אם השרת עדיין מצפה roleLabel, תגיד לי ואעדכן גם את השרת.
        const payload = {
            date: form.date,
            startTime: form.startTime,
            endTime: form.endTime,
            roleId: form.roleId,
            // בשביל תאימות לאחור, שולחים גם roleLabel (אם השרת עדיין עובד עם roleLabel)
            roleLabel: resolveRoleName(form.roleId),
            assignedTo: form.assignedTo || null,
            notes: form.notes || "",
        };

        try {
            if (mode === "create") {
                await createShift(payload);
                setOk("Shift created ✅");
            } else {
                await updateShift(editingId, payload);
                setOk("Shift updated ✅");
            }

            setOpen(false);
            await loadShifts();
        } catch (e2) {
            setErr(e2?.response?.data?.message || "Failed to save shift");
        }
    }

    async function onDelete(shift) {
        setErr("");
        setOk("");
        const yes = window.confirm("Delete this shift?");
        if (!yes) return;

        try {
            await deleteShift(shift._id);
            setOk("Shift deleted ✅");
            await loadShifts();
        } catch (e2) {
            setErr(e2?.response?.data?.message || "Failed to delete shift");
        }
    }

    return (
        <div className="row">
            <div className="card">
                <div className="cardHeader">
                    <h2 className="cardTitle">Week schedule</h2>
                    <p className="cardSub">
                        {prettyISO(weekStartISO)} – {prettyISO(weekEndISO)}
                    </p>
                </div>

                <div className="cardBody" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    <button className="btn btnGhost" type="button" onClick={prevWeek}>
                        ← Prev
                    </button>
                    <button className="btn btnGhost" type="button" onClick={thisWeek}>
                        This week
                    </button>
                    <button className="btn btnGhost" type="button" onClick={nextWeek}>
                        Next →
                    </button>

                    <div style={{ flex: 1 }} />

                    {ok && <div className="alert alertSuccess">{ok}</div>}
                    {err && <div className="alert alertError">{err}</div>}
                </div>
            </div>

            <div className="row row2">
                {days.map(({ key, iso }) => {
                    const list = byDate.get(iso) || [];
                    return (
                        <div key={iso} className="card">
                            <div className="cardBody">
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                                    <div style={{ fontWeight: 900 }}>
                                        {key} · {prettyISO(iso)}
                                    </div>

                                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                        <Badge>{list.length} shifts</Badge>
                                        <button className="btn btnPrimary" type="button" onClick={() => openCreateForDate(iso)}>
                                            + Add shift
                                        </button>
                                    </div>
                                </div>

                                <div className="row" style={{ marginTop: 12 }}>
                                    {list.length === 0 ? (
                                        <EmptyState title="No shifts" subtitle="Add a shift for this date." />
                                    ) : (
                                        list.map((s) => (
                                            <div key={s._id} className="card" style={{ boxShadow: "none" }}>
                                                <div className="cardBody" style={{ padding: 14 }}>
                                                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                                                        <div style={{ fontWeight: 900 }}>
                                                            {s.startTime}-{s.endTime}
                                                        </div>

                                                        <div style={{ display: "flex", gap: 8 }}>
                                                            <button className="btn btnGhost" type="button" onClick={() => openEdit(s)}>
                                                                Edit
                                                            </button>
                                                            <button className="btn btnGhost" type="button" onClick={() => onDelete(s)}>
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div style={{ marginTop: 6, fontSize: 14, color: "var(--muted)" }}>
                                                        Role:{" "}
                                                        <b style={{ color: "var(--text)" }}>
                                                            {s.roleLabel || roles.find((r) => r._id === s.roleId)?.name || "—"}
                                                        </b>
                                                    </div>

                                                    <div style={{ marginTop: 6, fontSize: 13, color: "var(--muted)" }}>
                                                        Assigned: <b style={{ color: "var(--text)" }}>{s.assignedTo?.name || "—"}</b>
                                                    </div>

                                                    {s.notes ? (
                                                        <div style={{ marginTop: 6, fontSize: 13, color: "var(--muted)" }}>
                                                            Notes: <b style={{ color: "var(--text)" }}>{s.notes}</b>
                                                        </div>
                                                    ) : null}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <Modal
                open={open}
                title={`${mode === "create" ? "Create shift" : "Edit shift"} · ${form.date ? prettyISO(form.date) : ""}`}
                onClose={() => setOpen(false)}
            >
                <form className="row" onSubmit={onSubmit}>
                    <div className="row row2">
                        <div className="field">
                            <div className="label">Start</div>
                            <input className="input" name="startTime" value={form.startTime} onChange={onChange} placeholder="09:00" />
                        </div>

                        <div className="field">
                            <div className="label">End</div>
                            <input className="input" name="endTime" value={form.endTime} onChange={onChange} placeholder="17:00" />
                        </div>
                    </div>

                    <div className="field">
                        <div className="label">Role</div>
                        <select className="select" name="roleId" value={form.roleId} onChange={onChange}>
                            <option value="">בחר תפקיד…</option>
                            {roles.map((r) => (
                                <option key={r._id} value={r._id}>
                                    {r.name}
                                </option>
                            ))}
                        </select>

                        {roles.length === 0 ? (
                            <div style={{ marginTop: 8, fontSize: 13, color: "var(--muted)" }}>
                                אין תפקידים עדיין. צור תפקידים במסך <b>Roles</b>.
                            </div>
                        ) : null}
                    </div>

                    <div className="field">
                        <div className="label">Assign to</div>
                        <select className="select" name="assignedTo" value={form.assignedTo} onChange={onChange}>
                            <option value="">— Unassigned —</option>
                            {users.map((u) => (
                                <option key={u._id} value={u._id}>
                                    {u.name} · {u.email}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="field">
                        <div className="label">Notes</div>
                        <textarea
                            className="input"
                            style={{ minHeight: 90, resize: "vertical" }}
                            name="notes"
                            value={form.notes}
                            onChange={onChange}
                            placeholder="Optional..."
                        />
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                        <button className="btn btnGhost" type="button" onClick={() => setOpen(false)}>
                            Cancel
                        </button>
                        <button className="btn btnPrimary" type="submit" disabled={roles.length === 0}>
                            {mode === "create" ? "Save shift" : "Update shift"}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
