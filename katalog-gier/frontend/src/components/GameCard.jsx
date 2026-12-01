import { Link } from "react-router-dom";
import { Star, Users, Clock, Dices } from "lucide-react";

const CATEGORY_STYLES = {
    Strategiczna: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
    Imprezowa: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30",
    Rodzinna: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    Ekonomiczna: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    Karciana: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
    Kooperacyjna: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
};

export function CategoryBadge({ category, className = "" }) {
    const style = CATEGORY_STYLES[category] || "bg-surface2 text-muted border-line";
    return (
        <span
            className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold border backdrop-blur ${style} ${className}`}
        >
            {category}
        </span>
    );
}

export default function GameCard({ game }) {
    const rating = Number(game.rating) || 0;
    const playTime = game.play_time || game.playTime;

    return (
        <Link
            to={`/gry/${game.id}`}
            className="group flex flex-col overflow-hidden rounded-2xl bg-surface border border-line transition duration-300 hover:-translate-y-1 hover:shadow-glow hover:border-gold/50"
        >
            <div className="relative aspect-[4/5] overflow-hidden bg-surface2">
                {game.image_url ? (
                    <img
                        src={game.image_url}
                        alt={game.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-surface2 to-line">
                        <Dices className="w-16 h-16 text-gold/60" />
                    </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />

                <CategoryBadge category={game.category} className="absolute top-3 left-3" />

                <span className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full bg-black/65 text-amber-300 text-xs font-semibold backdrop-blur">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {rating > 0 ? rating.toFixed(1) : "—"}
                </span>
            </div>

            <div className="flex flex-col gap-2 p-4 flex-1">
                <h3 className="font-display text-lg font-semibold leading-snug transition-colors group-hover:text-gold">
                    {game.title}
                </h3>
                <p className="text-sm text-muted line-clamp-2">{game.short_description}</p>
                <div className="mt-auto pt-3 flex items-center gap-4 text-xs text-muted">
                    <span className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-gold" />
                        {game.players}
                    </span>
                    {playTime && (
                        <span className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-gold" />
                            {playTime}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}