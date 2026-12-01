import { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout.jsx";
import { gamesAPI } from "../../api/api";

const labelClass = "block text-xs font-medium text-muted mb-1.5";
const fileClass =
    "input file:mr-3 file:rounded-md file:border-0 file:bg-gold file:px-3 file:py-1 file:text-sm file:font-semibold file:text-canvas file:cursor-pointer";

export default function AdminGamesPage() {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingGame, setEditingGame] = useState(null);
    const [imageFile, setImageFile] = useState(null);

    const [search, setSearch] = useState("");
    const [ordering, setOrdering] = useState("-created_at");

    useEffect(() => {
        loadGames();
    }, [search, ordering]);

    const loadGames = async () => {
        try {
            const params = {};
            if (search) params.search = search;
            if (ordering) params.ordering = ordering;

            const response = await gamesAPI.getAll(params);
            const gamesData = response.data.results || response.data;
            setGames(Array.isArray(gamesData) ? gamesData : []);
        } catch (error) {
            console.error("Failed to load games:", error);
            setGames([]);
        } finally {
            setLoading(false);
        }
    };

    const deleteGame = async (id) => {
        if (!window.confirm("Na pewno chcesz usunąć tę grę?")) return;

        try {
            await gamesAPI.delete(id);
            setGames((prev) => prev.filter((g) => g.id !== id));
            if (editingGame && editingGame.id === id) {
                setEditingGame(null);
            }
        } catch (error) {
            console.error("Failed to delete game:", error);
            alert("Nie udało się usunąć gry");
        }
    };

    const startEdit = (game) => {
        setEditingGame({ ...game });
        setImageFile(null);
    };

    const handleEditChange = (field, value) => {
        setEditingGame((prev) => ({ ...prev, [field]: value }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
        }
    };

    const saveEdit = async (e) => {
        e.preventDefault();

        try {
            const updateData = {
                title: editingGame.title,
                category: editingGame.category,
                players: editingGame.players,
                play_time: editingGame.play_time,
                short_description: editingGame.short_description,
                description: editingGame.description,
            };

            if (imageFile) {
                updateData.image = imageFile;
            }

            await gamesAPI.update(editingGame.id, updateData);

            await loadGames();
            setEditingGame(null);
            setImageFile(null);
        } catch (error) {
            console.error("Failed to update game:", error);
            alert("Nie udało się zaktualizować gry");
        }
    };

    const cancelEdit = () => {
        setEditingGame(null);
        setImageFile(null);
    };

    if (loading) {
        return (
            <AdminLayout>
                <p className="text-sm text-muted">Ładowanie...</p>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <h1 className="font-display text-2xl md:text-3xl font-bold mb-6">
                Zarządzanie grami
            </h1>

            <div className="mb-5 flex gap-3 flex-wrap">
                <input
                    type="text"
                    placeholder="Szukaj po nazwie..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="input flex-1 min-w-[200px]"
                />
                <select
                    value={ordering}
                    onChange={(e) => setOrdering(e.target.value)}
                    className="input !w-auto"
                >
                    <option value="-created_at">Najnowsze</option>
                    <option value="created_at">Najstarsze</option>
                    <option value="title">Nazwa A-Z</option>
                    <option value="-title">Nazwa Z-A</option>
                </select>
            </div>

            <div className="overflow-x-auto rounded-xl border border-line mb-6">
                <table className="w-full text-sm">
                    <thead className="bg-surface2 text-muted text-xs uppercase tracking-wide">
                        <tr>
                            <th className="px-3 py-2.5 text-left font-medium">ID</th>
                            <th className="px-3 py-2.5 text-left font-medium">Tytuł</th>
                            <th className="px-3 py-2.5 text-left font-medium">Autor</th>
                            <th className="px-3 py-2.5 text-left font-medium">Kategoria</th>
                            <th className="px-3 py-2.5 text-left font-medium">Ocena</th>
                            <th className="px-3 py-2.5 text-left font-medium">Data</th>
                            <th className="px-3 py-2.5 text-center font-medium">Akcje</th>
                        </tr>
                    </thead>
                    <tbody>
                        {games.map((g) => (
                            <tr
                                key={g.id}
                                className="border-t border-line hover:bg-surface2/40 transition-colors"
                            >
                                <td className="px-3 py-2.5 text-muted">{g.id}</td>
                                <td className="px-3 py-2.5 font-medium">{g.title}</td>
                                <td className="px-3 py-2.5">{g.author}</td>
                                <td className="px-3 py-2.5">{g.category}</td>
                                <td className="px-3 py-2.5 text-amber-400">★ {g.rating}</td>
                                <td className="px-3 py-2.5 text-muted">
                                    {new Date(g.created_at).toLocaleDateString("pl-PL")}
                                </td>
                                <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                    <button
                                        onClick={() => startEdit(g)}
                                        className="text-xs border px-2.5 py-1 rounded-md text-gold border-gold/50 hover:bg-gold hover:text-canvas transition-colors mr-2"
                                    >
                                        Edytuj
                                    </button>
                                    <button
                                        onClick={() => deleteGame(g.id)}
                                        className="text-xs border px-2.5 py-1 rounded-md text-red-500 border-red-500/50 hover:bg-red-600 hover:text-white transition-colors"
                                    >
                                        Usuń
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {games.length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-3 py-6 text-center text-muted">
                                    {search
                                        ? "Brak gier spełniających kryteria wyszukiwania."
                                        : "Brak gier w systemie."}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {editingGame && (
                <form
                    onSubmit={saveEdit}
                    className="border border-line bg-surface2/40 rounded-xl p-5 max-w-xl space-y-4"
                >
                    <h2 className="font-display text-xl font-semibold">
                        Edytuj grę: {editingGame.title}
                    </h2>

                    <div>
                        <label className={labelClass}>Tytuł</label>
                        <input
                            className="input"
                            value={editingGame.title}
                            onChange={(e) => handleEditChange("title", e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Kategoria</label>
                        <select
                            className="input"
                            value={editingGame.category}
                            onChange={(e) => handleEditChange("category", e.target.value)}
                            required
                        >
                            <option value="Strategiczna">Strategiczna</option>
                            <option value="Imprezowa">Imprezowa</option>
                            <option value="Rodzinna">Rodzinna</option>
                            <option value="Ekonomiczna">Ekonomiczna</option>
                            <option value="Karciana">Karciana</option>
                            <option value="Kooperacyjna">Kooperacyjna</option>
                        </select>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>Liczba graczy</label>
                            <input
                                className="input"
                                value={editingGame.players}
                                onChange={(e) => handleEditChange("players", e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Czas rozgrywki</label>
                            <input
                                className="input"
                                value={editingGame.play_time}
                                onChange={(e) => handleEditChange("play_time", e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Krótki opis</label>
                        <textarea
                            className="input min-h-[5rem]"
                            value={editingGame.short_description}
                            onChange={(e) =>
                                handleEditChange("short_description", e.target.value)
                            }
                            required
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Pełny opis</label>
                        <textarea
                            className="input min-h-[8rem]"
                            value={editingGame.description}
                            onChange={(e) => handleEditChange("description", e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Zdjęcie gry</label>
                        {editingGame.image_url && (
                            <div className="mb-2">
                                <img
                                    src={editingGame.image_url}
                                    alt={editingGame.title}
                                    className="h-32 w-auto object-cover rounded-lg border border-line"
                                />
                                <p className="text-xs text-muted mt-1">Obecne zdjęcie</p>
                            </div>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className={fileClass}
                        />
                        <p className="text-xs text-muted mt-1.5">
                            {imageFile
                                ? `Wybrano: ${imageFile.name}`
                                : "Zostaw puste, aby zachować obecne zdjęcie"}
                        </p>
                    </div>

                    <div className="flex gap-2 pt-1">
                        <button type="submit" className="btn-primary">
                            Zapisz zmiany
                        </button>
                        <button type="button" onClick={cancelEdit} className="btn-ghost">
                            Anuluj
                        </button>
                    </div>
                </form>
            )}
        </AdminLayout>
    );
}