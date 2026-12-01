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

router.get("/proposals/", async (req, res) => {
    try {
        const db = await initDb();
        const { status } = req.query;

        let query = "SELECT * FROM game_proposals";
        const params = [];

        if (status) {
            query += " WHERE status = ?";
            params.push(status);
        }

        query += " ORDER BY created_at DESC";

        const proposals = await db.all(query, params);

        const proposalsWithImages = proposals.map(p => ({
            ...p,
            author: p.author_username,
            image_url: p.image ? `http://localhost:3000/games/${p.image}` : null
        }));

        res.json({
            success: true,
            count: proposalsWithImages.length,
            results: proposalsWithImages,
            proposals: proposalsWithImages
        });
    } catch (err) {
        console.error("Błąd pobierania propozycji:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.post("/proposals/", wymagajLogowania, upload.single('image'), async (req, res) => {
    try {
        const db = await initDb();
        const { title, category, players, play_time, short_description, description } = req.body;

        if (!title || !category || !players || !play_time || !short_description || !description) {
            return res.status(400).json({
                success: false,
                message: "Brak wymaganych pól"
            });
        }

        const validCategories = ['Strategiczna', 'Imprezowa', 'Rodzinna', 'Ekonomiczna', 'Karciana', 'Kooperacyjna'];
        if (!validCategories.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Nieprawidłowa kategoria"
            });
        }

        const imagePath = req.file ? req.file.filename : null;

        const result = await db.run(
            `INSERT INTO game_proposals 
        (title, category, players, play_time, short_description, description, image, author_username) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [title, category, players, play_time, short_description, description, imagePath, req.user.username]
        );

        const newProposal = await db.get("SELECT * FROM game_proposals WHERE id = ?", [result.lastID]);

        res.status(201).json({
            success: true,
            message: "Propozycja gry została dodana pomyślnie",
            proposal: newProposal
        });
    } catch (err) {
        console.error("Błąd dodawania propozycji:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.get("/proposals/:id/", async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const proposal = await db.get("SELECT * FROM game_proposals WHERE id = ?", [id]);

        if (!proposal) {
            return res.status(404).json({
                success: false,
                message: "Propozycja nie została znaleziona"
            });
        }

        const proposalWithImage = {
            ...proposal,
            image_url: proposal.image ? `http://localhost:3000/games/${proposal.image}` : null
        };

        res.json({ success: true, proposal: proposalWithImage });
    } catch (err) {
        console.error("Błąd pobierania propozycji:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.post("/proposals/:id/approve", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const proposal = await db.get("SELECT * FROM game_proposals WHERE id = ?", [id]);

        if (!proposal) {
            return res.status(404).json({
                success: false,
                message: "Propozycja nie została znaleziona"
            });
        }

        if (proposal.status === 'approved') {
            return res.status(400).json({
                success: false,
                message: "Propozycja została już zatwierdzona"
            });
        }

        const gameResult = await db.run(
            `INSERT INTO games 
        (title, category, players, play_time, short_description, description, image, author_username) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                proposal.title, proposal.category, proposal.players, proposal.play_time,
                proposal.short_description, proposal.description, proposal.image, proposal.author_username
            ]
        );

        await db.run(
            "UPDATE game_proposals SET status = 'approved', approved_game_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            [gameResult.lastID, id]
        );

        const game = await db.get("SELECT * FROM games WHERE id = ?", [gameResult.lastID]);

        res.json({
            success: true,
            message: "Propozycja zatwierdzona i gra utworzona",
            game
        });
    } catch (err) {
        console.error("Błąd zatwierdzania propozycji:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.post("/proposals/:id/reject", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const proposal = await db.get("SELECT * FROM game_proposals WHERE id = ?", [id]);

        if (!proposal) {
            return res.status(404).json({
                success: false,
                message: "Propozycja nie została znaleziona"
            });
        }

        await db.run(
            "UPDATE game_proposals SET status = 'rejected', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            [id]
        );

        res.json({
            success: true,
            message: "Propozycja odrzucona"
        });
    } catch (err) {
        console.error("Błąd odrzucania propozycji:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.get("/favorites", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();
        const favorites = await db.all(`
            SELECT f.id, f.game_id, f.created_at, g.title as game_title
            FROM favorites f
                     JOIN games g ON f.game_id = g.id
            WHERE f.username = ?
            ORDER BY f.created_at DESC
        `, [req.user.username]);

        res.json({ success: true, count: favorites.length, results: favorites });
    } catch (err) {
        console.error("Błąd pobierania ulubionych:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.post("/favorites/toggle", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();
        const { game_id } = req.body;

        if (!game_id) {
            return res.status(400).json({
                success: false,
                message: "Brakuje game_id"
            });
        }

        const game = await db.get("SELECT id FROM games WHERE id = ?", [game_id]);
        if (!game) {
            return res.status(404).json({
                success: false,
                message: "Gra nie istnieje"
            });
        }

        const existing = await db.get(
            "SELECT id FROM favorites WHERE username = ? AND game_id = ?",
            [req.user.username, game_id]
        );

        if (existing) {
            await db.run(
                "DELETE FROM favorites WHERE username = ? AND game_id = ?",
                [req.user.username, game_id]
            );

            return res.json({
                success: true,
                message: "Gra usunięta z ulubionych",
                status: "removed"
            });
        } else {
            await db.run(
                "INSERT INTO favorites (username, game_id) VALUES (?, ?)",
                [req.user.username, game_id]
            );

            return res.json({
                success: true,
                message: "Gra dodana do ulubionych",
                status: "added"
            });
        }
    } catch (err) {
        console.error("Błąd przełączania ulubionych:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.post("/favorites/:gameId", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();
        const { gameId } = req.params;

        const game = await db.get("SELECT id FROM games WHERE id = ?", [gameId]);
        if (!game) {
            return res.status(404).json({
                success: false,
                message: "Gra nie istnieje"
            });
        }

        const existing = await db.get(
            "SELECT id FROM favorites WHERE username = ? AND game_id = ?",
            [req.user.username, gameId]
        );

        if (existing) {
            return res.status(400).json({
                success: false,
                message: "Gra jest już w ulubionych"
            });
        }

        await db.run(
            "INSERT INTO favorites (username, game_id) VALUES (?, ?)",
            [req.user.username, gameId]
        );

        res.json({
            success: true,
            message: "Gra dodana do ulubionych"
        });
    } catch (err) {
        console.error("Błąd dodawania do ulubionych:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.delete("/favorites/:gameId", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();
        const { gameId } = req.params;

        const result = await db.run(
            "DELETE FROM favorites WHERE username = ? AND game_id = ?",
            [req.user.username, gameId]
        );

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Gra nie była w ulubionych"
            });
        }

        res.json({
            success: true,
            message: "Gra usunięta z ulubionych"
        });
    } catch (err) {
        console.error("Błąd usuwania z ulubionych:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.post("/reports", wymagajLogowania, async (req, res) => {
    try {
        const db = await initDb();
        const { type, content_id, reason } = req.body;

        if (!type || !content_id || !reason) {
            return res.status(400).json({
                success: false,
                message: "Brak wymaganych pól (type, content_id, reason)"
            });
        }

        const result = await db.run(
            `INSERT INTO reports (type, content_id, reporter_username, reason)
             VALUES (?, ?, ?, ?)`,
            [type, content_id, req.user.username, reason]
        );

        const report = await db.get("SELECT * FROM reports WHERE id = ?", [result.lastID]);

        res.status(201).json({
            success: true,
            message: "Zgłoszenie zostało wysłane",
            report
        });
    } catch (err) {
        console.error("Błąd tworzenia zgłoszenia:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.post("/contact", async (req, res) => {
    try {
        const db = await initDb();
        const { email, topic, message } = req.body;

        if (!email || !topic || !message) {
            return res.status(400).json({
                success: false,
                message: "Brak wymaganych pól (email, topic, message)"
            });
        }

        const result = await db.run(
            "INSERT INTO contact_messages (email, topic, message) VALUES (?, ?, ?)",
            [email, topic, message]
        );

        res.status(201).json({
            success: true,
            message: "Wiadomość wysłana pomyślnie",
            id: result.lastID
        });
    } catch (err) {
        console.error("Błąd wysyłania wiadomości:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.get("/contact", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();

        const messages = await db.all(
            "SELECT * FROM contact_messages ORDER BY created_at DESC"
        );

        res.json(messages);

    } catch (err) {
        console.error("Błąd pobierania wiadomości:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

router.delete("/contact/:id", wymagajAdmina, async (req, res) => {
    try {
        const db = await initDb();
        const { id } = req.params;

        const message = await db.get("SELECT * FROM contact_messages WHERE id = ?", [id]);
        if (!message) {
            return res.status(404).json({
                success: false,
                message: "Wiadomość nie znaleziona"
            });
        }

        await db.run("DELETE FROM contact_messages WHERE id = ?", [id]);

        res.json({
            success: true,
            message: "Wiadomość usunięta"
        });
    } catch (err) {
        console.error("Błąd usuwania wiadomości:", err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});






module.exports = router;