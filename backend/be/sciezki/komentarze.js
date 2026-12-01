const express = require("express");
const { initDb } = require('../autoryzacja/db.js');
const { wymagajLogowania, wymagajAdmina } = require('../middleware/authMiddleware.js');

const router = express.Router();

router.get("/comments", async (req, res) => {
    try {
        const db = await initDb();
        const { game_id, search, ordering } = req.query;

        let query = `
            SELECT
                c.*,
                g.title as game_title,
                (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) as likes_count
            FROM comments c
                     LEFT JOIN games g ON c.game_id = g.id
        `;

        const conditions = [];
        const params = [];

        if (game_id) {
            conditions.push("c.game_id = ?");
            params.push(game_id);
        }

        if (search) {
            conditions.push("(c.author_username LIKE ? OR c.text LIKE ? OR g.title LIKE ?)");
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        if (conditions.length > 0) {
            query += " WHERE " + conditions.join(" AND ");
        }

        if (ordering) {
            const orderField = ordering.startsWith('-') ? ordering.substring(1) : ordering;
            const orderDir = ordering.startsWith('-') ? 'DESC' : 'ASC';
            const fieldMap = {
                'created_at': 'c.created_at',
                'rating': 'c.rating'
            };

            const sqlField = fieldMap[orderField] || 'c.created_at';
            query += ` ORDER BY ${sqlField} ${orderDir}`;
        } else {
            query += " ORDER BY c.created_at DESC";
        }

        const comments = await db.all(query, params);

        res.json({
            success: true,
            count: comments.length,
            results: comments,
            comments: comments
        });
    } catch (err) {
        console.error("Błąd pobierania komentarzy:", err);
        res.status(500).json({
            success: false,
            message: "Błąd serwera"
        });
    }
});

router.get("/comments/:id", async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const comment = await db.get(`
            SELECT
                c.*,
                g.title as game_title,
                (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) as likes_count
            FROM comments c
                     LEFT JOIN games g ON c.game_id = g.id
            WHERE c.id = ?
        `, [id]);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Komentarz nie został znaleziony"
            });
        }

        res.json({ success: true, comment });
    } catch (err) {
        console.error("Błąd pobierania komentarza:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.post("/comments", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();
        const { game_id, game, rating, text } = req.body;
        const gameId = game_id || game;

        if (!gameId || !rating || !text) {
            return res.status(400).json({
                success: false,
                message: "Brak wymaganych pól (game_id lub game, rating, text)"
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: "Ocena musi być w zakresie 1-5"
            });
        }

        const gameExists = await db.get("SELECT id FROM games WHERE id = ?", [gameId]);
        if (!gameExists) {
            return res.status(404).json({
                success: false,
                message: "Gra nie istnieje"
            });
        }

        const existing = await db.get(
            "SELECT id FROM comments WHERE game_id = ? AND author_username = ?",
            [gameId, req.user.username]
        );

        if (existing) {
            return res.status(400).json({
                success: false,
                message: "Już skomentowałeś tę grę."
            });
        }

        const result = await db.run(
            `INSERT INTO comments (game_id, author_username, rating, text)
             VALUES (?, ?, ?, ?)`,
            [gameId, req.user.username, rating, text]
        );

        const newComment = await db.get(`
            SELECT c.*, g.title as game_title
            FROM comments c
                     LEFT JOIN games g ON c.game_id = g.id
            WHERE c.id = ?
        `, [result.lastID]);

        res.status(201).json({
            success: true,
            message: "Komentarz dodany pomyślnie",
            comment: newComment
        });
    } catch (err) {
        console.error("Błąd dodawania komentarza:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.put("/comments/:id", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;
        const { rating, text } = req.body;

        const comment = await db.get("SELECT * FROM comments WHERE id = ?", [id]);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Komentarz nie został znaleziony"
            });
        }

        if (comment.author_username !== req.user.username) {
            return res.status(403).json({
                success: false,
                message: "Nie masz uprawnień do edycji tego komentarza"
            });
        }

        if (rating && (rating < 1 || rating > 5)) {
            return res.status(400).json({
                success: false,
                message: "Ocena musi być w zakresie 1-5"
            });
        }

        await db.run(
            `UPDATE comments
             SET rating = COALESCE(?, rating),
                 text = COALESCE(?, text),
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [rating, text, id]
        );

        const updatedComment = await db.get(`
            SELECT c.*, g.title as game_title
            FROM comments c
                     LEFT JOIN games g ON c.game_id = g.id
            WHERE c.id = ?
        `, [id]);

        res.json({
            success: true,
            message: "Komentarz zaktualizowany",
            comment: updatedComment
        });
    } catch (err) {
        console.error("Błąd aktualizacji komentarza:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.delete("/comments/:id", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const comment = await db.get("SELECT * FROM comments WHERE id = ?", [id]);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Komentarz nie został znaleziony"
            });
        }

        const user = await db.get("SELECT role FROM users WHERE username = ?", [req.user.username]);


        await db.run("DELETE FROM comments WHERE id = ?", [id]);

        res.json({
            success: true,
            message: "Komentarz usunięty pomyślnie"
        });
    } catch (err) {
        console.error("Błąd usuwania komentarza:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.post("/comments/:id/like", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const comment = await db.get("SELECT id FROM comments WHERE id = ?", [id]);
        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Komentarz nie istnieje"
            });
        }

        const existing = await db.get(
            "SELECT id FROM comment_likes WHERE comment_id = ? AND username = ?",
            [id, req.user.username]
        );

        if (existing) {
            await db.run(
                "DELETE FROM comment_likes WHERE comment_id = ? AND username = ?",
                [id, req.user.username]
            );
            var action = 'unliked';
        } else {
            await db.run(
                "INSERT INTO comment_likes (comment_id, username) VALUES (?, ?)",
                [id, req.user.username]
            );
            var action = 'liked';
        }

        const likesCount = await db.get(
            "SELECT COUNT(*) as count FROM comment_likes WHERE comment_id = ?",
            [id]
        );

        res.json({
            success: true,
            message: action === 'liked' ? "Komentarz polubiony" : "Polubienie usunięte",
            likes_count: likesCount.count,
            status: action
        });
    } catch (err) {
        console.error("Błąd przełączania lika:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.delete("/comments/:id/like", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const result = await db.run(
            "DELETE FROM comment_likes WHERE comment_id = ? AND username = ?",
            [id, req.user.username]
        );

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Nie polubiłeś tego komentarza"
            });
        }

        const likesCount = await db.get(
            "SELECT COUNT(*) as count FROM comment_likes WHERE comment_id = ?",
            [id]
        );

        res.json({
            success: true,
            message: "Polubienie usunięte",
            likes_count: likesCount.count
        });
    } catch (err) {
        console.error("Błąd usuwania polubienia:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

module.exports = router;