import { useState, useEffect } from "react";
import { X } from "lucide-react";
import AdminLayout from "./AdminLayout";
import { contactAPI } from "../../api/api";

export default function AdminContactMessagesPage() {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState(null);

    const loadMessages = async () => {
        try {
            const response = await contactAPI.getAll();
            setMessages(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Błąd podczas ładowania wiadomości:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMessages();
    }, []);

    const today = new Date().toISOString().split("T")[0];
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const stats = {
        total: messages.length,
        today: messages.filter((msg) => msg.created_at?.startsWith(today)).length,
        lastWeek: messages.filter((msg) => new Date(msg.created_at) >= weekAgo).length,
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Czy na pewno chcesz usunąć tę wiadomość?")) {
            return;
        }

        try {
            await contactAPI.delete(id);
            setMessages((prev) => prev.filter((msg) => msg.id !== id));
            if (selectedMessage && selectedMessage.id === id) {
                setSelectedMessage(null);
            }
        } catch (error) {
            console.error("Błąd podczas usuwania wiadomości:", error);
            alert("Nie udało się usunąć wiadomości");
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString("pl-PL");
    };

    if (loading) {
        return (
            <AdminLayout>
                <h1 className="font-display text-2xl md:text-3xl font-bold mb-6">
                    Wiadomości kontaktowe
                </h1>
                <p className="text-sm text-muted py-8 text-center">Ładowanie...</p>
            </AdminLayout>
        );
    }

    const statCards = [
        { label: "Wszystkich wiadomości", value: stats.total },
        { label: "Dzisiaj", value: stats.today },
        { label: "Ostatnie 7 dni", value: stats.lastWeek },
    ];

    return (
        <AdminLayout>
            <h1 className="font-display text-2xl md:text-3xl font-bold mb-6">
                Wiadomości kontaktowe
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {statCards.map(({ label, value }) => (
                    <div
                        key={label}
                        className="border border-line bg-surface2/50 p-4 rounded-xl"
                    >
                        <h3 className="text-sm text-muted">{label}</h3>
                        <p className="font-display text-3xl font-bold text-gold mt-1">
                            {value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-1">
                    <h2 className="font-display text-lg font-semibold mb-3">
                        Otrzymane wiadomości
                    </h2>
                    {messages.length === 0 ? (
                        <p className="text-sm text-muted">Brak wiadomości</p>
                    ) : (
                        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`p-3 border rounded-xl cursor-pointer transition-colors ${
                                        selectedMessage?.id === message.id
                                            ? "bg-gold/10 border-gold/50"
                                            : "border-line bg-surface2/40 hover:border-gold/40"
                                    }`}
                                    onClick={() => setSelectedMessage(message)}
                                >
                                    <div className="flex justify-between items-start gap-2">
                                        <div className="min-w-0">
                                            <p className="font-medium truncate">{message.topic}</p>
                                            <p className="text-sm text-muted truncate">
                                                {message.email}
                                            </p>
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDelete(message.id);
                                            }}
                                            title="Usuń wiadomość"
                                            className="p-1 rounded-md text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <p className="text-xs text-muted mt-1">
                                        {formatDate(message.created_at)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="md:col-span-2">
                    <h2 className="font-display text-lg font-semibold mb-3">
                        {selectedMessage ? "Szczegóły wiadomości" : "Wybierz wiadomość"}
                    </h2>

                    {selectedMessage ? (
                        <div className="border border-line bg-surface2/40 p-5 rounded-xl">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-muted mb-1.5">
                                        Od:
                                    </label>
                                    <p className="p-2.5 bg-surface border border-line rounded-lg text-sm">
                                        {selectedMessage.email}
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-muted mb-1.5">
                                        Temat:
                                    </label>
                                    <p className="p-2.5 bg-surface border border-line rounded-lg text-sm">
                                        {selectedMessage.topic}
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-muted mb-1.5">
                                        Wiadomość:
                                    </label>
                                    <div className="p-3 bg-surface border border-line rounded-lg text-sm whitespace-pre-wrap min-h-[200px]">
                                        {selectedMessage.message}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-muted mb-1.5">
                                        Data wysłania:
                                    </label>
                                    <p className="p-2.5 bg-surface border border-line rounded-lg text-sm">
                                        {formatDate(selectedMessage.created_at)}
                                    </p>
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-line">
                                    <button
                                        onClick={() => setSelectedMessage(null)}
                                        className="btn-ghost"
                                    >
                                        Zamknij
                                    </button>
                                    <button
                                        onClick={() => handleDelete(selectedMessage.id)}
                                        className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
                                    >
                                        Usuń wiadomość
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="border border-line bg-surface2/40 p-8 rounded-xl text-center">
                            <p className="text-sm text-muted">
                                Wybierz wiadomość z listy po lewej stronie, aby zobaczyć jej
                                szczegóły.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}