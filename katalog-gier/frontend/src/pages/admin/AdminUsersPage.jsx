import { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout.jsx";
import { adminAPI } from "../../api/api";

export default function AdminUsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [ordering, setOrdering] = useState("-date_joined");

    useEffect(() => {
        loadUsers();
    }, [search, ordering]);

    const loadUsers = async () => {
        try {
            const params = {};
            if (search) params.search = search;
            if (ordering) params.ordering = ordering;

            const response = await adminAPI.getUsers(params);
            const usersData = response.data.results || response.data;
            setUsers(Array.isArray(usersData) ? usersData : []);
        } catch (error) {
            console.error("Failed to load users:", error);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm("Na pewno chcesz usunąć tego użytkownika?")) return;

        try {
            await adminAPI.deleteUser(id);
            setUsers((prev) => prev.filter((u) => u.id !== id));
        } catch (error) {
            console.error("Failed to delete user:", error);
            alert("Nie udało się usunąć użytkownika");
        }
    };

    const toggleBlock = async (id) => {
        try {
            const response = await adminAPI.toggleBlockUser(id);
            setUsers((prev) =>
                prev.map((u) =>
                    u.id === id ? { ...u, is_blocked: response.data.user.is_blocked } : u
                )
            );
        } catch (error) {
            console.error("Failed to toggle block:", error);
            alert("Nie udało się zmienić statusu użytkownika");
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
            <h1 className="font-display text-2xl md:text-3xl font-bold mb-6">
                Zarządzanie użytkownikami
            </h1>

            {/* Wyszukiwanie i sortowanie */}
            <div className="mb-5 flex gap-3 flex-wrap">
                <input
                    type="text"
                    placeholder="Szukaj po loginie lub emailu..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="input flex-1 min-w-[200px]"
                />
                <select
                    value={ordering}
                    onChange={(e) => setOrdering(e.target.value)}
                    className="input !w-auto"
                >
                    <option value="-date_joined">Najnowsi</option>
                    <option value="date_joined">Najstarsi</option>
                    <option value="username">Login A-Z</option>
                    <option value="-username">Login Z-A</option>
                </select>
            </div>

            <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-sm">
                    <thead className="bg-surface2 text-muted text-xs uppercase tracking-wide">
                        <tr>
                            <th className="px-3 py-2.5 text-left font-medium">ID</th>
                            <th className="px-3 py-2.5 text-left font-medium">Login</th>
                            <th className="px-3 py-2.5 text-left font-medium">Email</th>
                            <th className="px-3 py-2.5 text-left font-medium">Rola</th>
                            <th className="px-3 py-2.5 text-left font-medium">Status</th>
                            <th className="px-3 py-2.5 text-left font-medium">Data dołączenia</th>
                            <th className="px-3 py-2.5 text-center font-medium">Akcje</th>
                        </tr>
                    </thead>

                    <tbody>
                        {users.map((u) => (
                            <tr
                                key={u.id}
                                className="border-t border-line hover:bg-surface2/40 transition-colors"
                            >
                                <td className="px-3 py-2.5 text-muted">{u.id}</td>
                                <td className="px-3 py-2.5 font-medium">{u.username}</td>
                                <td className="px-3 py-2.5">{u.email}</td>
                                <td className="px-3 py-2.5">
                                    <span
                                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                            u.role === "admin"
                                                ? "bg-gold/10 text-gold border-gold/40"
                                                : "bg-sky-500/10 text-sky-500 border-sky-500/40"
                                        }`}
                                    >
                                        {u.role}
                                    </span>
                                </td>
                                <td className="px-3 py-2.5">
                                    {u.is_blocked ? (
                                        <span className="text-red-500 font-semibold">
                                            Zablokowany
                                        </span>
                                    ) : (
                                        <span className="text-emerald-500 font-semibold">
                                            Aktywny
                                        </span>
                                    )}
                                </td>
                                <td className="px-3 py-2.5 text-muted">
                                    {new Date(u.date_joined).toLocaleDateString("pl-PL")}
                                </td>
                                <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                    {u.role !== "admin" && (
                                        <>
                                            <button
                                                onClick={() => toggleBlock(u.id)}
                                                className="text-xs border px-2.5 py-1 rounded-md text-amber-500 border-amber-500/50 hover:bg-amber-500 hover:text-canvas transition-colors mr-2"
                                            >
                                                {u.is_blocked ? "Odblokuj" : "Zablokuj"}
                                            </button>
                                            <button
                                                onClick={() => deleteUser(u.id)}
                                                className="text-xs border px-2.5 py-1 rounded-md text-red-500 border-red-500/50 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
                                            >
                                                Usuń konto
                                            </button>
                                        </>
                                    )}
                                    {u.role === "admin" && (
                                        <span className="text-xs text-muted">
                                            Administrator (chroniony)
                                        </span>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {users.length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-3 py-6 text-center text-muted">
                                    {search
                                        ? "Brak użytkowników spełniających kryteria wyszukiwania."
                                        : "Brak użytkowników."}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}