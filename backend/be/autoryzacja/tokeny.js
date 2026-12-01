const jwt = require("jsonwebtoken");
const { initDb } = require("./db");

const ACCESS_TOKEN_SECRET = "ACCESS_SECRET_KEY_123";
const REFRESH_TOKEN_SECRET = "REFRESH_SECRET_KEY_456";

function generujAccessToken(user) {
    return jwt.sign({ username: user.username }, ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
}

function generujRefreshToken(user) {
    return jwt.sign({ username: user.username }, REFRESH_TOKEN_SECRET, { expiresIn: "7d" });
}

function weryfikujRefreshToken(token) {
    return jwt.verify(token, REFRESH_TOKEN_SECRET);
}

async function zachowajRefreshToken(token, username) {
    const db = await initDb();
    await db.run("INSERT INTO refresh_tokens(token, username) VALUES(?,?)", [token, username]);
}

async function czyIstniejeRefreshToken(token) {
    const db = await initDb();
    const row = await db.get("SELECT token FROM refresh_tokens WHERE token=?", [token]);
    return !!row;
}

async function usunRefreshToken(token) {
    const db = await initDb();
    await db.run("DELETE FROM refresh_tokens WHERE token=?", [token]);
}

module.exports = {
    generujAccessToken,
    generujRefreshToken,
    weryfikujRefreshToken,
    zachowajRefreshToken,
    czyIstniejeRefreshToken,
    usunRefreshToken
};