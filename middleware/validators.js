const { body, query, param } = require("express-validator");

const ID_MAKS = 2147483647;

// Parameter "wajib" bernilai true untuk create dan false untuk update.
const field = (nama, wajib) => (wajib ? body(nama) : body(nama).optional());

const teks = (nama, label, wajib, maks = 255) => field(nama, wajib)
    .isString().withMessage(`${label} wajib diisi.`).bail()
    .trim()
    .isLength({ min: 1, max: maks }).withMessage(`${label} harus 1 sampai ${maks} karakter.`);

const angka = (nama, label, wajib, min, max) => field(nama, wajib)
    .isInt({ min, max }).withMessage(`${label} harus berupa angka ${min} sampai ${max}.`)
    .toInt();

const pilihan = (cek, label, nilai) => cek
    .isIn(nilai).withMessage(`${label} harus salah satu dari: ${nilai.join(", ")}.`);

const email = (wajib) => field("email", wajib)
    .isString().withMessage("Email wajib diisi.").bail()
    .trim().toLowerCase()
    .isEmail().withMessage("Format email tidak valid.");

// bcrypt hanya membaca 72 byte pertama, jadi password dibatasi sampai 72.
const password = (wajib) => field("password", wajib)
    .isString().withMessage("Password wajib diisi.").bail()
    .isByteLength({ min: 8, max: 72 }).withMessage("Password harus 8 sampai 72 karakter.");

const noWhatsapp = body("no_whatsapp").optional()
    .isString().withMessage("Nomor WhatsApp harus berupa teks.").bail()
    .matches(/^(\+62|62|0)8\d{7,12}$/).withMessage("Nomor WhatsApp tidak valid.");

const linkMaps = body("link_maps").optional()
    .isString().withMessage("Link maps harus berupa teks.").bail()
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage("Link maps harus berupa URL yang diawali http atau https.");

const tanggal = (cek) => cek
    .isDate({ format: "YYYY-MM-DD", strictMode: true })
    .withMessage("Tanggal harus valid dengan format YYYY-MM-DD.");

const search = query("search").optional()
    .isString().withMessage("Kata pencarian harus berupa teks.").bail()
    .trim()
    .isLength({ max: 100 }).withMessage("Kata pencarian maksimal 100 karakter.");

const GENDER = ["pria", "wanita"];
const ROLE = ["admin", "pelanggan"];
const STATUS_TERAPIS = ["aktif", "nonaktif"];
const STATUS_JADWAL = ["tersedia", "dipesan"];
const STATUS_BOOKING = ["menunggu", "dikonfirmasi", "selesai", "dibatalkan"];

const id = [
    param("id").isInt({ min: 1, max: ID_MAKS }).withMessage("ID harus berupa angka positif.")
];

const profil = (wajib) => [
    teks("nama", "Nama", wajib),
    noWhatsapp,
    teks("alamat", "Alamat", false, 1000),
    linkMaps
];

const register = [...profil(true), email(true), password(true)];
const login = [
    email(true),
    body("password").isString().withMessage("Password wajib diisi.").bail()
        .notEmpty().withMessage("Password wajib diisi.")
];
const refreshToken = [teks("refresh_token", "Refresh token", true)];
const updateProfile = profil(false);

const user = (wajib) => [
    ...profil(wajib),
    email(wajib),
    password(wajib),
    pilihan(field("role", wajib), "Role", ROLE)
];

const layanan = (wajib) => [
    teks("nama_layanan", "Nama layanan", wajib),
    teks("deskripsi", "Deskripsi", false, 1000),
    angka("durasi_menit", "Durasi", wajib, 15, 120),
    angka("tarif", "Tarif", wajib, 1000, 10000000)
];

const terapis = (wajib) => [
    teks("nama", "Nama terapis", wajib),
    pilihan(field("gender", wajib), "Gender", GENDER),
    pilihan(body("status").optional(), "Status", STATUS_TERAPIS)
];

// Jam sesi berkelipatan 2 jam, misalnya 08:00, 10:00, dan 12:00.
const jadwal = (wajib) => [
    angka("therapist_id", "ID terapis", wajib, 1, ID_MAKS),
    tanggal(field("tanggal", wajib)),
    field("jam", wajib).isString().withMessage("Jam wajib diisi.").bail()
        .matches(/^([01][02468]|2[02]):00$/)
        .withMessage("Jam harus kelipatan 2 jam, misalnya 08:00 atau 10:00.")
];

const createBooking = [
    angka("service_id", "ID layanan", true, 1, ID_MAKS),
    angka("schedule_id", "ID jadwal", true, 1, ID_MAKS),
    teks("alamat", "Alamat", true, 1000),
    linkMaps
];
const updateBooking = [teks("alamat", "Alamat", false, 1000), linkMaps];
const updateStatusBooking = [
    pilihan(body("status"), "Status", ["dikonfirmasi", "selesai", "dibatalkan"])
];

const cariUser = [search, pilihan(query("role").optional(), "Role", ROLE)];
const cariLayanan = [search];
const cariTerapis = [
    search,
    pilihan(query("gender").optional(), "Gender", GENDER),
    pilihan(query("status").optional(), "Status", STATUS_TERAPIS)
];
const cariJadwal = [
    search,
    tanggal(query("tanggal").optional()),
    pilihan(query("gender").optional(), "Gender", GENDER),
    pilihan(query("status").optional(), "Status", STATUS_JADWAL)
];
const cariBooking = [search, pilihan(query("status").optional(), "Status", STATUS_BOOKING)];

module.exports = {
    id, register, login, refreshToken, updateProfile,
    user, layanan, terapis, jadwal,
    createBooking, updateBooking, updateStatusBooking,
    cariUser, cariLayanan, cariTerapis, cariJadwal, cariBooking
};
