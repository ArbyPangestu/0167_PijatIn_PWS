const HttpError = require("../utils/httpError");
const { verifikasiAccessToken } = require("../utils/token");
const userRepository = require("../repository/userRepository");

// Format header: Authorization: Bearer <access_token>
async function authMiddleware(req, res, next) {
    const [jenis, token] = (req.headers.authorization || "").split(" ");
    if (jenis !== "Bearer" || !token) {
        throw new HttpError(401, "Token tidak ditemukan. Silakan login terlebih dahulu.");
    }

    let isiToken;
    try {
        isiToken = verifikasiAccessToken(token);
    } catch (error) {
        throw new HttpError(401, "Token tidak valid atau telah kedaluwarsa.");
    }

    // Data user dibaca dari database agar role yang dipakai selalu yang terbaru.
    const user = await userRepository.findById(isiToken.id);
    if (!user) {
        throw new HttpError(401, "Akun sudah tidak tersedia.");
    }

    req.user = user;
    next();
}

module.exports = authMiddleware;
