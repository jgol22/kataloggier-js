const express = require("express");
const { initDb } = require('../autoryzacja/db.js');
const { wymagajLogowania, wymagajAdmina } = require('../middleware/authMiddleware.js');

const router = express.Router();


function generateSlug(text) {
    return text
        .toLowerCase()
        .replace(/ą/g, 'a').replace(/ć/g, 'c').replace(/ę/g, 'e')
        .replace(/ł/g, 'l').replace(/ń/g, 'n').replace(/ó/g, 'o')
        .replace(/ś/g, 's').replace(/ź/g, 'z').replace(/ż/g, 'z')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

router.get("/tags", async (req, res) => {
    try {
        const db = await initDb();
        const tags = await db.all(`
      SELECT 
        t.*,
        COUNT(gt.game_id) as games_count
      FROM tags t
      LEFT JOIN game_tags gt ON t.id = gt.tag_id
      GROUP BY t.id
      ORDER BY t.name ASC
    `);

        res.json({
            success: true,
            count: tags.length,
            tags
        });
    } catch (err) {
        console.error("Błąd pobierania tagów:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.get("/tags/:id", async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const tag = await db.get("SELECT * FROM tags WHERE id = ? OR slug = ?", [id, id]);

        if (!tag) {
            return res.status(404).json({
                success: false,
                message: "Tag nie został znaleziony"
            });
        }

        const games = await db.all(`
      SELECT g.* 
      FROM games g
      INNER JOIN game_tags gt ON g.id = gt.game_id
      WHERE gt.tag_id = ?
    `, [id]);

        res.json({
            success: true,
            tag: { ...tag, games }
        });
    } catch (err) {
        console.error("Błąd pobierania tagu:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.post("/tags", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Nazwa tagu jest wymagana"
            });
        }

        const slug = generateSlug(name);

        const existing = await db.get(
            "SELECT id FROM tags WHERE name = ? OR slug = ?",
            [name, slug]
        );

        if (existing) {
            return res.status(400).json({
                success: false,
                message: "Tag o tej nazwie już istnieje"
            });
        }

        const result = await db.run(
            "INSERT INTO tags (name, slug, description) VALUES (?, ?, ?)",
            [name, slug, description || '']
        );

        const newTag = await db.get("SELECT * FROM tags WHERE id = ?", [result.lastID]);

        res.status(201).json({
            success: true,
            message: "Tag dodany pomyślnie",
            tag: newTag
        });
    } catch (err) {
        console.error("Błąd dodawania tagu:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.put("/tags/:id", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;
        const { name, description } = req.body;

        const tag = await db.get("SELECT * FROM tags WHERE id = ? OR slug = ?", [id, id]);

        if (!tag) {
            return res.status(404).json({
                success: false,
                message: "Tag nie został znaleziony"
            });
        }

        let slug = tag.slug;
        if (name) {
            slug = generateSlug(name);

            const existing = await db.get(
                "SELECT id FROM tags WHERE slug = ? AND id != ?",
                [slug, id]
            );

            if (existing) {
                return res.status(400).json({
                    success: false,
                    message: "Tag o tej nazwie już istnieje"
                });
            }
        }

        await db.run(
            `UPDATE tags 
       SET name = COALESCE(?, name),
           slug = ?,
           description = COALESCE(?, description)
       WHERE id = ?`,
            [name, slug, description, id]
        );

        const updatedTag = await db.get("SELECT * FROM tags WHERE id = ?", [id]);

        res.json({
            success: true,
            message: "Tag zaktualizowany",
            tag: updatedTag
        });
    } catch (err) {
        console.error("Błąd aktualizacji tagu:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.delete("/tags/:id", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const tag = await db.get("SELECT * FROM tags WHERE id = ? OR slug = ?", [id, id]);

        if (!tag) {
            return res.status(404).json({
                success: false,
                message: "Tag nie został znaleziony"
            });
        }

        await db.run("DELETE FROM tags WHERE id = ?", [id]);

        res.json({
            success: true,
            message: "Tag usunięty pomyślnie"
        });
    } catch (err) {
        console.error("Błąd usuwania tagu:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.post("/games/:gameId/tags/:tagId", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { gameId, tagId } = req.params;

        const game = await db.get("SELECT id FROM games WHERE id = ?", [gameId]);
        const tag = await db.get("SELECT * FROM tags WHERE id = ? OR slug = ?", [id, id]);

        if (!game) {
            return res.status(404).json({
                success: false,
                message: "Gra nie istnieje"
            });
        }

        if (!tag) {
            return res.status(404).json({
                success: false,
                message: "Tag nie istnieje"
            });
        }

        const existing = await db.get(
            "SELECT id FROM game_tags WHERE game_id = ? AND tag_id = ?",
            [gameId, tagId]
        );

        if (existing) {
            return res.status(400).json({
                success: false,
                message: "Tag jest już przypisany do tej gry"
            });
        }

        await db.run(
            "INSERT INTO game_tags (game_id, tag_id, added_by_username) VALUES (?, ?, ?)",
            [gameId, tagId, req.user.username]
        );

        res.json({
            success: true,
            message: "Tag przypisany do gry"
        });
    } catch (err) {
        console.error("Błąd przypisywania tagu:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.delete("/games/:gameId/tags/:tagId", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { gameId, tagId } = req.params;

        const result = await db.run(
            "DELETE FROM game_tags WHERE game_id = ? AND tag_id = ?",
            [gameId, tagId]
        );

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Tag nie jest przypisany do tej gry"
            });
        }

        res.json({
            success: true,
            message: "Tag usunięty z gry"
        });
    } catch (err) {
        console.error("Błąd usuwania tagu z gry:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.get("/games/:gameId/tags", async (req, res) => {
    try {
        const db = await initDb();
        const { gameId } = req.params;

        const tags = await db.all(`
      SELECT t.*, gt.added_by_username, gt.created_at as assigned_at
      FROM tags t
      INNER JOIN game_tags gt ON t.id = gt.tag_id
      WHERE gt.game_id = ?
      ORDER BY t.name ASC
    `, [gameId]);

        res.json({
            success: true,
            count: tags.length,
            tags
        });
    } catch (err) {
        console.error("Błąd pobierania tagów gry:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

module.exports = router;