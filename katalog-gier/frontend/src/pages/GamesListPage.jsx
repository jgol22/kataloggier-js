import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { gamesAPI } from "../api/api";
import GameCard from "../components/GameCard";

function GamesListPage() {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [players, setPlayers] = useState("");

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                setLoading(true);
                const params = {};
                if (search) params.search = search;
                if (category) params.category = category;
                if (players) params.players = players;

                const response = await gamesAPI.getAll(params);
                const data = response.data.results || response.data;
                if (!cancelled) setGames(Array.isArray(data) ? data : []);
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
    }, [search, category, players]);

    return (
        <div className="space-y-8">
            <header>
                <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Katalog gier</h1>
                <p className="text-muted max-w-2xl">
                    Przeglądaj gry i wejdź w szczegóły, żeby przeczytać opinie, ocenić tytuł
                    albo dołączyć do dyskusji.
                </p>
            </header>

            <section className="card p-4">
                <div className="flex flex-wrap gap-3">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                        <input
                            type="text"
                            placeholder="Szukaj po nazwie..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="input pl-9"
                        />
                    </div>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="input !w-auto"
                    >
                        <option value="">Kategoria (wszystkie)</option>
                        <option value="Strategiczna">Strategiczna</option>
                        <option value="Imprezowa">Imprezowa</option>
                        <option value="Rodzinna">Rodzinna</option>
                        <option value="Ekonomiczna">Ekonomiczna</option>
                        <option value="Karciana">Karciana</option>
                        <option value="Kooperacyjna">Kooperacyjna</option>
                    </select>
                    <select
                        value={players}
                        onChange={(e) => setPlayers(e.target.value)}
                        className="input !w-auto"
                    >
                        <option value="">Liczba graczy (dowolna)</option>
                        <option value="2">2</option>
                        <option value="3-4">3-4</option>
                        <option value="5">5+</option>
                    </select>
                </div>
            </section>

            {loading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="aspect-[4/5] rounded-2xl bg-surface2 animate-pulse" />
                    ))}
                </div>
            ) : games.length === 0 ? (
                <p className="text-muted">Brak gier spełniających podane kryteria.</p>
            ) : (
                <>
                    <p className="text-sm text-muted">Znaleziono gier: {games.length}</p>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {games.map((game) => (
                            <GameCard key={game.id} game={game} />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

export default GamesListPage;