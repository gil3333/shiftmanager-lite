import { useEffect, useState } from "react";
import { getBusinesses } from "../api/authApi";
import { useAuth } from "../auth/useAuth";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
    const { login, user } = useAuth();
    const nav = useNavigate();

    const [businesses, setBusinesses] = useState([]);
    const [businessId, setBusinessId] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const b = await getBusinesses();
                setBusinesses(b || []);
                if (b?.[0]?._id) setBusinessId(b[0]._id);
            } catch {
                setBusinesses([]);
            }
        })();
    }, []);

    useEffect(() => {
        if (user) nav("/dashboard");
    }, [user, nav]);

    async function onSubmit(e) {
        e.preventDefault();
        setErr("");
        setLoading(true);
        try {
            await login({ businessId, email, password });
            nav("/dashboard", { replace: true }); // ניווט קשיח
        } catch (e2) {
            setErr(e2?.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ minHeight: "60vh", display: "grid", placeItems: "center" }}>
            <div style={{ width: "100%", maxWidth: 420 }}>
                <div className="card">
                    <div className="cardHeader">
                        <h2 className="cardTitle">Login</h2>
                        <p className="cardSub">Choose business and sign in</p>
                    </div>

                    <div className="cardBody">
                        <form onSubmit={onSubmit} className="row">
                            <div className="field">
                                <div className="label">Business</div>
                                <select
                                    className="select"
                                    value={businessId}
                                    onChange={(e) => setBusinessId(e.target.value)}
                                >
                                    {businesses.map((b) => (
                                        <option key={b._id} value={b._id}>
                                            {b.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="field">
                                <div className="label">Email</div>
                                <input
                                    className="input"
                                    placeholder="you@mail.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                />
                            </div>

                            <div className="field">
                                <div className="label">Password</div>
                                <input
                                    className="input"
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                />
                            </div>

                            <button className="btn btnPrimary" disabled={loading} type="submit">
                                {loading ? "Logging in..." : "Login"}
                            </button>
                        </form>

                        {err && <div className="alert alertError" style={{ marginTop: 12 }}>{err}</div>}

                        <div style={{ marginTop: 14, fontSize: 14, color: "var(--muted)" }}>
                            No business yet?{" "}
                            <Link to="/register-admin" style={{ fontWeight: 800, textDecoration: "underline" }}>
                                Create a new business/admin
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
