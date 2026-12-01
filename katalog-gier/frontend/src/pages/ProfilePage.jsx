import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const ROLE_LABELS = { admin: "Administrator", user: "Użytkownik" };

export default function ProfilePage() {
    const { user, activity } = useAuth();
    const { comments, favorites } = activity;

    // Unikalne gry, które user ocenił/skomentował
    const ratedGamesMap = new Map();
    comments.forEach((c) => {
        if (!ratedGamesMap.has(c.game)) {
            ratedGamesMap.set(c.game, {
                gameId: c.game,
                gameTitle: c.game_title,
                rating: c.rating,
            });
        }
    });
    const ratedGames = Array.from(ratedGamesMap.values());

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <section className="card p-6 md:p-8 flex flex-wrap items-center gap-5">
                <span className="w-16 h-16 rounded-full bg-gold text-canvas text-2xl font-bold flex items-center justify-center">
                    {user.name?.[0]?.toUpperCase() ?? "?"}
                </span>
                <div>
                    <h1 className="font-display text-2xl md:text-3xl font-bold">{user.name}</h1>
                    <p className="text-sm text-muted">{user.email || "Nie podano adresu e-mail"}</p>
                    <span className="inline-block mt-2 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-gold/40 bg-gold/10 text-gold">
                        {ROLE_LABELS[user.role] || user.role}
                    </span>
                </div>
            </section>

            <section className="card p-6">
                <h2 className="font-display text-xl font-semibold mb-4">
                    Gry, które oceniłeś / skomentowałeś
                </h2>

                {ratedGames.length === 0 ? (
                    <p className="text-sm text-muted">
                        Jeszcze nie dodałeś żadnych komentarzy ani ocen.
                    </p>
                ) : (
                    <ul className="space-y-2 text-sm">
                        {ratedGames.map((item) => (
                            <li
                                key={item.gameId}
                                className="flex justify-between items-center gap-3 border border-line rounded-xl px-4 py-3 bg-surface2/50"
                            >
                                <div>
                                    <div className="font-semibold">{item.gameTitle}</div>
                                    <div className="flex items-center gap-1 text-xs text-amber-400 mt-0.5">
                                        <Star className="w-3.5 h-3.5 fill-current" />
                                        Oceniono: {item.rating} / 5
                                    </div>
                                </div>
                                <Link
                                    to={`/gry/${item.gameId}`}
                                    className="text-gold text-xs hover:brightness-125 whitespace-nowrap"
                                >
                                    Szczegóły gry
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section className="card p-6">
                <h2 className="font-display text-xl font-semibold mb-4">Twoje komentarze</h2>

                {comments.length === 0 ? (
                    <p className="text-sm text-muted">Jeszcze nie napisałeś żadnego komentarza.</p>
                ) : (
                    <div className="space-y-3 text-sm">
                        {comments.map((c) => (
                            <div
                                key={c.id}
                                className="border border-line rounded-xl px-4 py-3 bg-surface2/50"
                            >
                                <div className="flex justify-between gap-3">
                                    <span className="font-semibold">{c.game_title}</span>
                                    <span className="text-xs text-muted">
                                        {new Date(c.created_at).toLocaleDateString("pl-PL")}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1 text-xs text-amber-400 my-1">
                                    <Star className="w-3.5 h-3.5 fill-current" />
                                    {c.rating} / 5
                                </div>
                                <p className="text-fg/90 whitespace-pre-line">{c.text}</p>
                                <Link
                                    to={`/gry/${c.game}`}
                                    className="text-xs text-gold hover:brightness-125 mt-2 inline-block"
                                >
                                    Zobacz grę →
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="card p-6">
                <h2 className="font-display text-xl font-semibold mb-4">Ulubione gry</h2>
                {favorites.length === 0 ? (
                    <p className="text-sm text-muted">Nie masz jeszcze żadnych ulubionych gier.</p>
                ) : (
                    <ul className="space-y-2 text-sm">
                        {favorites.map((f) => (
                            <li
                                key={f.id}
                                className="flex justify-between items-center gap-3 border border-line rounded-xl px-4 py-3 bg-surface2/50"
                            >
                                <span className="font-medium">{f.game_title}</span>
                                <Link
                                    to={`/gry/${f.game_id}`}
                                    className="text-gold text-xs hover:brightness-125 whitespace-nowrap"
                                >
                                    Zobacz grę
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}