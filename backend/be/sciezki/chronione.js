const express = require("express");
const jwt = require("jsonwebtoken");
const router = express.Router();

const ACCESS_TOKEN_SECRET = "ACCESS_SECRET_KEY_123";

function uwierzytelnijJWT(req, res, next) {
    const auth = req.headers["authorization"];
    if (!auth || !auth.startsWith("Bearer ")) return res.sendStatus(401);

    const token = auth.split(" ")[1];
    jwt.verify(token, ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
}

router.get("/tajny", uwierzytelnijJWT, (req, res) => {
    res.json({ message: ` ${req.user.username}, to jest chroniony endpoint!` });
});

module.exports = router;