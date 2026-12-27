const crypto = require("crypto");
const jwt = require("jsonwebtoken");

function buatAccessToken(user) {
    return jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES || "1h" }
    );
}

function verifikasiAccessToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
}

// Refresh token hanya teks acak. Yang disimpan di database adalah hash-nya.
function buatRefreshToken() {
    return crypto.randomBytes(48).toString("hex");
}

function hashToken(token) {
    return crypto.createHash("sha256").update(token).digest("hex");
}

module.exports = {
    buatAccessToken,
    verifikasiAccessToken,
    buatRefreshToken,
    hashToken
};
