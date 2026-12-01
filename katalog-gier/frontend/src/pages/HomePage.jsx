import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Dices, Star } from "lucide-react";
import { gamesAPI } from "../api/api";
import { useAuth } from "../context/AuthContext";
import GameCard from "../components/GameCard";

function getHero(user) {
    if (user.role === "admin") {
        return {
            eyebrow: "Panel administratora",
            title: `Witaj, ${user.name}`,
            text: "Masz pełną kontrolę nad serwisem. Zarządzaj grami, użytkownikami i komentarzami oraz zatwierdzaj propozycje od społeczności.",
            actions: [
                { to: "/admin", label: "Panel administratora", primary: true },
                { to: "/admin/propozycje", label: "Propozycje gier" },
                { to: "/gry", label: "Przeglądaj gry" },
            ],
        };
    }
    if (user.role === "user") {
        return {
            eyebrow: "Miło Cię widzieć",
            title: `Witaj ponownie, ${user.name}`,
            text: "Przeglądaj katalog, oceniaj gry, buduj kolekcję ulubionych i dziel się własnymi propozycjami z całą społecznością.",
            actions: [
                { to: "/gry", label: "Przeglądaj gry", primary: true },
                { to: "/gry/nowa", label: "Zaproponuj grę" },
                { to: "/ulubione", label: "Moje ulubione" },
            ],
        };
    }
    return {
        eyebrow: "Katalog gier planszowych",
        title: "Odkryj swoją następną ulubioną grę",
        text: "Przeglądaj katalog, czytaj opinie i poznawaj nowe tytuły. Po założeniu konta możesz je oceniać, komentować i dodawać własne propozycje.",
        actions: [
            { to: "/gry", label: "Przeglądaj gry", primary: true },
            { to: "/rejestracja", label: "Utwórz darmowe konto" },
        ],
    };
}

function HomePage() {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const response = await gamesAPI.getAll();
                const data = response.data.results || response.data;
                const list = Array.isArray(data) ? data : [];
                if (!cancelled) setGames(list.slice(0, 6));
            } catch (error) {
                console.error("Failed to load games:", error);
                if (!cancelled) setGames([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const hero = getHero(user);
    const featured =
        [...games]
            .filter((g) => g.image_url)
            .sort((a, b) => Number(b.rating) - Number(a.rating))[0] || games[0];

    return (
        <div className="space-y-12">
            {/* HERO */}
            <section className="relative overflow-hidden rounded-3xl border border-line bg-surface">
                <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
                <div className="relative grid md:grid-cols-[1.2fr,1fr] gap-8 p-6 md:p-10 items-center">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-3">
                            {hero.eyebrow}
                        </p>
                        <h1 className="font-display text-3xl md:text-5xl font-bold leading-tight mb-4">
                            {hero.title}
                        </h1>
                        <p className="text-muted max-w-xl mb-6">{hero.text}</p>
                        <div className="flex flex-wrap gap-3">
                            {hero.actions.map((a) => (
                                <Link
                                    key={a.to}
                                    to={a.to}
                                    className={a.primary ? "btn-primary" : "btn-ghost"}
                                >
                                    {a.label}
                                    {a.primary && <ArrowRight className="w-4 h-4" />}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <div className="aspect-[4/3] rounded-2xl bg-surface2 animate-pulse" />
                    ) : featured ? (
                        <Link
                            to={`/gry/${featured.id}`}
                            className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-line hover:shadow-glow hover:border-gold/50 transition"
                        >
                            {featured.image_url ? (
                                <img
                                    src={featured.image_url}
                                    alt={featured.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            ) : (
                                <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-surface2 to-line">
                                    <Dices className="w-20 h-20 text-gold/60" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                            <div className="absolute bottom-0 p-5 text-white">
                                <p className="text-[11px] uppercase tracking-widest text-amber-300 mb-1">
                                    Gra w centrum uwagi
                                </p>
                                <h3 className="font-display text-xl font-semibold">
                                    {featured.title}
                                </h3>
                                {Number(featured.rating) > 0 && (
                                    <span className="mt-1 inline-flex items-center gap-1 text-sm text-amber-300">
                                        <Star className="w-4 h-4 fill-current" />
                                        {Number(featured.rating).toFixed(1)} / 5
                                    </span>
                                )}
                            </div>
                        </Link>
                    ) : (
                        <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-surface2 to-line flex items-center justify-center">
                            <Dices className="w-20 h-20 text-gold/60" />
                        </div>
                    )}
                </div>
            </section>

            {/* LISTA GIER */}
            <section>
                <div className="flex items-end justify-between mb-6">
                    <h2 className="font-display text-2xl md:text-3xl font-semibold">
                        Przykładowe gry
                    </h2>
                    <Link
                        to="/gry"
                        className="flex items-center gap-1 text-sm text-gold hover:brightness-125"
                    >
                        Zobacz wszystkie <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                {loading ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[0, 1, 2].map((i) => (
                            <div
                                key={i}
                                className="aspect-[4/5] rounded-2xl bg-surface2 animate-pulse"
                            />
                        ))}
                    </div>
                ) : games.length === 0 ? (
                    <p className="text-muted">
                        Brak gier w bazie danych.
                        <Link to="/gry/nowa" className="text-gold ml-1">
                            Dodaj pierwszą grę!
                        </Link>
                    </p>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {games.map((game) => (
                            <GameCard key={game.id} game={game} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default HomePage;