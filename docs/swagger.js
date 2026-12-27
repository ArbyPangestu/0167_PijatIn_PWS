const express = require("express");
const openapi = require("./openapi");

const router = express.Router();
const CDN = "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.36.0";

router.get("/openapi.json", (req, res) => {
    res.json(openapi);
});

// Aset Swagger UI diambil dari CDN agar tetap tampil saat di-deploy ke Vercel.
router.get("/api-docs", (req, res) => {
    res.type("html").send(`<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>PijatIn API - Swagger UI</title>
    <link rel="stylesheet" href="${CDN}/swagger-ui.css">
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="${CDN}/swagger-ui-bundle.js"></script>
    <script>
        SwaggerUIBundle({
            url: "/openapi.json",
            dom_id: "#swagger-ui",
            persistAuthorization: true,
            validatorUrl: null
        });
    </script>
</body>
</html>`);
});

module.exports = router;
