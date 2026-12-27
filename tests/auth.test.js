const request = require("supertest");
const { app, db, PASSWORD, kosongkanDatabase, buatAkun, kirim } = require("./helper");

beforeEach(kosongkanDatabase);
afterAll(() => db.sequelize.close());

const dataBaru = { nama: "Rina", email: "rina@test.com", password: PASSWORD };

test("register menyimpan password sebagai hash dan tidak menampilkannya", async () => {
    const res = await kirim("post", "/auth/register", null, dataBaru);
    expect(res.status).toBe(201);
    expect(res.body.data.password).toBeUndefined();

    const user = await db.User.scope("withPassword").findOne({ where: { email: dataBaru.email } });
    expect(user.password).toMatch(/^\$2b\$/);
});

test("register tidak bisa dipakai untuk menjadi admin", async () => {
    const res = await kirim("post", "/auth/register", null, { ...dataBaru, role: "admin" });
    expect(res.body.data.role).toBe("pelanggan");
});

test("register menolak data tidak valid dan email ganda", async () => {
    const salah = await kirim("post", "/auth/register", null, { nama: "", email: "bukan-email", password: "123" });
    expect(salah.status).toBe(400);
    expect(salah.body.errors.map((e) => e.field)).toEqual(["nama", "email", "password"]);

    await kirim("post", "/auth/register", null, dataBaru);
    const ganda = await kirim("post", "/auth/register", null, { ...dataBaru, email: "RINA@test.com" });
    expect(ganda.status).toBe(409);
});

test("login gagal jika password salah", async () => {
    await kirim("post", "/auth/register", null, dataBaru);
    const res = await kirim("post", "/auth/login", null, { email: dataBaru.email, password: "salah-sekali" });
    expect(res.status).toBe(401);
});

test("endpoint terlindungi menolak token kosong dan token palsu", async () => {
    expect((await kirim("get", "/profile")).status).toBe(401);
    expect((await kirim("get", "/profile", "token.palsu.sekali")).status).toBe(401);
});

test("refresh token hanya bisa dipakai satu kali dan mati setelah logout", async () => {
    await kirim("post", "/auth/register", null, dataBaru);
    const login = await kirim("post", "/auth/login", null, dataBaru);
    const lama = login.body.data.refresh_token;

    const refresh = await kirim("post", "/auth/refresh", null, { refresh_token: lama });
    expect(refresh.status).toBe(200);
    expect((await kirim("get", "/profile", refresh.body.data.access_token)).status).toBe(200);
    expect((await kirim("post", "/auth/refresh", null, { refresh_token: lama })).status).toBe(401);

    const baru = refresh.body.data.refresh_token;
    expect((await kirim("post", "/auth/logout", null, { refresh_token: baru })).status).toBe(200);
    expect((await kirim("post", "/auth/refresh", null, { refresh_token: baru })).status).toBe(401);
});

test("refresh token yang kedaluwarsa ditolak", async () => {
    await kirim("post", "/auth/register", null, dataBaru);
    const login = await kirim("post", "/auth/login", null, dataBaru);
    await db.RefreshToken.update({ expires_at: new Date(0) }, { where: {} });
    const res = await kirim("post", "/auth/refresh", null, { refresh_token: login.body.data.refresh_token });
    expect(res.status).toBe(401);
});

test("pelanggan dapat mengubah profil, tetapi tidak role-nya", async () => {
    const rina = await buatAkun("rina", "pelanggan");
    const res = await kirim("put", "/profile", rina.token, { alamat: "Bantul", role: "admin" });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ alamat: "Bantul", role: "pelanggan" });
});

test("JSON rusak dibalas 400, request tanpa body juga 400, alamat salah 404", async () => {
    const rusak = await request(app).post("/api/auth/login").set("Content-Type", "application/json").send("{rusak");
    expect(rusak.status).toBe(400);
    expect((await request(app).post("/api/auth/login")).status).toBe(400);
    expect((await request(app).get("/tidak-ada")).status).toBe(404);
});
