const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { initDb } = require('../autoryzacja/db.js');
const { wymagajLogowania, wymagajAdmina } = require('../middleware/authMiddleware.js');

const router = express.Router();
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'statyczne/games';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'game-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|gif|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Tylko pliki graficzne są dozwolone!'));
    }
});

router.get("/games/", async (req, res) => {
    try {
        const db = await initDb();

        const { search, category, players, ordering = '-created_at' } = req.query;

        let query = `
            SELECT
                g.*,
                COALESCE(AVG(c.rating), 0) as rating,
                COUNT(DISTINCT c.id) as comments_count
            FROM games g
                     LEFT JOIN comments c ON g.id = c.game_id
        `;

        const conditions = [];
        const params = [];

        if (search) {
            conditions.push('(g.title LIKE ? OR g.short_description LIKE ?)');
            params.push(`%${search}%`, `%${search}%`);
        }

        if (category) {
            conditions.push('g.category = ?');
            params.push(category);
        }

        if (players) {
            conditions.push('g.players LIKE ?');
            params.push(`%${players}%`);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' GROUP BY g.id';
        const orderField = ordering.startsWith('-') ? ordering.substring(1) : ordering;
        const orderDir = ordering.startsWith('-') ? 'DESC' : 'ASC';
        query += ` ORDER BY g.${orderField} ${orderDir}`;

        const games = await db.all(query, params);

        const gamesWithRating = games.map(game => ({
            id: game.id,
            title: game.title,
            category: game.category,
            players: game.players,
            play_time: game.play_time,
            short_description: game.short_description,
            description: game.description,
            rating: parseFloat(game.rating).toFixed(1),
            image_url: game.image ? `http://localhost:3000/games/${game.image}` : null,
            author: game.author_username,
            created_at: game.created_at,
            updated_at: game.updated_at,
            comments_count: game.comments_count
        }));

        res.json({
            count: gamesWithRating.length,
            results: gamesWithRating
        });

    } catch (err) {
        console.error("Błąd pobierania gier:", err);
        res.status(500).json({ detail: "Błąd serwera podczas pobierania gier" });
    }
});

router.get("/games/:id/", async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const game = await db.get(`
            SELECT
                g.*,
                COALESCE(AVG(c.rating), 0) as rating,
                COUNT(DISTINCT c.id) as comments_count
            FROM games g
                     LEFT JOIN comments c ON g.id = c.game_id
            WHERE g.id = ?
            GROUP BY g.id
        `, [id]);

        if (!game) {
            return res.status(404).json({ detail: "Gra nie została znaleziona" });
        }

        const comments = await db.all(`
            SELECT
                c.*,
                u.username as author,
                u.id as author_id,
                (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) as likes_count
            FROM comments c
                     JOIN users u ON c.author_username = u.username
            WHERE c.game_id = ?
            ORDER BY c.created_at DESC
        `, [id]);

        const gameWithComments = {
            id: game.id,
            title: game.title,
            category: game.category,
            players: game.players,
            play_time: game.play_time,
            short_description: game.short_description,
            description: game.description,
            rating: parseFloat(game.rating).toFixed(1),
            image_url: game.image ? `http://localhost:3000/games/${game.image}` : null,
            author: game.author_username,
            author_id: game.author_id || null,
            created_at: game.created_at,
            updated_at: game.updated_at,
            comments: comments.map(c => ({
                id: c.id,
                author: c.author,
                author_id: c.author_id,
                rating: c.rating,
                text: c.text,
                likes_count: c.likes_count || 0,
                created_at: c.created_at,
                updated_at: c.updated_at
            }))
        };

        res.json(gameWithComments);
    } catch (err) {
        console.error("Błąd pobierania gry:", err);
        res.status(500).json({ detail: "Błąd serwera podczas pobierania gry" });
    }
});

router.post("/games/", wymagajAdmina, upload.single('image'), async (req, res) => {
    try {
        const db = await initDb();

        const {
            title,
            category,
            players,
            play_time,
            short_description,
            description
        } = req.body;

        if (!title || !category || !players || !play_time || !short_description || !description) {
            return res.status(400).json({
                detail: "Brak wymaganych pól"
            });
        }

        const validCategories = [
            'Strategiczna',
            'Imprezowa',
            'Rodzinna',
            'Ekonomiczna',
            'Karciana',
            'Kooperacyjna'
        ];

        if (!validCategories.includes(category)) {
            return res.status(400).json({
                detail: "Nieprawidłowa kategoria"
            });
        }

        const imagePath = req.file ? req.file.filename : null;

        const result = await db.run(
            `INSERT INTO games
             (title, category, players, play_time, short_description, description, image, author_username)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [title, category, players, play_time, short_description, description, imagePath, req.user.username]
        );

        const newGame = await db.get("SELECT * FROM games WHERE id = ?", [result.lastID]);

        res.status(201).json({
            id: newGame.id,
            title: newGame.title,
            category: newGame.category,
            players: newGame.players,
            play_time: newGame.play_time,
            short_description: newGame.short_description,
            description: newGame.description,
            image_url: newGame.image ? `http://localhost:3000/games/${newGame.image}` : null,
            author: newGame.author_username,
            created_at: newGame.created_at
        });
    } catch (err) {
        console.error("Błąd dodawania gry:", err);
        res.status(500).json({
            detail: "Błąd serwera podczas dodawania gry"
        });
    }
});

router.patch("/games/:id/", wymagajAdmina, upload.single('image'), async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;
        const {
            title,
            category,
            players,
            play_time,
            short_description,
            description
        } = req.body;

        const game = await db.get("SELECT * FROM games WHERE id = ?", [id]);

        if (!game) {
            return res.status(404).json({
                detail: "Gra nie została znaleziona"
            });
        }

        if (category) {
            const validCategories = [
                'Strategiczna',
                'Imprezowa',
                'Rodzinna',
                'Ekonomiczna',
                'Karciana',
                'Kooperacyjna'
            ];

            if (!validCategories.includes(category)) {
                return res.status(400).json({
                    detail: "Nieprawidłowa kategoria"
                });
            }
        }

        const imagePath = req.file ? req.file.filename : game.image;

        await db.run(
            `UPDATE games
             SET title = COALESCE(?, title),
                 category = COALESCE(?, category),
                 players = COALESCE(?, players),
                 play_time = COALESCE(?, play_time),
                 short_description = COALESCE(?, short_description),
                 description = COALESCE(?, description),
                 image = COALESCE(?, image),
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [title, category, players, play_time, short_description, description, imagePath, id]
        );

        const updatedGame = await db.get("SELECT * FROM games WHERE id = ?", [id]);

        res.json({
            id: updatedGame.id,
            title: updatedGame.title,
            category: updatedGame.category,
            players: updatedGame.players,
            play_time: updatedGame.play_time,
            short_description: updatedGame.short_description,
            description: updatedGame.description,
            image_url: updatedGame.image ? `http://localhost:3000/games/${updatedGame.image}` : null,
            author: updatedGame.author_username,
            updated_at: updatedGame.updated_at
        });
    } catch (err) {
        console.error("Błąd aktualizacji gry:", err);
        res.status(500).json({
            detail: "Błąd serwera podczas aktualizacji gry"
        });
    }
});

router.delete("/games/:id/", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const game = await db.get("SELECT * FROM games WHERE id = ?", [id]);

        if (!game) {
            return res.status(404).json({
                detail: "Gra nie została znaleziona"
            });
        }


        await db.run("DELETE FROM games WHERE id = ?", [id]);

        res.status(204).send();
    } catch (err) {
        console.error("Błąd usuwania gry:", err);
        res.status(500).json({
            detail: "Błąd serwera podczas usuwania gry"
        });
    }
});

module.exports = router;