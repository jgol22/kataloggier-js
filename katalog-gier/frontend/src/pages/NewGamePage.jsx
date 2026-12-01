import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Info } from "lucide-react";
import { proposalsAPI } from "../api/api";

const labelClass = "block text-sm font-medium text-muted mb-1.5";
const fileClass =
    "input file:mr-3 file:rounded-md file:border-0 file:bg-gold file:px-3 file:py-1 file:text-sm file:font-semibold file:text-canvas file:cursor-pointer";

export default function NewGamePage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        category: "Strategiczna",
        players: "",
        play_time: "",
        short_description: "",
        description: "",
        image: null,
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData((prev) => ({ ...prev, image: file }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await proposalsAPI.create(formData);
            alert(
                "Twoja propozycja gry została wysłana!\n\nAdministrator sprawdzi ją wkrótce i po zatwierdzeniu pojawi się w katalogu gier."
            );
            navigate("/");
        } catch (err) {
            console.error("Failed to create proposal:", err);
            setError(
                err.response?.data?.detail ||
                    err.response?.data?.message ||
                    "Nie udało się wysłać propozycji"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card p-6 md:p-8 max-w-2xl mx-auto">
            <h1 className="font-display text-2xl md:text-3xl font-bold mb-5">
                Zaproponuj nową grę
            </h1>

            <div className="mb-6 flex gap-3 p-4 bg-gold/10 border border-gold/30 rounded-xl text-sm">
                <Info className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                    <p className="font-semibold text-gold mb-1">Jak to działa?</p>
                    <p className="text-fg/90">
                        Twoja propozycja zostanie wysłana do administratora. Po sprawdzeniu
                        i zatwierdzeniu gra pojawi się w katalogu dla wszystkich użytkowników.
                    </p>
                </div>
            </div>

            {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/40 rounded-lg text-sm text-red-500">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className={labelClass}>Tytuł gry *</label>
                    <input
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        className="input"
                        placeholder="np. Catan"
                        required
                    />
                </div>

                <div>
                    <label className={labelClass}>Kategoria *</label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="input"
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
                        <label className={labelClass}>Liczba graczy *</label>
                        <input
                            name="players"
                            value={formData.players}
                            onChange={handleChange}
                            className="input"
                            placeholder="np. 2-4 lub 3-6"
                            required
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Czas rozgrywki *</label>
                        <input
                            name="play_time"
                            value={formData.play_time}
                            onChange={handleChange}
                            className="input"
                            placeholder="np. 60 min lub 30-45 min"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className={labelClass}>Krótki opis *</label>
                    <input
                        name="short_description"
                        value={formData.short_description}
                        onChange={handleChange}
                        className="input"
                        placeholder="Krótki opis w jednym zdaniu (max 500 znaków)"
                        maxLength={500}
                        required
                    />
                    <p className="text-xs text-muted mt-1.5">
                        {formData.short_description.length}/500 znaków
                    </p>
                </div>

                <div>
                    <label className={labelClass}>Pełny opis *</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        className="input min-h-[8rem]"
                        placeholder="Szczegółowy opis gry: mechanika, zasady, cel rozgrywki..."
                        required
                    />
                </div>

                <div>
                    <label className={labelClass}>Zdjęcie gry</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className={fileClass}
                    />
                    <p className="text-xs text-muted mt-1.5">
                        Opcjonalnie. Akceptowane formaty: JPG, PNG, GIF (max 5MB)
                    </p>
                </div>

                <div className="pt-2">
                    <button type="submit" disabled={loading} className="btn-primary w-full">
                        {loading ? "Wysyłanie propozycji..." : "Wyślij propozycję"}
                    </button>
                </div>
            </form>
        </div>
    );
}