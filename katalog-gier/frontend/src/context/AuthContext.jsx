import { createContext, useContext, useState, useEffect } from "react";
import { authAPI, favoritesAPI } from "../api/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState({
        role: 'guest',
        name: 'Gość',
    });
    const [loading, setLoading] = useState(true);
    const [activity, setActivity] = useState({
        comments: [],
        favorites: [],
    });

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const token = localStorage.getItem('access_token');
        if (token) {
            try {
                const response = await authAPI.getCurrentUser();
                setUser({
                    id: response.data.id,
                    name: response.data.username,
                    email: response.data.email,
                    role: response.data.role,
                });
                await loadActivity();
            } catch (error) {
                console.error('Auth check failed:', error);
                logout();
            }
        } else {
            setUser({
                role: 'guest',
                name: 'Gość',
            });
        }
        setLoading(false);
    };

    const loadActivity = async () => {
        try {
            const response = await authAPI.getUserActivity();
            setActivity({
                comments: response.data.comments || [],
                favorites: response.data.favorites || [],
            });
        } catch (error) {
            console.error('Failed to load activity:', error);
        }
    };

    const login = async (username, password) => {
        try {
            const response = await authAPI.login({ username, password });
            const { user: userData, tokens } = response.data;

            localStorage.setItem('access_token', tokens.access);
            localStorage.setItem('refresh_token', tokens.refresh);

            setUser({
                id: userData.id,
                name: userData.username,
                email: userData.email,
                role: userData.role,
            });

            await loadActivity();
            return { success: true };
        } catch (error) {
            console.error('Login failed:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Błąd logowania'
            };
        }
    };

    const register = async (username, email, password) => {
        try {
            const response = await authAPI.register({ username, email, password });
            const { user: userData, tokens } = response.data;

            localStorage.setItem('access_token', tokens.access);
            localStorage.setItem('refresh_token', tokens.refresh);

            setUser({
                id: userData.id,
                name: userData.username,
                email: userData.email,
                role: userData.role,
            });

            await loadActivity();
            return { success: true };
        } catch (error) {
            console.error('Registration failed:', error);
            return {
                success: false,
                error: error.response?.data || 'Błąd rejestracji'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setUser({
            role: 'guest',
            name: 'Gość',
        });
        setActivity({
            comments: [],
            favorites: [],
        });

        window.location.href = '/';
    };

    const toggleFavorite = async (game) => {
        try {
            const response = await favoritesAPI.toggle(game.id);
            await loadActivity();
            return response.data.status;
        } catch (error) {
            console.error('Toggle favorite failed:', error);
            throw error;
        }
    };

    const recordComment = async (game, commentData) => {
        await loadActivity();
    };

    const value = {
        user,
        loading,
        activity,
        login,
        register,
        logout,
        toggleFavorite,
        recordComment,
        refreshActivity: loadActivity,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return context;
}