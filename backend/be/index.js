const express = require('express');
const cors = require('cors');
const { initDb } = require('./autoryzacja/db.js');
const sciezkiAutoryzacyjne = require('./sciezki/autoryzacyjne');
const sciezkiChronione = require('./sciezki/chronione');
const sciezkiGry = require('./sciezki/gry');
const sciezkiKomentarze = require('./sciezki/komentarze');
const sciezkiTagi = require('./sciezki/tagi');
const sciezkiDyskusje = require('./sciezki/dyskusje');
const sciezkiPozostale = require('./sciezki/pozostale');
const sciezkiAdmin = require('./sciezki/admin');

const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('statyczne'));

initDb().then(() => {
    app.use("/api/auth", sciezkiAutoryzacyjne);

    app.use("/api", sciezkiChronione);
    app.use("/api", sciezkiGry);
    app.use("/api", sciezkiKomentarze);
    app.use("/api", sciezkiTagi);
    app.use("/api", sciezkiDyskusje);
    app.use("/api", sciezkiPozostale);
    app.use("/api", sciezkiAdmin);

    app.listen(3000, () => console.log("Serwer działa na porcie 3000"));
}).catch(err => {
    console.error("Błąd otwarcia BD:", err);
    process.exit(1);
});