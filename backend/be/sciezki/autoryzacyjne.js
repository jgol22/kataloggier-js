const express = require("express");
const bcrypt = require("bcryptjs");
const path = require("path");
const { initDb } = require('../autoryzacja/db.js');
const {
    generujAccessToken,
    generujRefreshToken,
    weryfikujRefreshToken,
    zachowajRefreshToken,
    czyIstniejeRefreshToken,
    usunRefreshToken
} = require('../autoryzacja/tokeny.js');

const router = express.Router();
const { wymagajLogowania, wymagajAdmina } = require('../middleware/authMiddleware.js');

router.get('/login', (req, res) => {
    const __nazwaPliku = 'login.html';
    const __nazwaKatalogu = path.dirname(__nazwaPliku);
    const __pelnaNazwaPliku = path.resolve(path.join(__nazwaKatalogu, 'statyczne', 'login.html'));
    res.sendFile(__pelnaNazwaPliku);
});


router.post("/login/", async (req, res) => {
    try {
        const db = await initDb();
        const { username, password } = req.body;

        const user = await db.get("SELECT * FROM users WHERE username=?", [username]);
        if (!user) {
            return res.status(401).json({ error: "Nieprawidłowe dane logowania" });
        }

        if (user.is_blocked) {
            return res.status(403).json({ error: "Konto zostało zablokowane" });
        }

        if (!bcrypt.compareSync(password, user.password_hash)) {
            return res.status(401).json({ error: "Nieprawidłowe dane logowania" });
        }

        const accessToken = generujAccessToken({ username });
        const refreshToken = generujRefreshToken({ username });
        await zachowajRefreshToken(refreshToken, username);

        res.json({
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                is_blocked: user.is_blocked,
                date_joined: user.created_at
            },
            tokens: {
                access: accessToken,
                refresh: refreshToken
            }
        });
    } catch (err) {
        console.error("Błąd logowania:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.post("/token/refresh/", async (req, res) => {
    const { refresh } = req.body;
    if (!refresh) return res.status(401).json({ detail: "Brak tokenu odświeżającego" });

    if (!(await czyIstniejeRefreshToken(refresh))) {
        return res.status(403).json({ detail: "Nieprawidłowy refresh token" });
    }

    try {
        const decoded = weryfikujRefreshToken(refresh);
        const newAccessToken = generujAccessToken({
            username: decoded.username
        });
        res.json({ access: newAccessToken });
    } catch {
        res.status(403).json({ detail: "Wygasły lub nieprawidłowy refresh token" });
    }
});

router.post("/refresh", async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.sendStatus(401);

    if (!(await czyIstniejeRefreshToken(refreshToken))) {
        return res.status(403).json({ message: "Nieprawidłowy refresh token" });
    }

    try {
        const decoded = weryfikujRefreshToken(refreshToken);
        const newAccessToken = generujAccessToken({
            username: decoded.username
        });
        res.json({ accessToken: newAccessToken });
    } catch {
        res.status(403).json({ message: "Wygasły lub nieprawidłowy refresh token" });
    }
});

router.post("/logout", wymagajLogowania, async (req, res) => {
    try {
        const { refreshToken, refresh } = req.body;
        const token = refreshToken || refresh;

        if (!token) {
            return res.status(400).json({ detail: "Brak tokenu" });
        }

        const db = await initDb();
        const storedToken = await db.get(
            "SELECT username FROM refresh_tokens WHERE token = ?",
            [token]
        );

        if (!storedToken) {
            return res.status(404).json({ detail: "Token nie znaleziony" });
        }

        if (storedToken.username !== req.user.username) {
            return res.status(403).json({
                detail: "Nie możesz usunąć tokena innego użytkownika"
            });
        }

        await usunRefreshToken(token);

        res.json({ message: "Wylogowano pomyślnie" });
    } catch (err) {
        console.error("Błąd wylogowania:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.post("/register/", async (req, res) => {
    try {
        const db = await initDb();
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                detail: "Wszystkie pola są wymagane (username, email, password)"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                detail: "Hasło musi mieć co najmniej 8 znaków"
            });
        }

        const existingUser = await db.get(
            "SELECT id FROM users WHERE username = ? OR email = ?",
            [username, email]
        );

        if (existingUser) {
            return res.status(400).json({
                detail: "Użytkownik o tej nazwie lub emailu już istnieje"
            });
        }

        const hash = bcrypt.hashSync(password, 10);

        const result = await db.run(
            "INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)",
            [username, email, hash, 'user']
        );

        const newUser = await db.get(
            "SELECT id, username, email, role, created_at FROM users WHERE id = ?",
            [result.lastID]
        );

        const accessToken = generujAccessToken({ username });
        const refreshToken = generujRefreshToken({ username });
        await zachowajRefreshToken(refreshToken, username);

        res.status(201).json({
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role,
                date_joined: newUser.created_at
            },
            tokens: {
                access: accessToken,
                refresh: refreshToken
            }
        });
    } catch (err) {
        console.error("Błąd rejestracji:", err);
        res.status(500).json({ detail: "Błąd serwera podczas rejestracji" });
    }
});

router.get("/user/", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();
        const user = await db.get(
            "SELECT id, username, email, role, is_blocked, created_at as date_joined FROM users WHERE username = ?",
            [req.user.username]
        );

        if (!user) {
            return res.status(404).json({ detail: "Użytkownik nie znaleziony" });
        }

        res.json(user);
    } catch (err) {
        console.error("Błąd pobierania użytkownika:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.get("/activity/", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();

        const comments = await db.all(`
            SELECT c.id, c.game_id as game, c.rating, c.text, c.created_at, g.title as game_title
            FROM comments c
                     JOIN games g ON c.game_id = g.id
            WHERE c.author_username = ?
            ORDER BY c.created_at DESC
        `, [req.user.username]);

        const favorites = await db.all(`
            SELECT f.id, f.game_id, f.created_at, g.title as game_title
            FROM favorites f
                     JOIN games g ON f.game_id = g.id
            WHERE f.username = ?
            ORDER BY f.created_at DESC
        `, [req.user.username]);

        res.json({
            comments: comments || [],
            favorites: favorites || []
        });
    } catch (err) {
        console.error("Błąd pobierania aktywności:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

module.exports = router;