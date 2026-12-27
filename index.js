const express = require("express");
const { sequelize } = require("./models");
const { apiLimiter } = require("./middleware/rateLimiter");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Vercel berada di depan aplikasi sebagai proxy. Baris ini membuat
// rate limiter membaca alamat IP pengunjung, bukan IP milik Vercel.
if (process.env.VERCEL) {
    app.set("trust proxy", 1);
}
app.disable("x-powered-by");
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ success: true, message: "PijatIn API", data: { dokumentasi: "/api-docs" } });
});

// Untuk memeriksa apakah server dan database sudah terhubung.
app.get("/health", async (req, res) => {
    try {
        await sequelize.authenticate();
        res.json({ success: true, message: "Server dan database berjalan.", data: null });
    } catch (error) {
        console.error(error);
        res.status(503).json({ success: false, message: "Database tidak terhubung." });
    }
});

app.use(require("./docs/swagger"));
app.use("/api", apiLimiter, require("./routes/api"));

app.use(notFound);
app.use(errorHandler);

// Server lokal hanya menyala saat file ini dijalankan langsung.
// Vercel cukup memakai app yang diekspor.
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server berjalan di http://localhost:${PORT}`);
        console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
    });
}

module.exports = app;
