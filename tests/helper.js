const bcrypt = require("bcrypt");
const request = require("supertest");
const app = require("../index");
const db = require("../models");

const PASSWORD = "password123";

async function kosongkanDatabase() {
    await db.sequelize.query(
        "TRUNCATE users, services, therapists, schedules, bookings, refresh_tokens RESTART IDENTITY CASCADE"
    );
}

async function buatAkun(nama, role) {
    const email = `${nama}@test.com`;
    await db.User.create({ nama, email, role, password: await bcrypt.hash(PASSWORD, 4) });
    const res = await request(app).post("/api/auth/login").send({ email, password: PASSWORD });
    return { id: res.body.data.user.id, email, token: res.body.data.access_token };
}

// Contoh: await kirim("post", "/services", admin.token, { ... })
function kirim(method, url, token, body) {
    const req = request(app)[method](`/api${url}`);
    if (token) req.set("Authorization", `Bearer ${token}`);
    return body ? req.send(body) : req;
}

function tanggalLusa() {
    return new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

module.exports = { app, db, PASSWORD, kosongkanDatabase, buatAkun, kirim, tanggalLusa };
