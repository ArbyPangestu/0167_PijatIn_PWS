// Dokumentasi OpenAPI 3.0. Fungsi pendek di bawah dipakai agar tidak menulis
// struktur yang sama berulang kali untuk setiap endpoint.
const ref = (nama) => ({ $ref: `#/components/schemas/${nama}` });
const json = (schema) => ({ "application/json": { schema } });

const PESAN_ERROR = {
    400: "Data yang dikirim tidak valid",
    401: "Token tidak ada, tidak valid, atau kedaluwarsa",
    403: "Role tidak memiliki akses",
    404: "Data tidak ditemukan",
    409: "Data bentrok dengan data atau status yang ada",
    429: "Terlalu banyak permintaan",
    500: "Kesalahan pada server"
};

function endpoint({ tag, ringkasan, akses, body, query = [], id = false, status = 200, data, error = [] }) {
    const publik = akses === "Publik";
    const kodeError = [...new Set([...error, ...(publik ? [] : [401]), ...(id ? [400, 404] : []), 429, 500])];

    const hasil = {
        tags: [tag],
        summary: ringkasan,
        description: `Akses: ${akses}`,
        security: publik ? [] : [{ bearerAuth: [] }],
        parameters: [
            ...(id ? [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }] : []),
            ...query
        ],
        responses: {
            [status]: {
                description: "Berhasil",
                content: json({
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        data: data || { type: "object", nullable: true, example: null }
                    }
                })
            }
        }
    };

    for (const kode of kodeError) {
        hasil.responses[kode] = { description: PESAN_ERROR[kode], content: json(ref("Error")) };
    }
    if (body) {
        hasil.requestBody = { required: true, content: json(ref(body)) };
    }
    return hasil;
}

const daftar = (nama) => ({ type: "array", items: ref(nama) });
const q = (name, description, schema = { type: "string" }) => ({ name, in: "query", description, schema });
const pilihan = (...nilai) => ({ type: "string", enum: nilai });

const teks = (example) => ({ type: "string", example });
const angka = (example) => ({ type: "integer", example });
const objek = (properties, required) => ({
    type: "object",
    properties,
    ...(required ? { required } : {})
});

const gender = pilihan("pria", "wanita");
const role = pilihan("admin", "pelanggan");
const statusTerapis = pilihan("aktif", "nonaktif");
const statusJadwal = pilihan("tersedia", "dipesan");
const statusBooking = pilihan("menunggu", "dikonfirmasi", "selesai", "dibatalkan");

const profil = {
    nama: teks("Rina Pelanggan"),
    no_whatsapp: teks("081234567890"),
    alamat: teks("Jl. Lingkar Selatan No. 1, Bantul"),
    link_maps: teks("https://maps.google.com/?q=-7.81,110.32")
};
const akun = { email: teks("rina@example.com"), password: teks("rahasia123") };
const layanan = {
    nama_layanan: teks("Pijat Relaksasi"),
    deskripsi: teks("Pijat ringan seluruh badan"),
    durasi_menit: angka(60),
    tarif: angka(100000)
};
const terapis = { nama: teks("Dewi Lestari"), gender, status: statusTerapis };
const jadwal = {
    therapist_id: angka(1),
    tanggal: { type: "string", format: "date", example: "2027-01-10" },
    jam: teks("16:00")
};
const alamatBooking = { alamat: profil.alamat, link_maps: profil.link_maps };

const schemas = {
    Error: objek({
        success: { type: "boolean", example: false },
        message: teks("Penjelasan kesalahan"),
        errors: {
            type: "array",
            description: "Hanya muncul saat validasi gagal",
            items: objek({ field: teks("email"), message: teks("Format email tidak valid.") })
        }
    }),
    RegisterRequest: objek({ ...profil, ...akun }, ["nama", "email", "password"]),
    LoginRequest: objek(akun, ["email", "password"]),
    RefreshTokenRequest: objek({ refresh_token: teks("tempel_refresh_token_di_sini") }, ["refresh_token"]),
    ProfileRequest: objek(profil),
    UserCreate: objek({ ...profil, ...akun, role }, ["nama", "email", "password", "role"]),
    UserUpdate: objek({ ...profil, ...akun, role }),
    ServiceCreate: objek(layanan, ["nama_layanan", "durasi_menit", "tarif"]),
    ServiceUpdate: objek(layanan),
    TherapistCreate: objek(terapis, ["nama", "gender"]),
    TherapistUpdate: objek(terapis),
    ScheduleCreate: objek(jadwal, ["therapist_id", "tanggal", "jam"]),
    ScheduleUpdate: objek(jadwal),
    BookingCreate: objek(
        { service_id: angka(1), schedule_id: angka(1), ...alamatBooking },
        ["service_id", "schedule_id", "alamat"]
    ),
    BookingUpdate: objek(alamatBooking),
    BookingStatusRequest: objek({ status: pilihan("dikonfirmasi", "selesai", "dibatalkan") }, ["status"]),

    Token: objek({ access_token: teks("eyJhbGciOi..."), refresh_token: teks("9f2c1a...") }),
    LoginResult: objek({
        access_token: teks("eyJhbGciOi..."),
        refresh_token: teks("9f2c1a..."),
        user: objek({ id: angka(2), nama: profil.nama, email: akun.email, role })
    }),
    User: objek({ id: angka(2), ...profil, email: akun.email, role }),
    Service: objek({ id: angka(1), ...layanan }),
    Therapist: objek({ id: angka(1), ...terapis }),
    Schedule: objek({ id: angka(1), ...jadwal, status: statusJadwal, therapist: ref("Therapist") }),
    Booking: objek({
        id: angka(1),
        user_id: angka(2),
        service_id: angka(1),
        schedule_id: angka(1),
        ...alamatBooking,
        status: statusBooking,
        user: objek({ id: angka(2), nama: profil.nama, no_whatsapp: profil.no_whatsapp }),
        service: objek({ id: angka(1), nama_layanan: layanan.nama_layanan, durasi_menit: angka(60), tarif: angka(100000) }),
        schedule: objek({
            id: angka(1),
            tanggal: jadwal.tanggal,
            jam: jadwal.jam,
            therapist: objek({ id: angka(1), nama: terapis.nama, gender })
        })
    })
};

const cari = (keterangan) => q("search", keterangan);
const ADMIN = "Admin";
const PELANGGAN = "Pelanggan";
const SEMUA = "Admin dan Pelanggan";

const paths = {
    "/auth/register": {
        post: endpoint({ tag: "Auth", ringkasan: "Registrasi pelanggan", akses: "Publik", body: "RegisterRequest", status: 201, data: ref("User"), error: [400, 409] })
    },
    "/auth/login": {
        post: endpoint({ tag: "Auth", ringkasan: "Login admin atau pelanggan", akses: "Publik", body: "LoginRequest", data: ref("LoginResult"), error: [400, 401] })
    },
    "/auth/refresh": {
        post: endpoint({ tag: "Auth", ringkasan: "Tukar refresh token dengan pasangan token baru", akses: "Publik", body: "RefreshTokenRequest", data: ref("Token"), error: [400, 401] })
    },
    "/auth/logout": {
        post: endpoint({ tag: "Auth", ringkasan: "Logout dan cabut refresh token", akses: "Publik", body: "RefreshTokenRequest", error: [400] })
    },
    "/profile": {
        get: endpoint({ tag: "Profile", ringkasan: "Lihat profil sendiri", akses: SEMUA, data: ref("User") }),
        put: endpoint({ tag: "Profile", ringkasan: "Ubah profil sendiri", akses: SEMUA, body: "ProfileRequest", data: ref("User"), error: [400] })
    },
    "/users": {
        get: endpoint({ tag: "Users", ringkasan: "Daftar dan cari pengguna", akses: ADMIN, query: [cari("Nama atau email"), q("role", "Filter role", role)], data: daftar("User"), error: [400, 403] }),
        post: endpoint({ tag: "Users", ringkasan: "Tambah pengguna", akses: ADMIN, body: "UserCreate", status: 201, data: ref("User"), error: [400, 403, 409] })
    },
    "/users/{id}": {
        get: endpoint({ tag: "Users", ringkasan: "Detail pengguna", akses: ADMIN, id: true, data: ref("User"), error: [403] }),
        put: endpoint({ tag: "Users", ringkasan: "Ubah pengguna", akses: ADMIN, id: true, body: "UserUpdate", data: ref("User"), error: [403, 409] }),
        delete: endpoint({ tag: "Users", ringkasan: "Hapus pengguna", akses: ADMIN, id: true, error: [403, 409] })
    },
    "/services": {
        get: endpoint({ tag: "Services", ringkasan: "Daftar dan cari layanan", akses: SEMUA, query: [cari("Nama atau deskripsi layanan")], data: daftar("Service"), error: [400] }),
        post: endpoint({ tag: "Services", ringkasan: "Tambah layanan", akses: ADMIN, body: "ServiceCreate", status: 201, data: ref("Service"), error: [400, 403, 409] })
    },
    "/services/{id}": {
        get: endpoint({ tag: "Services", ringkasan: "Detail layanan", akses: SEMUA, id: true, data: ref("Service") }),
        put: endpoint({ tag: "Services", ringkasan: "Ubah layanan", akses: ADMIN, id: true, body: "ServiceUpdate", data: ref("Service"), error: [403, 409] }),
        delete: endpoint({ tag: "Services", ringkasan: "Hapus layanan", akses: ADMIN, id: true, error: [403, 409] })
    },
    "/therapists": {
        get: endpoint({ tag: "Therapists", ringkasan: "Daftar dan cari terapis", akses: ADMIN, query: [cari("Nama terapis"), q("gender", "Filter gender", gender), q("status", "Filter status", statusTerapis)], data: daftar("Therapist"), error: [400, 403] }),
        post: endpoint({ tag: "Therapists", ringkasan: "Tambah terapis", akses: ADMIN, body: "TherapistCreate", status: 201, data: ref("Therapist"), error: [400, 403] })
    },
    "/therapists/{id}": {
        get: endpoint({ tag: "Therapists", ringkasan: "Detail terapis", akses: ADMIN, id: true, data: ref("Therapist"), error: [403] }),
        put: endpoint({ tag: "Therapists", ringkasan: "Ubah terapis", akses: ADMIN, id: true, body: "TherapistUpdate", data: ref("Therapist"), error: [403] }),
        delete: endpoint({ tag: "Therapists", ringkasan: "Hapus terapis", akses: ADMIN, id: true, error: [403, 409] })
    },
    "/schedules": {
        get: endpoint({
            tag: "Schedules",
            ringkasan: "Daftar dan cari jadwal",
            akses: `${SEMUA} (pelanggan hanya melihat jadwal yang bisa dipesan)`,
            query: [
                cari("Nama terapis"),
                q("tanggal", "Format YYYY-MM-DD", { type: "string", format: "date" }),
                q("gender", "Gender terapis", gender),
                q("status", "Filter status, hanya berpengaruh untuk admin", statusJadwal)
            ],
            data: daftar("Schedule"),
            error: [400]
        }),
        post: endpoint({ tag: "Schedules", ringkasan: "Tambah jadwal", akses: ADMIN, body: "ScheduleCreate", status: 201, data: ref("Schedule"), error: [400, 403, 404, 409] })
    },
    "/schedules/{id}": {
        get: endpoint({ tag: "Schedules", ringkasan: "Detail jadwal", akses: SEMUA, id: true, data: ref("Schedule") }),
        put: endpoint({ tag: "Schedules", ringkasan: "Ubah jadwal yang belum dipesan", akses: ADMIN, id: true, body: "ScheduleUpdate", data: ref("Schedule"), error: [403, 409] }),
        delete: endpoint({ tag: "Schedules", ringkasan: "Hapus jadwal yang belum dipesan", akses: ADMIN, id: true, error: [403, 409] })
    },
    "/bookings": {
        get: endpoint({
            tag: "Bookings",
            ringkasan: "Daftar dan cari pesanan",
            akses: `${SEMUA} (pelanggan hanya melihat pesanannya sendiri)`,
            query: [cari("Nama pelanggan, layanan, terapis, atau alamat"), q("status", "Filter status", statusBooking)],
            data: daftar("Booking"),
            error: [400]
        }),
        post: endpoint({ tag: "Bookings", ringkasan: "Buat pesanan", akses: PELANGGAN, body: "BookingCreate", status: 201, data: ref("Booking"), error: [400, 403, 404, 409] })
    },
    "/bookings/{id}": {
        get: endpoint({ tag: "Bookings", ringkasan: "Detail pesanan", akses: SEMUA, id: true, data: ref("Booking") }),
        put: endpoint({ tag: "Bookings", ringkasan: "Ubah alamat saat pesanan masih menunggu", akses: PELANGGAN, id: true, body: "BookingUpdate", data: ref("Booking"), error: [403, 409] }),
        delete: endpoint({ tag: "Bookings", ringkasan: "Hapus pesanan selesai atau dibatalkan", akses: ADMIN, id: true, error: [403, 409] })
    },
    "/bookings/{id}/cancel": {
        patch: endpoint({ tag: "Bookings", ringkasan: "Batalkan pesanan sendiri", akses: PELANGGAN, id: true, data: ref("Booking"), error: [403, 409] })
    },
    "/bookings/{id}/status": {
        patch: endpoint({ tag: "Bookings", ringkasan: "Ubah status pesanan", akses: ADMIN, id: true, body: "BookingStatusRequest", data: ref("Booking"), error: [403, 409] })
    }
};

module.exports = {
    openapi: "3.0.3",
    info: {
        title: "PijatIn API",
        version: "1.0.0",
        description: "REST API pemesanan layanan pijat panggilan. Login lebih dulu, lalu tempel access_token pada tombol Authorize tanpa awalan Bearer."
    },
    servers: [{ url: "/api", description: "Server yang sedang dibuka" }],
    tags: ["Auth", "Profile", "Users", "Services", "Therapists", "Schedules", "Bookings"].map((name) => ({ name })),
    components: {
        securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
        schemas
    },
    paths
};
