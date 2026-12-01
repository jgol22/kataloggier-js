import { useState, useEffect } from "react";
import { Check, X, Dices } from "lucide-react";
import AdminLayout from "./AdminLayout.jsx";
import { adminAPI } from "../../api/api";

export default function AdminPendingGamesPage() {
    const [proposals, setProposals] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPendingProposals();
    }, []);

    const loadPendingProposals = async () => {
        try {
            const response = await adminAPI.getPendingProposals();
            const proposalsData = response.data.results || response.data;
            // Filtruj tylko pending
            const pending = Array.isArray(proposalsData)
                ? proposalsData.filter((p) => p.status === "pending")
                : [];
            setProposals(pending);
        } catch (error) {
            console.error("Failed to load proposals:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await adminAPI.approveProposal(id);
            setProposals((prev) => prev.filter((p) => p.id !== id));
            alert("Propozycja została zatwierdzona i dodana jako gra!");
        } catch (error) {
            console.error("Failed to approve proposal:", error);
            alert("Nie udało się zatwierdzić propozycji");
        }
    };

    const handleReject = async (id) => {
        if (!window.confirm("Na pewno chcesz odrzucić tę propozycję?")) return;

        try {
            await adminAPI.rejectProposal(id);
            setProposals((prev) => prev.filter((p) => p.id !== id));
            alert("Propozycja została odrzucona");
        } catch (error) {
            console.error("Failed to reject proposal:", error);
            alert("Nie udało się odrzucić propozycji");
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
            <h1 className="font-display text-2xl md:text-3xl font-bold mb-2">
                Propozycje nowych gier
            </h1>
            <p className="text-sm text-muted mb-6">
                Gry dodane przez użytkowników oczekują na Twoją akceptację.
            </p>

            {proposals.length === 0 ? (
                <p className="text-sm text-muted">Brak oczekujących propozycji.</p>
            ) : (
                <div className="space-y-4">
                    {proposals.map((proposal) => (
                        <div
                            key={proposal.id}
                            className="border border-line rounded-xl p-4 bg-surface2/50"
                        >
                            <div className="grid md:grid-cols-[200px,1fr] gap-5">
                                {proposal.image_url ? (
                                    <img
                                        src={proposal.image_url}
                                        alt={proposal.title}
                                        className="w-full h-40 object-cover rounded-lg border border-line"
                                    />
                                ) : (
                                    <div className="w-full h-40 bg-surface2 rounded-lg border border-line flex items-center justify-center">
                                        <Dices className="w-12 h-12 text-gold/60" />
                                    </div>
                                )}

                                <div>
                                    <h3 className="font-display text-xl font-semibold mb-2">
                                        {proposal.title}
                                    </h3>
                                    <p className="text-sm text-muted mb-1">
                                        Kategoria: {proposal.category} • Gracze:{" "}
                                        {proposal.players} • Czas: {proposal.play_time}
                                    </p>
                                    <p className="text-sm text-muted mb-3">
                                        Dodane przez:{" "}
                                        <span className="text-fg">{proposal.author}</span>
                                    </p>
                                    <p className="text-sm text-fg/90 mb-4">
                                        {proposal.short_description}
                                    </p>

                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={() => handleApprove(proposal.id)}
                                            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                                        >
                                            <Check className="w-4 h-4" />
                                            Zatwierdź i dodaj do gier
                                        </button>
                                        <button
                                            onClick={() => handleReject(proposal.id)}
                                            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                            Odrzuć
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}