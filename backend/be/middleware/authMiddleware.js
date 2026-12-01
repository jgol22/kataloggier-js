const jwt = require("jsonwebtoken");
const { initDb } = require('../autoryzacja/db.js');

const ACCESS_TOKEN_SECRET = "ACCESS_SECRET_KEY_123";


function uwierzytelnijJWT(req, res, next) {
    const auth = req.headers["authorization"];
    if (!auth || !auth.startsWith("Bearer ")) {
        return res.status(401).json({ detail: "Brak tokenu autoryzacyjnego" });
    }

    const token = auth.split(" ")[1];
    jwt.verify(token, ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ detail: "Nieprawidłowy token" });
        }
        req.user = user;
        next();
    });
}


function wymagajLogowania(req, res, next) {
    uwierzytelnijJWT(req, res, next);
}


async function wymagajAdmina(req, res, next) {
    try {
       
        uwierzytelnijJWT(req, res, async () => {
            const db = await initDb();
            const user = await db.get(
                "SELECT role FROM users WHERE username = ?",
                [req.user.username]
            );

            if (!user || user.role !== 'admin') {
                return res.status(403).json({
                    detail: "Brak uprawnień - wymagane uprawnienia administratora!@"
                });
            }

            next();
        });
    } catch (err) {
        console.error("Błąd weryfikacji uprawnień:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
}

module.exports = {
    uwierzytelnijJWT,
    wymagajLogowania,
    wymagajAdmina
};