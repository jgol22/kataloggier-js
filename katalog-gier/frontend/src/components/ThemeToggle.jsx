import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
    const [theme, setTheme] = useState(() =>
        localStorage.getItem("theme") === "light" ? "light" : "dark"
    );

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    const next = theme === "light" ? "dark" : "light";

    return (
        <button
            onClick={() => setTheme(next)}
            title={`Tryb ${next === "dark" ? "ciemny" : "jasny"}`}
            aria-label={`Przełącz na tryb ${next === "dark" ? "ciemny" : "jasny"}`}
            className="p-2 rounded-lg text-muted hover:text-gold hover:bg-surface2 transition-colors"
        >
            {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>
    );
}