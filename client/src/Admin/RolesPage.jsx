import { useEffect, useMemo, useState } from "react";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";
import { createRole, deleteRole, listRoles } from "../api/rolesApi";

export default function RolesPage() {
    const [roles, setRoles] = useState([]);
    const [name, setName] = useState("");
    const [q, setQ] = useState("");

    const [err, setErr] = useState("");
    const [ok, setOk] = useState("");

    async function load() {
        const data = await listRoles();
        setRoles(data || []);
    }

    useEffect(() => {
        load();
    }, []);

    const filtered = useMemo(() => {
        const s = q.trim().toLowerCase();
        if (!s) return roles;
        return roles.filter((r) => (r.name || "").toLowerCase().includes(s));
    }, [roles, q]);

    async function onCreate(e) {
        e.preventDefault();
        setErr("");
        setOk("");

        const n = name.trim();
        if (!n) {
            setErr("Please enter a role name");
            return;
        }

        try {
            await createRole(n);
            setName("");
            setOk("Role created ✅");
            await load();
        } catch (e2) {
            setErr(e2?.response?.data?.message || "Failed to create role");
        }
    }

    async function onDelete(role) {
        setErr("");
        setOk("");
        const yes = window.confirm(`Delete role "${role.name}"?`);
        if (!yes) return;

        try {
            await deleteRole(role._id);
            setOk("Role deleted ✅");
            await load();
        } catch (e2) {
            setErr(e2?.response?.data?.message || "Failed to delete role");
        }
    }

    return (
        <div className="row">
            <div className="card">
                <div className="cardHeader">
                    <h2 className="cardTitle">Roles</h2>
                    <p className="cardSub">Create and delete roles for your business</p>
                </div>

                <div className="cardBody">
                    <form onSubmit={onCreate} className="row">
                        <div className="row row2">
                            <div className="field">
                                <div className="label">Role name</div>
                                <input
                                    className="input"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder='e.g. "קופאי", "מחסנאי", "מנהל משמרת"'
                                />
                            </div>

                            <div className="field" style={{ display: "flex", alignItems: "flex-end" }}>
                                <button className="btn btnPrimary" type="submit" style={{ width: "100%" }}>
                                    Add role
                                </button>
                            </div>
                        </div>
                    </form>

                    {ok && <div className="alert alertSuccess" style={{ marginTop: 12 }}>{ok}</div>}
                    {err && <div className="alert alertError" style={{ marginTop: 12 }}>{err}</div>}
                </div>
            </div>

            <div className="card">
                <div className="cardHeader">
                    <div className="toolbar">
                        <div>
                            <h3 className="cardTitle" style={{ fontSize: 18, margin: 0 }}>All roles</h3>
                            <p className="cardSub">Search and delete</p>
                        </div>
                        <div className="spacer" />
                        <div style={{ width: 260 }}>
                            <input
                                className="input"
                                placeholder="Search roles..."
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className="cardBody">
                    {filtered.length === 0 ? (
                        <EmptyState title="No roles found" subtitle="Create your first role above." />
                    ) : (
                        <div className="tableWrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Role</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: "right" }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((r) => (
                                        <tr key={r._id}>
                                            <td style={{ fontWeight: 900 }}>{r.name}</td>
                                            <td>
                                                <Badge variant={r.isActive === false ? "red" : "green"}>
                                                    {r.isActive === false ? "inactive" : "active"}
                                                </Badge>
                                            </td>
                                            <td style={{ textAlign: "right" }}>
                                                <button className="btn btnGhost" type="button" onClick={() => onDelete(r)}>
                                                    Delete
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
