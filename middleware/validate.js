const { validationResult, matchedData } = require("express-validator");

// Menjalankan aturan validasi, lalu hanya meneruskan field yang terdaftar di aturan.
function validate(aturan) {
    return async (req, res, next) => {
        for (const cek of aturan) {
            await cek.run(req);
        }

        const hasil = validationResult(req);
        if (!hasil.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: "Data yang dikirim tidak valid.",
                errors: hasil.array({ onlyFirstError: true }).map((error) => ({
                    field: error.path,
                    message: error.msg
                }))
            });
        }

        req.dataBody = matchedData(req, { locations: ["body"] });
        req.dataQuery = matchedData(req, { locations: ["query"] });

        if (req.method === "PUT" && Object.keys(req.dataBody).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Tidak ada data yang diubah."
            });
        }
        next();
    };
}

module.exports = validate;
