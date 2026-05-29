import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login } from "../service/authService";

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const update = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setError("");
        try {
            const response = await login(form);
            localStorage.setItem("accessToken", response.data.accessToken);
            localStorage.setItem("user", JSON.stringify(response.data.user));
            window.dispatchEvent(new Event("wfilmid-auth-changed"));
            navigate(location.state?.from || (response.data.user?.role === "admin" ? "/manage/films" : "/"));
        } catch (err) {
            setError(err.response?.data?.message || "Login failed. Check your email and password.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="container-pad grid min-h-[calc(100vh-72px)] place-items-center py-12">
            <form onSubmit={handleSubmit} className="glass-panel w-full max-w-md rounded-lg p-6 md:p-8">
                <h1 className="text-3xl font-black text-white">Login</h1>
                <p className="mt-2 text-sm leading-6 text-neutral-400">Access the WFilmID management tools.</p>
                {error ? <p className="mt-5 rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-sm font-semibold text-red-200">{error}</p> : null}
                <div className="mt-6 space-y-4">
                    <label className="block text-sm font-bold text-neutral-300">
                        Email
                        <input className="field mt-2" name="email" type="email" value={form.email} onChange={update} required />
                    </label>
                    <label className="block text-sm font-bold text-neutral-300">
                        Password
                        <input className="field mt-2" name="password" type="password" value={form.password} onChange={update} required />
                    </label>
                </div>
                <button className="btn-primary mt-6 w-full" disabled={submitting}>
                    {submitting ? "Signing in..." : "Login"}
                </button>
                <p className="mt-5 text-center text-sm text-neutral-400">
                    New here? <Link className="font-bold text-[#b9f593]" to="/register">Register</Link>
                </p>
            </form>
        </main>
    );
};

export default Login;
