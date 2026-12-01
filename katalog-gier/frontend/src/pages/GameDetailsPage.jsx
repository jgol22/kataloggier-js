import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { gamesAPI, commentsAPI, discussionsAPI, discussionRepliesAPI, adminAPI } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function GameDetailsPage() {
    const { id } = useParams();
    const { user, activity, toggleFavorite, refreshActivity } = useAuth();

    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);
    const [newText, setNewText] = useState("");
    const [newRating, setNewRating] = useState(5);
    const [submitting, setSubmitting] = useState(false);

    // Zakładki
    const [activeTab, setActiveTab] = useState('comments');

    // Dyskusje
    const [discussions, setDiscussions] = useState([]);
    const [showNewDiscussion, setShowNewDiscussion] = useState(false);
    const [newDiscussionTitle, setNewDiscussionTitle] = useState("");
    const [newDiscussionContent, setNewDiscussionContent] = useState("");
    const [selectedDiscussion, setSelectedDiscussion] = useState(null);
    const [replyContent, setReplyContent] = useState("");

    useEffect(() => {
        loadGame();
        loadDiscussions();
    }, [id]);

    const loadGame = async () => {
        try {
            setLoading(true);
            const response = await gamesAPI.getById(id);
            setGame(response.data);
        } catch (error) {
            console.error('Failed to load game:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadDiscussions = async () => {
        try {
            const response = await discussionsAPI.getAll(id);
            setDiscussions(response.data);
        } catch (error) {
            console.error('Failed to load discussions:', error);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newText.trim()) return;

        try {
            setSubmitting(true);
            await commentsAPI.create({
                game: parseInt(id),
                rating: Number(newRating),
                text: newText.trim(),
            });

            setNewText("");
            setNewRating(5);
            await loadGame();
            await refreshActivity();
        } catch (error) {
            console.error('Failed to add comment:', error);
            alert('Nie udało się dodać komentarza');
        } finally {
            setSubmitting(false);
        }
    };

    const handleToggleFavorite = async () => {
        try {
            await toggleFavorite(game);
            await refreshActivity();
        } catch (error) {
            console.error('Failed to toggle favorite:', error);
            alert('Nie udało się zmienić ulubionej');
        }
    };

    const handleLikeComment = async (commentId) => {
        try {
            const response = await commentsAPI.like(commentId);
            setGame(prevGame => ({
                ...prevGame,
                comments: prevGame.comments.map(comment =>
                    comment.id === commentId
                        ? {
                            ...comment,
                            likes_count: response.data.likes_count,
                            user_liked: response.data.status === 'liked'
                        }
                        : comment
                )
            }));
        } catch (error) {
            console.error('Failed to like comment:', error);
        }
    };

    const handleDeleteComment = async (commentId) => {
        if (!window.confirm("Na pewno chcesz usunąć ten komentarz?")) return;

        try {
            await commentsAPI.delete(commentId);
            await loadGame();
            alert('Komentarz został usunięty');
        } catch (error) {
            console.error('Failed to delete comment:', error);
            alert('Nie udało się usunąć komentarza');
        }
    };

    const handleBlockCommentAuthor = async (authorId, authorName) => {
        if (!window.confirm(`Na pewno chcesz zablokować użytkownika ${authorName}?`)) return;

        try {
            await adminAPI.blockUser(authorId);
            alert(`Użytkownik ${authorName} został zablokowany`);
        } catch (error) {
            console.error('Failed to block user:', error);
            alert(error.response?.data?.error || 'Nie udało się zablokować użytkownika');
        }
    };

    const handleCreateDiscussion = async (e) => {
        e.preventDefault();
        if (!newDiscussionTitle.trim() || !newDiscussionContent.trim()) return;

        try {
            await discussionsAPI.create({
                game: parseInt(id),
                title: newDiscussionTitle.trim(),
                content: newDiscussionContent.trim(),
            });

            setNewDiscussionTitle('');
            setNewDiscussionContent('');
            setShowNewDiscussion(false);
            await loadDiscussions();
        } catch (error) {
            console.error('Failed to create discussion:', error);
            alert('Nie udało się utworzyć dyskusji');
        }
    };

    const handleReply = async (discussionId) => {
        if (!replyContent.trim()) return;

        try {
            await discussionsAPI.reply(discussionId, {
                content: replyContent.trim()
            });

            setReplyContent('');
            await loadDiscussions();

            const response = await discussionsAPI.getById(discussionId);
            setSelectedDiscussion(response.data);
        } catch (error) {
            console.error('Failed to reply:', error);
            alert('Nie udało się dodać odpowiedzi');
        }
    };

    const handleDeleteDiscussion = async (discussionId) => {
        if (!window.confirm("Na pewno chcesz usunąć tę dyskusję?")) return;

        try {
            await discussionsAPI.delete(discussionId);
            if (selectedDiscussion && selectedDiscussion.id === discussionId) {
                setSelectedDiscussion(null);
            }
            await loadDiscussions();
            alert('Dyskusja została usunięta');
        } catch (error) {
            console.error('Failed to delete discussion:', error);
            alert('Nie udało się usunąć dyskusji');
        }
    };

    const handleDeleteReply = async (replyId, discussionId) => {
        if (!window.confirm("Na pewno chcesz usunąć tę odpowiedź?")) return;

        try {
            await discussionRepliesAPI.delete(replyId);
            const response = await discussionsAPI.getById(discussionId);
            setSelectedDiscussion(response.data);
            await loadDiscussions();
            alert('Odpowiedź została usunięta');
        } catch (error) {
            console.error('Failed to delete reply:', error);
            alert('Nie udało się usunąć odpowiedzi');
        }
    };

    const handleBlockDiscussionAuthor = async (authorId, authorName) => {
        if (!window.confirm(`Na pewno chcesz zablokować użytkownika ${authorName}?`)) return;

        try {
            await adminAPI.blockUser(authorId);
            alert(`Użytkownik ${authorName} został zablokowany`);
        } catch (error) {
            console.error('Failed to block user:', error);
            alert(error.response?.data?.error || 'Nie udało się zablokować użytkownika');
        }
    };

    if (loading) {
        return <p className="text-sm text-muted">Ładowanie...</p>;
    }

    if (!game) {
        return (
            <div>
                <p className="text-sm text-red-600 mb-2">
                    Nie znaleziono gry o podanym identyfikatorze.
                </p>
                <Link to="/gry" className="text-sm text-gold">
                    ← Wróć do listy gier
                </Link>
            </div>
        );
    }

    const isFavorite = user.role === "user" && activity.favorites.some((f) => f.game_id === game.id);
    const userComment = game.comments.find(c => c.author_id === user.id);
    const hasCommented = !!userComment;

    return (
        <div className="space-y-4">
            {/* Dane gry */}
            <section className="card p-5 md:p-6">
                <div className="grid gap-4 md:grid-cols-[280px,1fr]">
                    {game.image_url ? (
                        <img
                            src={game.image_url}
                            alt={game.title}
                            className="w-full h-72 object-cover rounded-xl border border-line"
                        />
                    ) : (
                        <div className="rounded-xl bg-surface2 h-64" />
                    )}
                    <div>
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h1 className="text-2xl font-bold mb-2">{game.title}</h1>
                                <p className="text-sm text-muted mb-1">
                                    Kategoria: <span className="font-medium">{game.category}</span>
                                </p>
                                <p className="text-sm text-muted mb-1">
                                    Liczba graczy: <span className="font-medium">{game.players}</span>
                                </p>
                                <p className="text-sm text-muted mb-2">
                                    Czas rozgrywki: <span className="font-medium">{game.play_time}</span>
                                </p>
                                <p className="text-sm text-amber-500 mb-3">
                                    Średnia ocena: ★ {game.rating} / 5
                                </p>
                            </div>

                            {user.role === "user" && (
                                <button
                                    onClick={handleToggleFavorite}
                                    className={`px-3 py-1 rounded text-sm border ${
                                        isFavorite
                                            ? "bg-gold/15 border-gold text-gold"
                                            : "bg-transparent border-line text-fg hover:border-gold/60"
                                    }`}
                                >
                                    {isFavorite ? "★ W ulubionych" : "☆ Dodaj do ulubionych"}
                                </button>
                            )}
                        </div>

                        <p className="text-sm text-fg/90 whitespace-pre-line">
                            {game.description}
                        </p>
                    </div>
                </div>
            </section>

            {/* Zakładki */}
            <section className="card p-5 md:p-6 space-y-4">
                <div className="flex gap-4 border-b border-line">
                    <button
                        onClick={() => setActiveTab('comments')}
                        className={`pb-2 px-1 text-sm font-medium border-b-2 transition-colors ${
                            activeTab === 'comments'
                                ? 'border-gold text-gold'
                                : 'border-transparent text-muted hover:text-fg'
                        }`}
                    >
                         Opinie ({game.comments.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('discussions')}
                        className={`pb-2 px-1 text-sm font-medium border-b-2 transition-colors ${
                            activeTab === 'discussions'
                                ? 'border-gold text-gold'
                                : 'border-transparent text-muted hover:text-fg'
                        }`}
                    >
                         Dyskusje ({discussions.length})
                    </button>
                </div>

                {/* KOMENTARZE */}
                {activeTab === 'comments' && (
                    <div className="space-y-4">
                        {user.role === "guest" && (
                            <p className="text-xs text-muted">
                                Aby dodać opinię,{" "}
                                <Link to="/rejestracja" className="text-gold">utwórz konto</Link>
                                {" "}lub{" "}
                                <Link to="/logowanie" className="text-gold">zaloguj się</Link>.
                            </p>
                        )}

                        {user.role !== "guest" && !hasCommented && (
                            <form onSubmit={handleAddComment} className="space-y-3 mb-4 border-b border-line pb-4">
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="text-sm text-fg/90">
                                        Dodajesz jako <span className="font-semibold">{user.name}</span>
                                    </span>
                                    <div className="flex items-center gap-1 text-sm">
                                        <label>Ocena:</label>
                                        <select
                                            value={newRating}
                                            onChange={(e) => setNewRating(e.target.value)}
                                            className="input !w-auto !py-1"
                                        >
                                            {[5, 4, 3, 2, 1].map((r) => (
                                                <option key={r} value={r}>{r} / 5</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <textarea
                                    value={newText}
                                    onChange={(e) => setNewText(e.target.value)}
                                    className="input min-h-[80px]"
                                    placeholder="Napisz, co sądzisz o tej grze..."
                                    disabled={submitting}
                                />
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="btn-primary"
                                >
                                    {submitting ? "Dodawanie..." : "Dodaj komentarz"}
                                </button>
                            </form>
                        )}

                        {user.role !== "guest" && hasCommented && (
                            <div className="p-3 bg-gold/10 border border-gold/30 rounded-lg text-sm text-gold mb-4">
                                Już dodałeś komentarz do tej gry. Możesz go zobaczyć poniżej.
                            </div>
                        )}

                        {game.comments.length === 0 ? (
                            <p className="text-sm text-muted">
                                Brak komentarzy – bądź pierwszą osobą, która oceni tę grę.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {game.comments.map((c) => (
                                    <div key={c.id} className="border border-line rounded-xl p-4 text-sm bg-surface2/60">
                                        <div className="flex justify-between items-start mb-1">
                                            <div>
                                                <span className="font-semibold">{c.author}</span>
                                                <span className="text-xs text-muted ml-2">
                                                    {new Date(c.created_at).toLocaleDateString('pl-PL')}
                                                </span>
                                            </div>
                                            {user.role === 'admin' && (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleBlockCommentAuthor(c.author_id, c.author)}
                                                        className="text-xs px-2 py-1 bg-amber-500/15 text-amber-500 border border-amber-500/40 rounded hover:bg-amber-500/25"
                                                        title="Zablokuj autora"
                                                    >
                                                        Zablokuj
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteComment(c.id)}
                                                        className="text-xs px-2 py-1 bg-red-500/15 text-red-500 border border-red-500/40 rounded hover:bg-red-500/25"
                                                        title="Usuń komentarz"
                                                    >
                                                        Usuń
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        <div className="text-xs text-amber-500 mb-1">
                                            ★ {c.rating} / 5
                                        </div>
                                        <p className="text-fg/90 whitespace-pre-line mb-2">{c.text}</p>

                                        {user.role !== 'guest' ? (
                                            <button
                                                onClick={() => handleLikeComment(c.id)}
                                                className={`text-xs flex items-center gap-1 ${
                                                    c.user_liked ? 'text-red-600' : 'text-muted'
                                                } hover:text-red-600 transition-colors`}
                                            >
                                                {c.user_liked ? '❤️' : '🤍'} {c.likes_count || 0}
                                            </button>
                                        ) : (
                                            c.likes_count > 0 && (
                                                <span className="text-xs text-muted">
                                                    ❤️ {c.likes_count}
                                                </span>
                                            )
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* DYSKUSJE */}
                {activeTab === 'discussions' && (
                    <div className="space-y-4">
                        {selectedDiscussion ? (
                            <div className="space-y-4">
                                <button
                                    onClick={() => setSelectedDiscussion(null)}
                                    className="text-sm text-gold hover:brightness-125 flex items-center gap-1"
                                >
                                    ← Powrót do listy dyskusji
                                </button>

                                <div className="bg-surface2/60 border border-line rounded-xl p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-lg font-semibold">{selectedDiscussion.title}</h3>
                                        {user.role === 'admin' && (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleBlockDiscussionAuthor(selectedDiscussion.author_id, selectedDiscussion.author)}
                                                    className="text-xs px-2 py-1 bg-amber-500/15 text-amber-500 border border-amber-500/40 rounded hover:bg-amber-500/25"
                                                >
                                                    Zablokuj autora
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteDiscussion(selectedDiscussion.id)}
                                                    className="text-xs px-2 py-1 bg-red-500/15 text-red-500 border border-red-500/40 rounded hover:bg-red-500/25"
                                                >
                                                    Usuń dyskusję
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted mb-3">
                                        <span className="font-medium">{selectedDiscussion.author}</span>
                                        <span>•</span>
                                        <span>{new Date(selectedDiscussion.created_at).toLocaleDateString('pl-PL')}</span>
                                    </div>
                                    <p className="text-sm text-fg/90 whitespace-pre-line">{selectedDiscussion.content}</p>
                                </div>

                                <div className="space-y-3">
                                    <h4 className="font-semibold text-sm">
                                        Odpowiedzi ({selectedDiscussion.replies?.length || 0})
                                    </h4>

                                    {selectedDiscussion.replies?.map((reply) => (
                                        <div key={reply.id} className="bg-surface2/60 border border-line rounded-xl p-3 ml-4">
                                            <div className="flex justify-between items-start mb-1">
                                                <div className="flex items-center gap-2 text-sm text-muted">
                                                    <span className="font-medium">{reply.author}</span>
                                                    <span>•</span>
                                                    <span className="text-xs">{new Date(reply.created_at).toLocaleDateString('pl-PL')}</span>
                                                </div>
                                                {user.role === 'admin' && (
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleBlockDiscussionAuthor(reply.author_id, reply.author)}
                                                            className="text-xs px-2 py-1 bg-amber-500/15 text-amber-500 border border-amber-500/40 rounded hover:bg-amber-500/25"
                                                        >
                                                            Zablokuj
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteReply(reply.id, selectedDiscussion.id)}
                                                            className="text-xs px-2 py-1 bg-red-500/15 text-red-500 border border-red-500/40 rounded hover:bg-red-500/25"
                                                        >
                                                            Usuń
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-sm text-fg/90 whitespace-pre-line">{reply.content}</p>
                                        </div>
                                    ))}

                                    {user.role !== 'guest' && (
                                        <div className="mt-4">
                                            <textarea
                                                value={replyContent}
                                                onChange={(e) => setReplyContent(e.target.value)}
                                                className="input min-h-[80px]"
                                                placeholder="Napisz odpowiedź..."
                                            />
                                            <button
                                                onClick={() => handleReply(selectedDiscussion.id)}
                                                disabled={!replyContent.trim()}
                                                className="mt-2 btn-primary"
                                            >
                                                Dodaj odpowiedź
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {user.role !== 'guest' && (
                                    <div>
                                        {!showNewDiscussion ? (
                                            <button
                                                onClick={() => setShowNewDiscussion(true)}
                                                className="btn-primary"
                                            >
                                                 Rozpocznij nową dyskusję
                                            </button>
                                        ) : (
                                            <form onSubmit={handleCreateDiscussion} className="space-y-3 border border-line rounded-xl p-4 bg-surface2/60">
                                                <h4 className="font-semibold text-sm">Nowa dyskusja</h4>
                                                <input
                                                    type="text"
                                                    value={newDiscussionTitle}
                                                    onChange={(e) => setNewDiscussionTitle(e.target.value)}
                                                    className="input"
                                                    placeholder="Tytuł dyskusji..."
                                                    required
                                                />
                                                <textarea
                                                    value={newDiscussionContent}
                                                    onChange={(e) => setNewDiscussionContent(e.target.value)}
                                                    className="input min-h-[100px]"
                                                    placeholder="Treść dyskusji..."
                                                    required
                                                />
                                                <div className="flex gap-2">
                                                    <button
                                                        type="submit"
                                                        className="btn-primary"
                                                    >
                                                        Utwórz dyskusję
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setShowNewDiscussion(false);
                                                            setNewDiscussionTitle('');
                                                            setNewDiscussionContent('');
                                                        }}
                                                        className="btn-ghost"
                                                    >
                                                        Anuluj
                                                    </button>
                                                </div>
                                            </form>
                                        )}
                                    </div>
                                )}

                                {user.role === 'guest' && (
                                    <p className="text-xs text-muted">
                                        Aby uczestniczyć w dyskusjach,{' '}
                                        <Link to="/rejestracja" className="text-gold">utwórz konto</Link>
                                        {' '}lub{' '}
                                        <Link to="/logowanie" className="text-gold">zaloguj się</Link>.
                                    </p>
                                )}

                                {discussions.length === 0 ? (
                                    <p className="text-sm text-muted">
                                        Brak dyskusji – rozpocznij pierwszą!
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {discussions.map((discussion) => (
                                            <div
                                                key={discussion.id}
                                                className="border border-line rounded-xl p-4 hover:border-gold/50 transition-colors bg-surface2/40"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div
                                                        className="flex-1 cursor-pointer"
                                                        onClick={() => setSelectedDiscussion(discussion)}
                                                    >
                                                        <h4 className="font-semibold text-sm mb-1 flex items-center gap-2">
                                                            {discussion.is_pinned && (
                                                                <span className="text-amber-500" title="Przypięta"></span>
                                                            )}
                                                            {discussion.title}
                                                        </h4>
                                                        <p className="text-xs text-muted line-clamp-2 mb-2">
                                                            {discussion.content}
                                                        </p>
                                                        <div className="flex items-center gap-3 text-xs text-muted">
                                                            <span>{discussion.author}</span>
                                                            <span>•</span>
                                                            <span>{discussion.replies_count || 0} odpowiedzi</span>
                                                            <span>•</span>
                                                            <span>{new Date(discussion.created_at).toLocaleDateString('pl-PL')}</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div
                                                            className="text-muted cursor-pointer"
                                                            onClick={() => setSelectedDiscussion(discussion)}
                                                        >
                                                            →
                                                        </div>
                                                        {user.role === 'admin' && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteDiscussion(discussion.id);
                                                                }}
                                                                className="text-xs px-2 py-1 bg-red-500/15 text-red-500 border border-red-500/40 rounded hover:bg-red-500/25"
                                                            >
                                                                Usuń
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </section>

            <Link to="/gry" className="text-sm text-gold">
                 Wróć do listy gier
            </Link>
        </div>
    );
}