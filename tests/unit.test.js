// Unit test: menguji fungsi satu per satu tanpa database.
const express = require("express");
const request = require("supertest");
const { bolehBerubah } = require("../service/bookingService");
const { sudahLewat } = require("../utils/waktu");
const { hashToken } = require("../utils/token");
const roleMiddleware = require("../middleware/roleMiddleware");
const { buatLimiter } = require("../middleware/rateLimiter");
const { errorHandler } = require("../middleware/errorHandler");

test("perubahan status pesanan hanya mengikuti alur yang benar", () => {
    expect(bolehBerubah("menunggu", "dikonfirmasi")).toBe(true);
    expect(bolehBerubah("dikonfirmasi", "selesai")).toBe(true);
    expect(bolehBerubah("menunggu", "selesai")).toBe(false);
    expect(bolehBerubah("selesai", "dibatalkan")).toBe(false);
    expect(bolehBerubah("dibatalkan", "menunggu")).toBe(false);
});

test("waktu jadwal dibaca sebagai WIB", () => {
    jest.useFakeTimers({ now: new Date("2026-12-28T03:30:00Z") }); // pukul 10:30 WIB
    expect(sudahLewat("2026-12-28", "10:00")).toBe(true);
    expect(sudahLewat("2026-12-28", "12:00")).toBe(false);
    jest.useRealTimers();
});

test("hash token konsisten dan berbeda dari token asli", () => {
    expect(hashToken("abc")).toBe(hashToken("abc"));
    expect(hashToken("abc")).not.toBe("abc");
});

test("roleMiddleware menolak role yang tidak diizinkan", () => {
    const next = jest.fn();
    roleMiddleware("admin")({ user: { role: "admin" } }, {}, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(() => roleMiddleware("admin")({ user: { role: "pelanggan" } }, {}, next)).toThrow("tidak memiliki akses");
});

test("rate limiter membalas 429 setelah batas terlewati", async () => {
    const app = express();
    app.use(buatLimiter(2, 1));
    app.get("/", (req, res) => res.sendStatus(200));

    expect((await request(app).get("/")).status).toBe(200);
    expect((await request(app).get("/")).status).toBe(200);
    expect((await request(app).get("/")).status).toBe(429);
});

test.each(["23001", "23503"])("kode PostgreSQL %s dibalas 409", (code) => {
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    errorHandler({ message: "gagal", parent: { code } }, {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(409);
});
