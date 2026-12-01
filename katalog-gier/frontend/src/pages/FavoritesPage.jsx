import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function FavoritesPage() {
    const { activity } = useAuth();
    const { favorites } = activity;

    return (
        <div className="card p-6 md:p-8 max-w-3xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
                <span className="w-10 h-10 rounded-full bg-gold/15 text-gold flex items-center justify-center">
                    <Heart className="w-5 h-5" />
                </span>
                <h1 className="font-display text-2xl md:text-3xl font-bold">Ulubione gry</h1>
            </div>

            {favorites.length === 0 ? (
                <div className="text-center py-10">
                    <p className="text-muted mb-4">
                        Nie dodałeś jeszcze żadnych gier do ulubionych.
                    </p>
                    <Link to="/gry" className="btn-primary">
                        Przeglądaj gry
                    </Link>
                </div>
            ) : (
                <ul className="space-y-2 text-sm">
                    {favorites.map((f) => (
                        <li
                            key={f.game_id}
                            className="flex justify-between items-center gap-3 border border-line rounded-xl px-4 py-3 bg-surface2/50 hover:border-gold/50 transition-colors"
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
        </div>
    );
}