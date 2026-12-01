import { Link, NavLink } from "react-router-dom";
import {
    BarChart3,
    Inbox,
    Dices,
    MessageSquare,
    Users,
    Mail,
    ArrowLeft,
} from "lucide-react";

const items = [
    { to: "/admin", label: "Statystyki", icon: BarChart3, end: true },
    { to: "/admin/propozycje", label: "Propozycje gier", icon: Inbox },
    { to: "/admin/gry", label: "Gry", icon: Dices },
    { to: "/admin/komentarze", label: "Komentarze", icon: MessageSquare },
    { to: "/admin/uzytkownicy", label: "Użytkownicy", icon: Users },
    { to: "/admin/wiadomosci", label: "Wiadomości kontaktowe", icon: Mail },
];

const linkClass = ({ isActive }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
        isActive ? "bg-gold/10 text-gold" : "text-muted hover:text-fg hover:bg-surface2"
    }`;

export default function AdminLayout({ children }) {
    return (
        <div className="grid md:grid-cols-[240px,1fr] gap-6 items-start">
            <aside className="card p-4 md:sticky md:top-24">
                <h2 className="font-display text-lg font-semibold mb-3 px-1">
                    Panel administratora
                </h2>
                <nav className="flex md:flex-col gap-1 overflow-x-auto pb-1 md:pb-0">
                    {items.map(({ to, label, icon: Icon, end }) => (
                        <NavLink key={to} to={to} end={end} className={linkClass}>
                            <Icon className="w-4 h-4" />
                            {label}
                        </NavLink>
                    ))}
                </nav>
                <Link
                    to="/"
                    className="mt-4 inline-flex items-center gap-1.5 px-1 text-xs text-muted hover:text-gold transition-colors"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    powrót do strony głównej
                </Link>
            </aside>

            <section className="card p-6 min-w-0">{children}</section>
        </div>
    );
}