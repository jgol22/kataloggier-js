import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const result = await login(username, password);

        setLoading(false);

        if (result.success) {
            navigate("/");
        } else {
            setError(result.error);
        }
    };

    return (
        <section className="card p-6 md:p-8 max-w-sm mx-auto mt-6">
            <div className="flex items-center gap-3 mb-6">
                <span className="w-10 h-10 rounded-full bg-gold/15 text-gold flex items-center justify-center">
                    <LogIn className="w-5 h-5" />
                </span>
                <h1 className="font-display text-2xl font-semibold">Zaloguj się</h1>
            </div>

            {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/40 rounded-lg text-sm text-red-500">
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
                    <label className="block text-xs font-medium text-muted mb-1.5" htmlFor="password">
                        Hasło
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="input"
                        required
                    />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                    {loading ? "Logowanie..." : "Zaloguj się"}
                </button>
            </form>
            <p className="text-sm text-muted mt-5 text-center">
                Nie masz jeszcze konta?{" "}
                <Link to="/rejestracja" className="text-gold hover:brightness-125">
                    Utwórz konto
                </Link>
            </p>
        </section>
    );
}

export default LoginPage;