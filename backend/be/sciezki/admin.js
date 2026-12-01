const express = require("express");
const jwt = require("jsonwebtoken");
const { initDb } = require('../autoryzacja/db.js');
const { wymagajLogowania, wymagajAdmina } = require('../middleware/authMiddleware.js');

const router = express.Router();


router.get("/admin/stats", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();

        const stats = await db.get(`
            SELECT
                    (SELECT COUNT(*) FROM games) as games_count,
                    (SELECT COUNT(*) FROM users) as users_count,
                    (SELECT COUNT(*) FROM comments) as comments_count,
                    (SELECT COUNT(*) FROM game_proposals WHERE status = 'pending') as pending_proposals_count
        `);

        res.json(stats);
    } catch (err) {
        console.error("Błąd pobierania statystyk:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.get("/admin/users", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();

        const { search } = req.query;
        let query = "SELECT id, username, email, role, is_blocked, created_at as date_joined FROM users";
        const params = [];

        if (search) {
            query += " WHERE username LIKE ? OR email LIKE ?";
            params.push(`%${search}%`, `%${search}%`);
        }

        const ordering = req.query.ordering || '-date_joined';
        const orderField = ordering.startsWith('-') ? ordering.substring(1) : ordering;
        const orderDir = ordering.startsWith('-') ? 'DESC' : 'ASC';

        query += ` ORDER BY ${orderField} ${orderDir}`;

        const users = await db.all(query, params);

        res.json(users);
    } catch (err) {
        console.error("Błąd pobierania użytkowników:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.post("/admin/users/:id/toggle_block", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const user = await db.get("SELECT * FROM users WHERE id = ?", [id]);
        if (!user) {
            return res.status(404).json({ detail: "Użytkownik nie znaleziony" });
        }

        if (user.role === 'admin') {
            return res.status(400).json({ detail: "Nie można zablokować administratora" });
        }

        const newStatus = user.is_blocked ? 0 : 1;
        await db.run(
            "UPDATE users SET is_blocked = ? WHERE id = ?",
            [newStatus, id]
        );

        const updatedUser = await db.get(
            "SELECT id, username, email, role, is_blocked, created_at FROM users WHERE id = ?",
            [id]
        );

        res.json({ user: updatedUser });
    } catch (err) {
        console.error("Błąd zmiany statusu użytkownika:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.post("/admin/users/:id/block_user", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const user = await db.get("SELECT * FROM users WHERE id = ?", [id]);
        if (!user) {
            return res.status(404).json({ detail: "Użytkownik nie znaleziony" });
        }
        
        if (user.role === 'admin') {
            return res.status(400).json({
                error: "Nie można zablokować administratora",
                detail: "Nie można zablokować administratora"
            });
        }

        await db.run(
            "UPDATE users SET is_blocked = 1 WHERE id = ?",
            [id]
        );

        res.json({ detail: "Użytkownik zablokowany" });
    } catch (err) {
        console.error("Błąd blokowania użytkownika:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.delete("/admin/users/:id", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const user = await db.get("SELECT * FROM users WHERE id = ?", [id]);
        if (!user) {
            return res.status(404).json({ detail: "Użytkownik nie znaleziony" });
        }

        if (user.role === 'admin') {
            return res.status(400).json({ detail: "Nie można usunąć administratora" });
        }

        await db.run("DELETE FROM users WHERE id = ?", [id]);

        res.json({ detail: "Użytkownik usunięty" });
    } catch (err) {
        console.error("Błąd usuwania użytkownika:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

module.exports = router;