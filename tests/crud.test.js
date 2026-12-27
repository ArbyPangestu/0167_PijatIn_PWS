const { db, PASSWORD, kosongkanDatabase, buatAkun, kirim, tanggalLusa } = require("./helper");

let admin;
let pelanggan;

beforeEach(async () => {
    await kosongkanDatabase();
    admin = await buatAkun("admin", "admin");
    pelanggan = await buatAkun("rina", "pelanggan");
});
afterAll(() => db.sequelize.close());

// Alur Create, Read, Search, Update, Delete yang sama untuk empat fitur milik admin.
const fitur = [
    ["/users", { nama: "Doni", email: "doni@test.com", password: PASSWORD, role: "pelanggan" }, "doni", { nama: "Doni Baru" }],
    ["/services", { nama_layanan: "Refleksi", durasi_menit: 60, tarif: 85000 }, "refle", { tarif: 90000 }],
    ["/therapists", { nama: "Siti", gender: "wanita" }, "sit", { status: "nonaktif" }],
    ["/schedules", { therapist_id: 1, tanggal: tanggalLusa(), jam: "10:00" }, "terapis", { jam: "14:00" }]
];

test.each(fitur)("CRUDS %s berjalan lengkap", async (url, data, kataKunci, perubahan) => {
    if (url === "/schedules") {
        await db.Therapist.create({ nama: "Terapis A", gender: "pria" });
    }

    const create = await kirim("post", url, admin.token, data);
    expect(create.status).toBe(201);
    const id = create.body.data.id;

    expect((await kirim("get", url, admin.token)).body.data.map((d) => d.id)).toContain(id);
    expect((await kirim("get", `${url}/${id}`, admin.token)).body.data.id).toBe(id);

    const ketemu = await kirim("get", `${url}?search=${kataKunci}`, admin.token);
    expect(ketemu.body.data.map((d) => d.id)).toEqual([id]);
    const kosong = await kirim("get", `${url}?search=tidakada`, admin.token);
    expect(kosong.body.data).toEqual([]);

    const update = await kirim("put", `${url}/${id}`, admin.token, perubahan);
    expect(update.status).toBe(200);
    expect(update.body.data).toMatchObject(perubahan);
    expect((await kirim("put", `${url}/${id}`, admin.token, {})).status).toBe(400);

    expect((await kirim("delete", `${url}/${id}`, admin.token)).status).toBe(200);
    expect((await kirim("get", `${url}/${id}`, admin.token)).status).toBe(404);
    expect((await kirim("get", `${url}/abc`, admin.token)).status).toBe(400);
});

test.each(fitur)("pelanggan tidak bisa menambah data %s", async (url, data) => {
    expect((await kirim("post", url, pelanggan.token, data)).status).toBe(403);
});

test("password tidak pernah muncul pada data pengguna", async () => {
    const res = await kirim("get", "/users", admin.token);
    expect(JSON.stringify(res.body)).not.toContain("password");
});

test("admin tidak bisa menghapus atau menurunkan role dirinya sendiri", async () => {
    expect((await kirim("delete", `/users/${admin.id}`, admin.token)).status).toBe(409);
    expect((await kirim("put", `/users/${admin.id}`, admin.token, { role: "pelanggan" })).status).toBe(409);
});

test("setelah admin mengganti password, refresh token lama tidak berlaku", async () => {
    const login = await kirim("post", "/auth/login", null, { email: pelanggan.email, password: PASSWORD });
    await kirim("put", `/users/${pelanggan.id}`, admin.token, { password: "passwordbaru" });
    const res = await kirim("post", "/auth/refresh", null, { refresh_token: login.body.data.refresh_token });
    expect(res.status).toBe(401);
});

test("nama layanan ganda dan jadwal bentrok dibalas 409", async () => {
    const layanan = { nama_layanan: "Refleksi", durasi_menit: 60, tarif: 85000 };
    await kirim("post", "/services", admin.token, layanan);
    expect((await kirim("post", "/services", admin.token, layanan)).status).toBe(409);

    await db.Therapist.create({ nama: "Terapis A", gender: "pria" });
    const jadwal = { therapist_id: 1, tanggal: tanggalLusa(), jam: "10:00" };
    await kirim("post", "/schedules", admin.token, jadwal);
    expect((await kirim("post", "/schedules", admin.token, jadwal)).status).toBe(409);
});

test("jadwal menolak jam ganjil, waktu lampau, dan terapis yang tidak ada", async () => {
    await db.Therapist.create({ nama: "Terapis A", gender: "pria" });
    const buat = (data) => kirim("post", "/schedules", admin.token, data);
    expect((await buat({ therapist_id: 1, tanggal: tanggalLusa(), jam: "09:00" })).status).toBe(400);
    expect((await buat({ therapist_id: 1, tanggal: "2027-02-31", jam: "10:00" })).status).toBe(400);
    expect((await buat({ therapist_id: 1, tanggal: "2020-01-01", jam: "10:00" })).status).toBe(400);
    expect((await buat({ therapist_id: 99, tanggal: tanggalLusa(), jam: "10:00" })).status).toBe(404);
});

test("pelanggan hanya melihat jadwal yang bisa dipesan, dengan filter gender dan tanggal", async () => {
    const [pria, wanita, nonaktif] = await db.Therapist.bulkCreate([
        { nama: "Budi", gender: "pria" },
        { nama: "Siti", gender: "wanita" },
        { nama: "Tono", gender: "pria", status: "nonaktif" }
    ]);
    const tanggal = tanggalLusa();
    await db.Schedule.bulkCreate([
        { therapist_id: pria.id, tanggal, jam: "10:00" },
        { therapist_id: pria.id, tanggal, jam: "12:00", status: "dipesan" },
        { therapist_id: pria.id, tanggal: "2020-01-01", jam: "10:00" },
        { therapist_id: wanita.id, tanggal, jam: "10:00" },
        { therapist_id: nonaktif.id, tanggal, jam: "10:00" }
    ]);
    const jumlah = async (token, query = "") =>
        (await kirim("get", `/schedules${query}`, token)).body.data.length;

    expect(await jumlah(admin.token)).toBe(5);
    expect(await jumlah(pelanggan.token)).toBe(2);
    expect(await jumlah(pelanggan.token, "?status=dipesan")).toBe(2);
    expect(await jumlah(pelanggan.token, "?gender=wanita")).toBe(1);
    expect(await jumlah(pelanggan.token, `?tanggal=${tanggal}`)).toBe(2);
    expect(await jumlah(pelanggan.token, "?tanggal=2020-01-01")).toBe(0);
});
