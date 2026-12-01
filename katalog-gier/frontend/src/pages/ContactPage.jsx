import { useState } from "react";
import { Mail } from "lucide-react";
import { contactAPI } from "../api/api";

function ContactPage() {
    const [formData, setFormData] = useState({
        email: "",
        topic: "",
        message: "",
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess(false);
        setLoading(true);

        try {
            await contactAPI.sendMessage(formData);
            setSuccess(true);
            setFormData({ email: "", topic: "", message: "" });
        } catch (err) {
            console.error("Failed to send message:", err);
            setError("Nie udało się wysłać wiadomości. Spróbuj ponownie.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="card p-6 md:p-8 max-w-lg mx-auto mt-6 space-y-4">
            <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-gold/15 text-gold flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                </span>
                <h1 className="font-display text-2xl font-semibold">Kontakt</h1>
            </div>
            <p className="text-sm text-muted">
                Masz pytania dotyczące projektu, sugestie nowych funkcji lub chcesz
                zgłosić błąd? Skorzystaj z formularza.
            </p>

            {success && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/40 rounded-lg text-sm text-emerald-500">
                    Wiadomość została wysłana pomyślnie!
                </div>
            )}

            {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/40 rounded-lg text-sm text-red-500">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-medium text-muted mb-1.5" htmlFor="c-email">
                        Adres e-mail
                    </label>
                    <input
                        id="c-email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="input"
                        required
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-muted mb-1.5" htmlFor="c-topic">
                        Temat
                    </label>
                    <input
                        id="c-topic"
                        name="topic"
                        type="text"
                        value={formData.topic}
                        onChange={handleChange}
                        className="input"
                        required
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-muted mb-1.5" htmlFor="c-msg">
                        Wiadomość
                    </label>
                    <textarea
                        id="c-msg"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        className="input min-h-[120px]"
                        required
                    />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                    {loading ? "Wysyłanie..." : "Wyślij wiadomość"}
                </button>
            </form>
        </section>
    );
}

export default ContactPage;