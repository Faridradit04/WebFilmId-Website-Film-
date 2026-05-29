import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../service/authService";

const readUser = () => {
    try {
        return JSON.parse(localStorage.getItem("user"));
    } catch {
        return null;
    }
};

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(readUser);
    const [token, setToken] = useState(() => localStorage.getItem("accessToken"));
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        const syncAuth = () => {
            setUser(readUser());
            setToken(localStorage.getItem("accessToken"));
        };

        syncAuth();
        window.addEventListener("storage", syncAuth);
        window.addEventListener("wfilmid-auth-changed", syncAuth);

        return () => {
            window.removeEventListener("storage", syncAuth);
            window.removeEventListener("wfilmid-auth-changed", syncAuth);
        };
    }, [location.pathname]);

    useEffect(() => {
        setIsMenuOpen(false);
    }, [location.pathname]);

    const isLoggedIn = Boolean(token);
    const isAdmin = user?.role === "admin";

    const handleLogout = async () => {
        try {
            await logout();
        } catch {
            // Local logout should still work if the API is unavailable.
        } finally {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.dispatchEvent(new Event("wfilmid-auth-changed"));
            navigate("/");
        }
    };

    const linkClass = ({ isActive }) =>
        [
            "rounded-lg px-3 py-2 text-sm font-bold transition",
            isActive
                ? "bg-[#b9f593] text-[#111111]"
                : "text-neutral-300 hover:bg-[#252525] hover:text-white",
        ].join(" ");

    const mobileLinkClass = ({ isActive }) =>
        [
            "block rounded-lg px-4 py-3 text-sm font-bold transition",
            isActive
                ? "bg-[#b9f593] text-[#111111]"
                : "text-neutral-300 hover:bg-[#252525] hover:text-white",
        ].join(" ");

    const NavigationLinks = ({ mobile = false }) => {
        const className = mobile ? mobileLinkClass : linkClass;

        return (
            <>
                <NavLink to="/" className={className} end>
                    Home
                </NavLink>
                <NavLink to="/anime" className={className}>
                    Anime
                </NavLink>
                <NavLink to="/movies" className={className}>
                    Movies
                </NavLink>
                <NavLink to="/genres" className={className}>
                    Genres
                </NavLink>
                {isAdmin ? (
                    <NavLink to="/manage/films" className={className}>
                        Manage
                    </NavLink>
                ) : null}
            </>
        );
    };

    const mobileActionClass =
        "block w-full rounded-lg px-4 py-3 text-left text-sm font-bold text-neutral-300 transition hover:bg-[#252525] hover:text-white";

    const AuthActions = ({ mobile = false }) => (
        <div className={mobile ? "grid gap-2 border-t border-white/10 pt-3" : "flex items-center gap-2"}>
            {isLoggedIn ? (
                <>
                    <span className={`${mobile ? "block" : "hidden sm:inline"} max-w-[220px] truncate text-sm font-semibold text-neutral-300`}>
                        {user?.name || "Account"}
                    </span>
                    <button onClick={handleLogout} className={mobile ? mobileActionClass : "btn-muted"}>
                        Logout
                    </button>
                </>
            ) : (
                <>
                    <Link to="/login" className={mobile ? mobileActionClass : "btn-muted"}>
                        Login
                    </Link>
                    <Link to="/register" className={mobile ? mobileActionClass : "btn-primary"}>
                        Register
                    </Link>
                </>
            )}
        </div>
    );

    return (
        <header className="sticky top-0 z-50 border-b border-white/10 bg-[#141414]/90 backdrop-blur-xl">
            <nav className="container-pad flex min-h-[72px] items-center justify-between gap-4 py-3">
                <Link to="/" className="flex items-center gap-3 no-underline">
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#b9f593] text-lg font-black text-[#111111]">
                        W
                    </span>
                    <div>
                        <p className="m-0 text-xl font-black tracking-wide text-white">WFilmID</p>
                        <p className="m-0 text-xs font-semibold text-neutral-500">Film and anime library</p>
                    </div>
                </Link>

                <div className="hidden items-center gap-1 md:flex">
                    <NavigationLinks />
                </div>

                <div className="hidden items-center gap-2 md:flex">
                    <AuthActions />
                </div>

                <button
                    type="button"
                    className="inline-grid h-11 w-11 place-items-center rounded-lg border border-white/10 bg-[#202020] text-white transition hover:border-[#b9f593]/60 hover:text-[#b9f593] md:hidden"
                    aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={isMenuOpen}
                    onClick={() => setIsMenuOpen((open) => !open)}
                >
                    <span className="relative h-4 w-5">
                        <span className={`absolute left-0 h-0.5 w-5 rounded bg-current transition ${isMenuOpen ? "top-2 rotate-45" : "top-0"}`} />
                        <span className={`absolute left-0 top-2 h-0.5 w-5 rounded bg-current transition ${isMenuOpen ? "opacity-0" : "opacity-100"}`} />
                        <span className={`absolute left-0 h-0.5 w-5 rounded bg-current transition ${isMenuOpen ? "top-2 -rotate-45" : "top-4"}`} />
                    </span>
                </button>
            </nav>

            {isMenuOpen ? (
                <div className="border-t border-white/10 bg-[#141414]/95 shadow-2xl shadow-black/30 backdrop-blur-xl md:hidden">
                    <div className="container-pad grid gap-2 py-3">
                        <NavigationLinks mobile />
                        <AuthActions mobile />
                    </div>
                </div>
            ) : null}
        </header>
    );
};

export default Navbar;
