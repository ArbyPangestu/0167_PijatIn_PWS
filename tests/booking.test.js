const { db, kosongkanDatabase, buatAkun, kirim, tanggalLusa } = require("./helper");

let admin;
let rina;
let doni;
const pesanan = { service_id: 1, schedule_id: 1, alamat: "Jl. Mawar 1" };

beforeEach(async () => {
    await kosongkanDatabase();
    admin = await buatAkun("admin", "admin");
    rina = await buatAkun("rina", "pelanggan");
    doni = await buatAkun("doni", "pelanggan");
    await db.Service.create({ nama_layanan: "Refleksi", durasi_menit: 60, tarif: 85000 });
    await db.Therapist.create({ nama: "Siti", gender: "wanita" });
    await db.Schedule.create({ therapist_id: 1, tanggal: tanggalLusa(), jam: "10:00" });
});
afterAll(() => db.sequelize.close());

const buat = (akun, data = pesanan) => kirim("post", "/bookings", akun.token, data);
const ubahStatus = (status) => kirim("patch", "/bookings/1/status", admin.token, { status });
const statusJadwal = async () => (await db.Schedule.findByPk(1)).status;

test("CRUDS pesanan dari dibuat sampai dihapus", async () => {
    const create = await buat(rina);
    expect(create.status).toBe(201);
    expect(create.body.data).toMatchObject({
        status: "menunggu",
        user: { nama: "rina" },
        service: { nama_layanan: "Refleksi" },
        schedule: { therapist: { nama: "Siti" } }
    });
    expect(await statusJadwal()).toBe("dipesan");

    for (const kata of ["refleksi", "siti", "rina", "mawar"]) {
        expect((await kirim("get", `/bookings?search=${kata}`, admin.token)).body.data).toHaveLength(1);
    }
    expect((await kirim("get", "/bookings?search=tidakada", admin.token)).body.data).toHaveLength(0);
    expect((await kirim("get", "/bookings?status=selesai", admin.token)).body.data).toHaveLength(0);

    const update = await kirim("put", "/bookings/1", rina.token, { alamat: "Jl. Melati 2" });
    expect(update.body.data.alamat).toBe("Jl. Melati 2");

    expect((await kirim("delete", "/bookings/1", admin.token)).status).toBe(409);
    expect((await ubahStatus("dikonfirmasi")).status).toBe(200);
    expect((await kirim("put", "/bookings/1", rina.token, { alamat: "Pindah" })).status).toBe(409);
    expect((await ubahStatus("selesai")).status).toBe(200);
    expect((await ubahStatus("dibatalkan")).status).toBe(409);
    expect((await kirim("delete", "/bookings/1", admin.token)).status).toBe(200);
    expect((await kirim("get", "/bookings/1", admin.token)).status).toBe(404);
});

test("dua pelanggan yang memesan bersamaan, hanya satu yang berhasil", async () => {
    const hasil = await Promise.all([buat(rina), buat(doni)]);
    expect(hasil.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await db.Booking.count()).toBe(1);
});

test("jadwal terbuka lagi setelah pesanan dibatalkan", async () => {
    await buat(rina);
    expect((await kirim("patch", "/bookings/1/cancel", rina.token)).body.data.status).toBe("dibatalkan");
    expect(await statusJadwal()).toBe("tersedia");
    expect((await buat(doni)).status).toBe(201);
});

test("pelanggan tidak bisa melihat atau mengubah pesanan orang lain", async () => {
    await buat(rina);
    expect((await kirim("get", "/bookings", doni.token)).body.data).toEqual([]);
    expect((await kirim("get", "/bookings?search=rina", doni.token)).body.data).toEqual([]);
    expect((await kirim("get", "/bookings/1", doni.token)).status).toBe(404);
    expect((await kirim("put", "/bookings/1", doni.token, { alamat: "X" })).status).toBe(404);
    expect((await kirim("patch", "/bookings/1/cancel", doni.token)).status).toBe(404);
});

test("hak akses pesanan mengikuti role", async () => {
    expect((await buat(admin)).status).toBe(403);
    await buat(rina);
    expect((await kirim("patch", "/bookings/1/status", rina.token, { status: "selesai" })).status).toBe(403);
    expect((await kirim("delete", "/bookings/1", rina.token)).status).toBe(403);
});

test("pesanan ditolak jika layanan atau jadwal tidak ada, atau terapis nonaktif", async () => {
    expect((await buat(rina, { ...pesanan, service_id: 99 })).status).toBe(404);
    expect((await buat(rina, { ...pesanan, schedule_id: 99 })).status).toBe(404);
    await db.Therapist.update({ status: "nonaktif" }, { where: { id: 1 } });
    expect((await buat(rina)).status).toBe(409);
});

test("data yang masih dipakai pesanan tidak bisa dihapus", async () => {
    await buat(rina);
    for (const url of [`/users/${rina.id}`, "/services/1", "/therapists/1", "/schedules/1"]) {
        expect((await kirim("delete", url, admin.token)).status).toBe(409);
    }
    expect((await kirim("put", "/schedules/1", admin.token, { jam: "14:00" })).status).toBe(409);
});
