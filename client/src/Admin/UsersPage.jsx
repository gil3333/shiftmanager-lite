import { useEffect, useMemo, useState } from "react";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";

// ⚠️ אם אצלך שמות הפונקציות שונים – תעדכן את ה-import בלבד
import { listUsers, createEmployee, updateUser } from "../api/usersApi";

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [q, setQ] = useState("");
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [err, setErr] = useState("");
    const [ok, setOk] = useState("");

    async function load() {
        const data = await listUsers();
        setUsers(data || []);
    }

    useEffect(() => {
        load();
    }, []);

    const filtered = useMemo(() => {
        const s = q.trim().toLowerCase();
        if (!s) return users;
        return users.filter((u) => {
            const name = (u.name || "").toLowerCase();
            const email = (u.email || "").toLowerCase();
            return name.includes(s) || email.includes(s);
        });
    }, [users, q]);

    function onChange(e) {
        setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    }

    async function onCreate(e) {
        e.preventDefault();
        setErr("");
        setOk("");
        try {
            await createEmployee(form);
            setForm({ name: "", email: "", password: "" });
            setOk("Employee created ✅");
            await load();
        } catch (e2) {
            setErr(e2?.response?.data?.message || "Failed to create employee");
        }
    }

    async function toggleActive(u) {
        setErr("");
        setOk("");
        try {
            await updateUser(u._id, { isActive: !u.isActive });
            await load();
        } catch (e2) {
            setErr(e2?.response?.data?.message || "Failed to update user");
        }
    }

    return (
        <div className="row">
            <div className="card">
                <div className="cardHeader">
                    <h2 className="cardTitle">Users</h2>
                    <p className="cardSub">Create employees and manage access</p>
                </div>

                <div className="cardBody">
                    <form onSubmit={onCreate} className="row">
                        <div className="row row3">
                            <div className="field">
                                <div className="label">Name</div>
                                <input className="input" name="name" value={form.name} onChange={onChange} placeholder="Jane" />
                            </div>

                            <div className="field">
                                <div className="label">Email</div>
                                <input className="input" name="email" value={form.email} onChange={onChange} placeholder="jane@mail.com" />
                            </div>

                            <div className="field">
                                <div className="label">Temp password</div>
                                <input className="input" name="password" value={form.password} onChange={onChange} placeholder="123456" />
                            </div>
                        </div>

                        <button className="btn btnPrimary" type="submit">Create employee</button>
                    </form>

                    {ok && <div className="alert alertSuccess" style={{ marginTop: 12 }}>{ok}</div>}
                    {err && <div className="alert alertError" style={{ marginTop: 12 }}>{err}</div>}
                </div>
            </div>

            <div className="card">
                <div className="cardHeader">
                    <div className="toolbar">
                        <div>
                            <h3 className="cardTitle" style={{ fontSize: 18, margin: 0 }}>All users</h3>
                            <p className="cardSub">Search and enable/disable</p>
                        </div>
                        <div className="spacer" />
                        <div style={{ width: 260 }}>
                            <input className="input" placeholder="Search by name/email..." value={q} onChange={(e) => setQ(e.target.value)} />
                        </div>
                    </div>
                </div>

                <div className="cardBody">
                    {filtered.length === 0 ? (
                        <EmptyState title="No users found" subtitle="Try changing the search query." />
                    ) : (
                        <div className="tableWrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Active</th>
                                        <th style={{ textAlign: "right" }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((u) => (
                                        <tr key={u._id}>
                                            <td style={{ fontWeight: 900 }}>{u.name}</td>
                                            <td style={{ color: "var(--muted)" }}>{u.email}</td>
                                            <td>
                                                <Badge variant={u.role === "admin" ? "blue" : "yellow"}>{u.role}</Badge>
                                            </td>
                                            <td>
                                                {u.isActive ? <Badge variant="green">true</Badge> : <Badge variant="red">false</Badge>}
                                            </td>
                                            <td style={{ textAlign: "right" }}>
                                                <button className="btn btnGhost" type="button" onClick={() => toggleActive(u)}>
                                                    {u.isActive ? "Disable" : "Enable"}
                                                </button>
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
