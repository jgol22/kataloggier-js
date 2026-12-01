import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Loading() {
    return <p className="text-sm text-muted text-center py-10">Ładowanie...</p>;
}

export function RequireAuth({ children }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) return <Loading />;

    if (!user || user.role === "guest") {
        return <Navigate to="/logowanie" state={{ from: location }} replace />;
    }
    return children;
}

export function RequireAdmin({ children }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) return <Loading />;

    if (!user || user.role !== "admin") {
        return <Navigate to="/logowanie" state={{ from: location }} replace />;
    }
    return children;
}