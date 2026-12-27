const { rateLimit } = require("express-rate-limit");

function buatLimiter(limit, menit, pengaturan = {}) {
    return rateLimit({
        windowMs: menit * 60 * 1000,
        limit,
        standardHeaders: true,
        legacyHeaders: false,
        message: { success: false, message: "Terlalu banyak permintaan, coba lagi nanti." },
        ...pengaturan
    });
}

// Berlaku untuk semua endpoint.
const apiLimiter = buatLimiter(300, 15);

// Hanya menghitung login yang gagal, untuk mencegah orang menebak password.
const loginLimiter = buatLimiter(10, 15, { skipSuccessfulRequests: true });

module.exports = { buatLimiter, apiLimiter, loginLimiter };
