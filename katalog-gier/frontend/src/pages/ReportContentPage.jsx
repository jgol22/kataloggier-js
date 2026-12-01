import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Flag } from "lucide-react";
import { reportsAPI } from "../api/api";

export default function ReportContentPage() {
    const { typ, id } = useParams();
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!reason.trim()) return;

        setError("");
        setLoading(true);
        try {
            await reportsAPI.create({
                type: typ,
                content_id: Number(id),
                reason: reason.trim(),
            });
            setSent(true);
            setReason("");
        } catch (err) {
            console.error("Failed to send report:", err);
            setError(
                err.response?.data?.message || "Nie udało się wysłać zgłoszenia. Spróbuj ponownie."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card p-6 md:p-8 max-w-xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
                <span className="w-10 h-10 rounded-full bg-red-500/15 text-red-500 flex items-center justify-center">
                    <Flag className="w-5 h-5" />
                </span>
                <h1 className="font-display text-2xl font-bold">Zgłoś treść</h1>
            </div>

            <p className="text-sm text-muted mb-5">
                Zgłaszasz: <strong className="text-fg">{typ}</strong> o ID:{" "}
                <strong className="text-fg">{id}</strong>
            </p>

            {sent ? (
                <div className="space-y-4">
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/40 rounded-lg text-sm text-emerald-500">
                        Zgłoszenie zostało wysłane. Dziękujemy!
                    </div>
                    <Link to="/" className="btn-ghost">
                        Wróć na stronę główną
                    </Link>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="p-3 bg-red-500/10 border border-red-500/40 rounded-lg text-sm text-red-500">
                            {error}
                        </div>
                    )}
                    <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className="input min-h-[8rem]"
                        placeholder="Opisz, dlaczego treść jest nieodpowiednia..."
                        required
                    />
                    <button
                        type="submit"
                        disabled={loading || !reason.trim()}
                        className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? "Wysyłanie..." : "Wyślij zgłoszenie"}
                    </button>
                </form>
            )}
        </div>
    );
}