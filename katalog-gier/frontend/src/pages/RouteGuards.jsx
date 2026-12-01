import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function RequireAuth({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="p-4 text-center">Ładowanie...</div>;
    }

    if (user.role === "guest") {
        return <Navigate to="/logowanie" replace />;
    }

    return children;
}

export function RequireAdmin({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="p-4 text-center">Ładowanie...</div>;
    }

    if (user.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    return children;
}