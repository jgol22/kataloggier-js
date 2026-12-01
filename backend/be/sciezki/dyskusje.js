const express = require("express");
const jwt = require("jsonwebtoken");
const { initDb } = require('../autoryzacja/db.js');
const { wymagajLogowania, wymagajAdmina } = require('../middleware/authMiddleware.js');

const router = express.Router();

router.get("/discussions/", async (req, res) => {
    try {
        const db = await initDb();
        const { game } = req.query;

        let query = `
            SELECT
                d.*,
                (SELECT COUNT(*) FROM discussion_replies WHERE discussion_id = d.id) as replies_count
            FROM discussions d
        `;

        const params = [];
        if (game) {
            query += " WHERE d.game_id = ?";
            params.push(game);
        }

        query += " ORDER BY d.is_pinned DESC, d.updated_at DESC";

        const discussions = await db.all(query, params);

        const discussionsWithReplies = await Promise.all(
            discussions.map(async (d) => {
                const replies = await db.all(
                    `SELECT dr.*, u.username as author, u.id as author_id
                     FROM discussion_replies dr
                     JOIN users u ON dr.author_username = u.username
                     WHERE dr.discussion_id = ?
                     ORDER BY dr.created_at ASC`,
                    [d.id]
                );

                return {
                    ...d,
                    author: d.author_username,
                    replies_count: d.replies_count || 0,
                    replies: replies
                };
            })
        );

        res.json(discussionsWithReplies);
    } catch (err) {
        console.error("Błąd pobierania dyskusji:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.get("/discussions/:id/", async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const discussion = await db.get(`
      SELECT 
        d.*,
        (SELECT COUNT(*) FROM discussion_replies WHERE discussion_id = d.id) as replies_count
      FROM discussions d
      WHERE d.id = ?
    `, [id]);

        if (!discussion) {
            return res.status(404).json({
                detail: "Dyskusja nie została znaleziona"
            });
        }

        const replies = await db.all(
            `SELECT dr.*, u.username as author, u.id as author_id
             FROM discussion_replies dr
             JOIN users u ON dr.author_username = u.username
             WHERE dr.discussion_id = ?
             ORDER BY dr.created_at ASC`,
            [id]
        );

        res.json({
            ...discussion,
            author: discussion.author_username,
            replies_count: discussion.replies_count || 0,
            replies: replies
        });
    } catch (err) {
        console.error("Błąd pobierania dyskusji:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.post("/discussions/", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();
        const { game, title, content } = req.body;

        if (!game || !title || !content) {
            return res.status(400).json({
                detail: "Brak wymaganych pól (game, title, content)"
            });
        }

        const gameExists = await db.get("SELECT id FROM games WHERE id = ?", [game]);
        if (!gameExists) {
            return res.status(404).json({
                detail: "Gra nie istnieje"
            });
        }

        const result = await db.run(
            `INSERT INTO discussions (game_id, author_username, title, content)
             VALUES (?, ?, ?, ?)`,
            [game, req.user.username, title, content]
        );

        const newDiscussion = await db.get("SELECT * FROM discussions WHERE id = ?", [result.lastID]);

        res.status(201).json({
            ...newDiscussion,
            author: newDiscussion.author_username,
            replies_count: 0,
            replies: []
        });
    } catch (err) {
        console.error("Błąd tworzenia dyskusji:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.patch("/discussions/:id/", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;
        const { title, content, is_pinned } = req.body;

        const discussion = await db.get("SELECT * FROM discussions WHERE id = ?", [id]);

        if (!discussion) {
            return res.status(404).json({
                detail: "Dyskusja nie została znaleziona"
            });
        }

        await db.run(
            `UPDATE discussions
             SET title = COALESCE(?, title),
                 content = COALESCE(?, content),
                 is_pinned = COALESCE(?, is_pinned),
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [title, content, is_pinned, id]
        );

        const updatedDiscussion = await db.get("SELECT * FROM discussions WHERE id = ?", [id]);

        res.json({
            ...updatedDiscussion,
            author: updatedDiscussion.author_username
        });
    } catch (err) {
        console.error("Błąd aktualizacji dyskusji:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.delete("/discussions/:id/", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const discussion = await db.get("SELECT * FROM discussions WHERE id = ?", [id]);

        if (!discussion) {
            return res.status(404).json({
                detail: "Dyskusja nie została znaleziona"
            });
        }

        await db.run("DELETE FROM discussions WHERE id = ?", [id]);

        res.status(204).send();
    } catch (err) {
        console.error("Błąd usuwania dyskusji:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.post("/discussions/:id/reply/", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;
        const { content } = req.body;

        if (!content) {
            return res.status(400).json({
                detail: "Treść odpowiedzi jest wymagana"
            });
        }

        const discussion = await db.get("SELECT id FROM discussions WHERE id = ?", [id]);
        if (!discussion) {
            return res.status(404).json({
                detail: "Dyskusja nie istnieje"
            });
        }

        const result = await db.run(
            `INSERT INTO discussion_replies (discussion_id, author_username, content) 
             VALUES (?, ?, ?)`,
            [id, req.user.username, content]
        );

        await db.run(
            "UPDATE discussions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            [id]
        );

        const newReply = await db.get(
            `SELECT dr.*, u.username as author, u.id as author_id
             FROM discussion_replies dr
             JOIN users u ON dr.author_username = u.username
             WHERE dr.id = ?`,
            [result.lastID]
        );

        res.status(201).json(newReply);
    } catch (err) {
        console.error("Błąd dodawania odpowiedzi:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

router.delete("/discussion-replies/:id/", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const reply = await db.get("SELECT * FROM discussion_replies WHERE id = ?", [id]);

        if (!reply) {
            return res.status(404).json({
                detail: "Odpowiedź nie została znaleziona"
            });
        }

        await db.run("DELETE FROM discussion_replies WHERE id = ?", [id]);

        res.status(204).send();
    } catch (err) {
        console.error("Błąd usuwania odpowiedzi:", err);
        res.status(500).json({ detail: "Błąd serwera" });
    }
});

module.exports = router;