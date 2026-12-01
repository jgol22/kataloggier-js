import { useState } from 'react';
import { Link } from 'react-router-dom';
import { discussionsAPI } from '../api/api';

export default function DiscussionsSection({ gameId, user, discussions, onDiscussionsUpdate }) {
    const [showNewDiscussion, setShowNewDiscussion] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newContent, setNewContent] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [selectedDiscussion, setSelectedDiscussion] = useState(null);
    const [replyContent, setReplyContent] = useState('');
    const [replyingTo, setReplyingTo] = useState(null);

    const handleCreateDiscussion = async (e) => {
        e.preventDefault();
        if (!newTitle.trim() || !newContent.trim()) return;

        setSubmitting(true);
        try {
            await discussionsAPI.create({
                game: parseInt(gameId),
                title: newTitle.trim(),
                content: newContent.trim(),
            });

            setNewTitle('');
            setNewContent('');
            setShowNewDiscussion(false);
            await onDiscussionsUpdate();
        } catch (error) {
            console.error('Failed to create discussion:', error);
            alert('Nie udało się utworzyć dyskusji');
        } finally {
            setSubmitting(false);
        }
    };

    const handleReply = async (discussionId) => {
        if (!replyContent.trim()) return;

        try {
            await discussionsAPI.reply(discussionId, replyContent.trim());
            setReplyContent('');
            setReplyingTo(null);
            await onDiscussionsUpdate();
        } catch (error) {
            console.error('Failed to reply:', error);
            alert('Nie udało się dodać odpowiedzi');
        }
    };

    const openDiscussion = (discussion) => {
        setSelectedDiscussion(discussion);
        setReplyingTo(null);
        setReplyContent('');
    };

    if (selectedDiscussion) {
        return (
            <div className="space-y-4">
                <button
                    onClick={() => setSelectedDiscussion(null)}
                    className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                >
                    Powrót do listy dyskusji
                </button>

                <div className="bg-white border border-slate-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-2">{selectedDiscussion.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                        <span className="font-medium">{selectedDiscussion.author}</span>
                        <span>•</span>
                        <span>{new Date(selectedDiscussion.created_at).toLocaleDateString('pl-PL')}</span>
                    </div>
                    <p className="text-sm text-slate-700 whitespace-pre-line">{selectedDiscussion.content}</p>
                </div>

                <div className="space-y-3">
                    <h4 className="font-semibold text-sm">
                        Odpowiedzi ({selectedDiscussion.replies?.length || 0})
                    </h4>

                    {selectedDiscussion.replies?.map((reply) => (
                        <div key={reply.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3 ml-4">
                            <div className="flex items-center gap-2 text-sm text-slate-600 mb-1">
                                <span className="font-medium">{reply.author}</span>
                                <span>•</span>
                                <span className="text-xs">{new Date(reply.created_at).toLocaleDateString('pl-PL')}</span>
                            </div>
                            <p className="text-sm text-slate-700 whitespace-pre-line">{reply.content}</p>
                        </div>
                    ))}

                    {user.role !== 'guest' && (
                        <div className="mt-4">
                            <textarea
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                className="w-full border border-slate-300 rounded px-3 py-2 text-sm min-h-[80px]"
                                placeholder="Napisz odpowiedź..."
                            />
                            <button
                                onClick={() => handleReply(selectedDiscussion.id)}
                                disabled={!replyContent.trim()}
                                className="mt-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700 disabled:opacity-50"
                            >
                                Dodaj odpowiedź
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {user.role !== 'guest' && (
                <div>
                    {!showNewDiscussion ? (
                        <button
                            onClick={() => setShowNewDiscussion(true)}
                            className="px-4 py-2 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700"
                        >
                             Rozpocznij nową dyskusję
                        </button>
                    ) : (
                        <form onSubmit={handleCreateDiscussion} className="space-y-3 border border-slate-200 rounded-lg p-4 bg-slate-50">
                            <h4 className="font-semibold text-sm">Nowa dyskusja</h4>
                            <input
                                type="text"
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
                                placeholder="Tytuł dyskusji..."
                                required
                            />
                            <textarea
                                value={newContent}
                                onChange={(e) => setNewContent(e.target.value)}
                                className="w-full border border-slate-300 rounded px-3 py-2 text-sm min-h-[100px]"
                                placeholder="Treść dyskusji..."
                                required
                            />
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-4 py-2 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {submitting ? 'Tworzenie...' : 'Utwórz dyskusję'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowNewDiscussion(false);
                                        setNewTitle('');
                                        setNewContent('');
                                    }}
                                    className="px-4 py-2 border border-slate-300 text-sm rounded hover:bg-slate-50"
                                >
                                    Anuluj
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            )}

            {user.role === 'guest' && (
                <p className="text-xs text-slate-600">
                    Aby uczestniczyć w dyskusjach,{' '}
                    <Link to="/rejestracja" className="text-indigo-600">
                        utwórz konto
                    </Link>{' '}
                    lub{' '}
                    <Link to="/logowanie" className="text-indigo-600">
                        zaloguj się
                    </Link>
                    .
                </p>
            )}

            {discussions.length === 0 ? (
                <p className="text-sm text-slate-500">
                    Brak dyskusji – rozpocznij pierwszą!
                </p>
            ) : (
                <div className="space-y-3">
                    {discussions.map((discussion) => (
                        <div
                            key={discussion.id}
                            className="border border-slate-200 rounded-lg p-4 hover:shadow-sm transition-shadow cursor-pointer bg-white"
                            onClick={() => openDiscussion(discussion)}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1">
                                    <h4 className="font-semibold text-sm mb-1 flex items-center gap-2">
                                        {discussion.is_pinned && (
                                            <span className="text-amber-500" title="Przypięta">📌</span>
                                        )}
                                        {discussion.title}
                                    </h4>
                                    <p className="text-xs text-slate-600 line-clamp-2 mb-2">
                                        {discussion.content}
                                    </p>
                                    <div className="flex items-center gap-3 text-xs text-slate-500">
                                        <span>Autor: {discussion.author}</span>
                                        <span>•</span>
                                        <span>{discussion.replies_count || 0} odpowiedzi</span>
                                        <span>•</span>
                                        <span>{new Date(discussion.created_at).toLocaleDateString('pl-PL')}</span>
                                    </div>
                                </div>
                                <div className="text-slate-400">→</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}