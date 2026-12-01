import { useState, useEffect } from "react";
import { Star } from "lucide-react";
import AdminLayout from "./AdminLayout.jsx";
import { commentsAPI } from "../../api/api";

export default function AdminCommentsPage() {
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);

    // Wyszukiwanie i sortowanie
    const [search, setSearch] = useState("");
    const [ordering, setOrdering] = useState("-created_at");

    useEffect(() => {
        loadComments();
    }, [search, ordering]);

    const loadComments = async () => {
        try {
            const params = {};
            if (search) params.search = search;
            if (ordering) params.ordering = ordering;

            const response = await commentsAPI.getAll(params);
            const commentsData = response.data.results || response.data;
            setComments(Array.isArray(commentsData) ? commentsData : []);
        } catch (error) {
            console.error("Failed to load comments:", error);
            setComments([]);
        } finally {
            setLoading(false);
        }
    };

    const deleteComment = async (id) => {
        if (!window.confirm("Na pewno chcesz usunąć ten komentarz?")) return;

        try {
            await commentsAPI.delete(id);
            setComments((prev) => prev.filter((c) => c.id !== id));
        } catch (error) {
            console.error("Failed to delete comment:", error);
            alert("Nie udało się usunąć komentarza");
        }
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
                Zarządzanie komentarzami
            </h1>

            <div className="mb-5 flex gap-3 flex-wrap">
                <input
                    type="text"
                    placeholder="Szukaj po autorze, grze lub treści..."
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
                    <option value="-rating">Najwyższa ocena</option>
                    <option value="rating">Najniższa ocena</option>
                </select>
            </div>

            {comments.length === 0 ? (
                <p className="text-sm text-muted">
                    {search
                        ? "Brak komentarzy spełniających kryteria wyszukiwania."
                        : "Brak komentarzy."}
                </p>
            ) : (
                <div className="space-y-3">
                    {comments.map((c) => (
                        <div
                            key={c.id}
                            className="border border-line rounded-xl p-4 bg-surface2/50"
                        >
                            <div className="flex justify-between gap-3">
                                <div>
                                    <p className="font-semibold">
                                        {c.author || c.author_username}
                                    </p>
                                    <p className="text-xs text-muted">
                                        Gra: {c.game_title} •{" "}
                                        {new Date(c.created_at).toLocaleDateString("pl-PL")}
                                    </p>
                                    <p className="flex items-center gap-1 text-xs text-amber-400 mt-1">
                                        <Star className="w-3.5 h-3.5 fill-current" />
                                        {c.rating} / 5
                                    </p>
                                </div>

                                <button
                                    onClick={() => deleteComment(c.id)}
                                    className="text-red-500 text-xs border border-red-500/50 px-2.5 py-1 rounded-md hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors h-fit whitespace-nowrap"
                                >
                                    Usuń komentarz
                                </button>
                            </div>

                            <p className="text-sm mt-3 text-fg/90 whitespace-pre-line">
                                {c.text}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}