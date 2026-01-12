import { useState } from "react";
import { registerAdmin } from "../api/authApi";
import { useNavigate, Link } from "react-router-dom";

export default function RegisterAdmin() {
    const nav = useNavigate();

    const [form, setForm] = useState({
        businessName: "",
        name: "",
        email: "",
        password: ""
    });

    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(false);
    const [ok, setOk] = useState("");

    function onChange(e) {
        setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    }

    async function onSubmit(e) {
        e.preventDefault();
        setErr("");
        setOk("");
        setLoading(true);
        try {
            await registerAdmin(form);
            setOk("Business + Admin created ✅ עכשיו אפשר להתחבר");
            // אפשר להעביר אוטומטית ללוגין:
            setTimeout(() => nav("/login"), 600);
        } catch (e2) {
            setErr(e2?.response?.data?.message || "Failed to create admin");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ minHeight: "60vh", display: "grid", placeItems: "center" }}>
            <div style={{ width: "100%", maxWidth: 460 }}>
                <div className="card">
                    <div className="cardHeader">
                        <h2 className="cardTitle">Create Business + Admin</h2>
                        <p className="cardSub">Bootstrap your first admin account</p>
                    </div>

                    <div className="cardBody">
                        <form onSubmit={onSubmit} className="row">
                            <div className="row row2">
                                <div className="field">
                                    <div className="label">Business name</div>
                                    <input
                                        className="input"
                                        name="businessName"
                                        placeholder="My Bakery"
                                        value={form.businessName}
                                        onChange={onChange}
                                    />
                                </div>

                                <div className="field">
                                    <div className="label">Admin name</div>
                                    <input
                                        className="input"
                                        name="name"
                                        placeholder="Gil"
                                        value={form.name}
                                        onChange={onChange}
                                    />
                                </div>
                            </div>

                            <div className="field">
                                <div className="label">Admin email</div>
                                <input
                                    className="input"
                                    name="email"
                                    placeholder="admin@mail.com"
                                    value={form.email}
                                    onChange={onChange}
                                    autoComplete="email"
                                />
                            </div>

                            <div className="field">
                                <div className="label">Password</div>
                                <input
                                    className="input"
                                    name="password"
                                    type="password"
                                    placeholder="Choose a strong password"
                                    value={form.password}
                                    onChange={onChange}
                                    autoComplete="new-password"
                                />
                            </div>

                            <button className="btn btnPrimary" disabled={loading} type="submit">
                                {loading ? "Creating..." : "Create"}
                            </button>
                        </form>

                        {ok && <div className="alert alertSuccess" style={{ marginTop: 12 }}>{ok}</div>}
                        {err && <div className="alert alertError" style={{ marginTop: 12 }}>{err}</div>}

                        <div style={{ marginTop: 14, fontSize: 14, color: "var(--muted)" }}>
                            Already have an account?{" "}
                            <Link to="/login" style={{ fontWeight: 800, textDecoration: "underline" }}>
                                Go to login
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
