import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function RegisterPage() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const result = await register(username, email, password);

        setLoading(false);

        if (result.success) {
            navigate("/");
        } else {
            if (typeof result.error === "object" && result.error !== null) {
                const errorMessages = Object.entries(result.error)
                    .map(([key, value]) =>
                        `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
                    )
                    .join("\n");
                setError(errorMessages);
            } else {
                setError(result.error);
            }
        }
    };

    return (
        <section className="card p-6 md:p-8 max-w-sm mx-auto mt-6">
            <div className="flex items-center gap-3 mb-6">
                <span className="w-10 h-10 rounded-full bg-gold/15 text-gold flex items-center justify-center">
                    <UserPlus className="w-5 h-5" />
                </span>
                <h1 className="font-display text-2xl font-semibold">Utwórz konto</h1>
            </div>

            {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/40 rounded-lg text-sm text-red-500 whitespace-pre-line">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-medium text-muted mb-1.5" htmlFor="username">
                        Nazwa użytkownika
                    </label>
                    <input
                        id="username"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="input"
                        required
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-muted mb-1.5" htmlFor="reg-email">
                        Adres e-mail
                    </label>
                    <input
                        id="reg-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input"
                        required
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-muted mb-1.5" htmlFor="reg-pass">
                        Hasło
                    </label>
                    <input
                        id="reg-pass"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="input"
                        required
                        minLength={8}
                    />
                    <p className="text-xs text-muted mt-1.5">Minimum 8 znaków</p>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                    {loading ? "Rejestracja..." : "Zarejestruj się"}
                </button>
            </form>
            <p className="text-sm text-muted mt-5 text-center">
                Masz już konto?{" "}
                <Link to="/logowanie" className="text-gold hover:brightness-125">
                    Zaloguj się
                </Link>
            </p>
        </section>
    );
}

export default RegisterPage;