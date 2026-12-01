import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Dices, Users, MessageSquare, Inbox } from "lucide-react";
import AdminLayout from "./AdminLayout.jsx";
import { adminAPI } from "../../api/api";

export default function AdminDashboardPage() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const response = await adminAPI.getStats();
            setStats(response.data);
        } catch (error) {
            console.error("Failed to load stats:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <p className="text-sm text-muted">Ładowanie statystyk...</p>
            </AdminLayout>
        );
    }

    const cards = stats
        ? [
              { label: "Liczba gier", value: stats.games_count, icon: Dices },
              { label: "Liczba użytkowników", value: stats.users_count, icon: Users },
              { label: "Liczba komentarzy", value: stats.comments_count, icon: MessageSquare },
              {
                  label: "Oczekujące propozycje",
                  value: stats.pending_proposals_count,
                  icon: Inbox,
                  to: "/admin/propozycje",
                  highlight: stats.pending_proposals_count > 0,
              },
          ]
        : [];

    return (
        <AdminLayout>
            <h1 className="font-display text-2xl md:text-3xl font-bold mb-6">
                Statystyki serwisu
            </h1>

            {!stats && (
                <p className="text-sm text-muted">Nie udało się wczytać statystyk.</p>
            )}

            {stats && (
                <div className="grid sm:grid-cols-2 gap-4">
                    {cards.map(({ label, value, icon: Icon, to, highlight }) => {
                        const content = (
                            <div
                                className={`h-full rounded-xl border p-5 transition-colors ${
                                    highlight
                                        ? "border-gold/50 bg-gold/10"
                                        : "border-line bg-surface2/50"
                                } ${to ? "hover:border-gold/60" : ""}`}
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-sm text-muted">{label}</p>
                                    <Icon className="w-5 h-5 text-gold" />
                                </div>
                                <p className="font-display text-4xl font-bold text-gold">
                                    {value ?? 0}
                                </p>
                            </div>
                        );
                        return to ? (
                            <Link key={label} to={to}>
                                {content}
                            </Link>
                        ) : (
                            <div key={label}>{content}</div>
                        );
                    })}
                </div>
            )}
        </AdminLayout>
    );
}