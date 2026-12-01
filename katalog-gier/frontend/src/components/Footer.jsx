import { Dices } from "lucide-react";

function Footer() {
    return (
        <footer className="border-t border-line bg-surface/60">
            <div className="container mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted">
                <div className="flex items-center gap-2">
                    <Dices className="w-4 h-4 text-gold" />
                    <span>© {new Date().getFullYear()} GryPlanszowe.pl</span>
                </div>
                <span>Jakub Golonka</span>
            </div>
        </footer>
    );
}

export default Footer;