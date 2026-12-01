import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Dices, Menu, X, Heart, Plus, ShieldCheck, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

const navClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
        isActive
            ? "text-gold bg-gold/10"
            : "text-muted hover:text-fg hover:bg-surface2"
    }`;

export default function Header() {
    const { user, logout, loading } = useAuth();
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);

    const isGuest = !user || user.role === "guest";
    const isAdmin = user?.role === "admin";
    const isUser = user?.role === "user";

    const links = [
        { to: "/", label: "Strona główna", end: true },
        { to: "/gry", label: "Gry" },
        { to: "/kontakt", label: "Kontakt" },
    ];
    if (!loading && isUser) {
        links.push(
            { to: "/gry/nowa", label: "Dodaj grę", icon: Plus },
            { to: "/ulubione", label: "Ulubione", icon: Heart }
        );
    }
    if (!loading && isAdmin) {
        links.push({ to: "/admin", label: "Panel admina", icon: ShieldCheck });
    }

    const initial = user?.name?.[0]?.toUpperCase() ?? "?";

    const authDesktop = loading ? null : isGuest ? (
        <>
            <Link
                to="/logowanie"
                className="px-3 py-2 text-sm font-medium text-muted hover:text-fg transition-colors"
            >
                Logowanie
            </Link>
            <Link
                to="/rejestracja"
                className="px-4 py-2 rounded-lg bg-gold text-canvas text-sm font-semibold hover:brightness-110 transition"
            >
                Rejestracja
            </Link>
        </>
    ) : (
        <>
            <Link
                to="/profil"
                className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full border border-line hover:border-gold/60 transition-colors"
            >
                <span className="w-7 h-7 rounded-full bg-gold text-canvas text-sm font-bold flex items-center justify-center">
                    {initial}
                </span>
                <span className="text-sm font-medium">{user.name}</span>
            </Link>
            <button
                onClick={logout}
                title="Wyloguj"
                className="p-2 rounded-lg text-muted hover:text-fg hover:bg-surface2 transition-colors"
            >
                <LogOut className="w-5 h-5" />
            </button>
        </>
    );

    return (
        <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
                <Link to="/" className="flex items-center gap-2" onClick={close}>
                    <Dices className="w-7 h-7 text-gold" />
                    <span className="font-display text-xl font-bold tracking-wide">
                        GryPlanszowe
                    </span>
                </Link>

                <nav className="hidden md:flex items-center gap-1">
                    {links.map(({ to, label, end, icon: Icon }) => (
                        <NavLink key={to} to={to} end={end} className={navClass}>
                            {Icon && <Icon className="w-4 h-4" />}
                            {label}
                        </NavLink>
                    ))}
                </nav>

                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <div className="hidden md:flex items-center gap-2">{authDesktop}</div>
                    <button
                        className="md:hidden p-2 rounded-lg text-muted hover:text-fg hover:bg-surface2"
                        onClick={() => setOpen((o) => !o)}
                        aria-label="Menu"
                    >
                        {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {open && (
                <div className="md:hidden border-t border-line bg-canvas">
                    <nav className="container mx-auto px-4 py-3 flex flex-col gap-1">
                        {links.map(({ to, label, end, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={end}
                                className={navClass}
                                onClick={close}
                            >
                                {Icon && <Icon className="w-4 h-4" />}
                                {label}
                            </NavLink>
                        ))}

                        {!loading && isGuest && (
                            <>
                                <NavLink to="/logowanie" className={navClass} onClick={close}>
                                    Logowanie
                                </NavLink>
                                <Link
                                    to="/rejestracja"
                                    onClick={close}
                                    className="mt-2 px-4 py-2 rounded-lg bg-gold text-canvas text-sm font-semibold text-center"
                                >
                                    Rejestracja
                                </Link>
                            </>
                        )}

                        {!loading && !isGuest && (
                            <>
                                <NavLink to="/profil" className={navClass} onClick={close}>
                                    Profil ({user.name})
                                </NavLink>
                                <button
                                    onClick={() => {
                                        close();
                                        logout();
                                    }}
                                    className="mt-2 px-4 py-2 rounded-lg border border-line text-sm text-left hover:bg-surface2"
                                >
                                    Wyloguj
                                </button>
                            </>
                        )}
                    </nav>
                </div>
            )}
        </header>
    );
}