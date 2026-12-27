const { UniqueConstraintError } = require("sequelize");

// Kode PostgreSQL saat data masih dipakai tabel lain.
// PostgreSQL 18 memakai 23001, versi sebelumnya memakai 23503.
const KODE_MASIH_DIPAKAI = ["23001", "23503"];

function notFound(req, res) {
    res.status(404).json({ success: false, message: "Endpoint tidak ditemukan." });
}

// Semua error dari controller dan service berakhir di sini.
// Express mengenali error handler dari jumlah parameternya, yaitu empat.
function errorHandler(error, req, res, next) {
    let status = error.status || 500;
    let message = error.message;

    if (error instanceof UniqueConstraintError) {
        status = 409;
        message = "Data yang sama sudah ada.";
    } else if (KODE_MASIH_DIPAKAI.includes(error.parent?.code)) {
        status = 409;
        message = "Data masih dipakai oleh data lain.";
    } else if (error.type === "entity.parse.failed") {
        message = "Format JSON tidak valid.";
    } else if (status >= 500) {
        // Detail error hanya ditulis di log server, tidak dikirim ke client.
        console.error(error);
        message = "Terjadi kesalahan pada server.";
    }

    res.status(status).json({ success: false, message });
}

module.exports = { notFound, errorHandler };
