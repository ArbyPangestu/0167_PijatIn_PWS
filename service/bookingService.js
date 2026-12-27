const { sequelize } = require("../models");
const HttpError = require("../utils/httpError");
const { sudahLewat } = require("../utils/waktu");
const bookingRepository = require("../repository/bookingRepository");
const scheduleRepository = require("../repository/scheduleRepository");
const serviceRepository = require("../repository/serviceRepository");
const therapistRepository = require("../repository/therapistRepository");

// Status apa saja yang boleh dituju dari setiap status.
const PERUBAHAN_STATUS = {
    menunggu: ["dikonfirmasi", "dibatalkan"],
    dikonfirmasi: ["selesai", "dibatalkan"],
    selesai: [],
    dibatalkan: []
};

function bolehBerubah(statusLama, statusBaru) {
    return PERUBAHAN_STATUS[statusLama].includes(statusBaru);
}

// Pelanggan hanya boleh mengakses pesanannya sendiri.
function pastikanBolehAkses(booking, user) {
    if (!booking || (user.role !== "admin" && booking.user_id !== user.id)) {
        throw new HttpError(404, "Pesanan tidak ditemukan.");
    }
}

function getAll(filter, user) {
    if (user.role === "admin") {
        return bookingRepository.findAll(filter);
    }
    return bookingRepository.findAll({ ...filter, user_id: user.id });
}

async function getById(id, user) {
    const booking = await bookingRepository.findById(id);
    pastikanBolehAkses(booking, user);
    return booking;
}

// Membuat pesanan dan mengubah status jadwal harus berhasil dua-duanya,
// atau batal dua-duanya. Karena itu dipakai transaction.
async function create(data, user) {
    const layanan = await serviceRepository.findById(data.service_id);
    if (!layanan) {
        throw new HttpError(404, "Layanan tidak ditemukan.");
    }

    const bookingId = await sequelize.transaction(async (transaction) => {
        const jadwal = await scheduleRepository.findByIdForUpdate(data.schedule_id, transaction);
        if (!jadwal) {
            throw new HttpError(404, "Jadwal tidak ditemukan.");
        }

        const terapis = await therapistRepository.findById(jadwal.therapist_id, transaction);
        if (jadwal.status !== "tersedia" || terapis.status !== "aktif"
            || sudahLewat(jadwal.tanggal, jadwal.jam)) {
            throw new HttpError(409, "Jadwal sudah tidak tersedia.");
        }

        const booking = await bookingRepository.create({ ...data, user_id: user.id }, transaction);
        await scheduleRepository.updateStatus(jadwal.id, "dipesan", transaction);
        return booking.id;
    });

    return bookingRepository.findById(bookingId);
}

async function updateAlamat(id, data, user) {
    await sequelize.transaction(async (transaction) => {
        const booking = await bookingRepository.findByIdForUpdate(id, transaction);
        pastikanBolehAkses(booking, user);
        if (booking.status !== "menunggu") {
            throw new HttpError(409, "Alamat hanya dapat diubah saat pesanan masih menunggu.");
        }
        await bookingRepository.update(booking, data, transaction);
    });
    return bookingRepository.findById(id);
}

async function updateStatus(id, statusBaru, user) {
    await sequelize.transaction(async (transaction) => {
        const booking = await bookingRepository.findByIdForUpdate(id, transaction);
        pastikanBolehAkses(booking, user);

        if (!bolehBerubah(booking.status, statusBaru)) {
            throw new HttpError(409, `Status ${booking.status} tidak dapat diubah menjadi ${statusBaru}.`);
        }

        await bookingRepository.update(booking, { status: statusBaru }, transaction);
        // Jadwal dibuka lagi supaya bisa dipesan orang lain.
        if (statusBaru === "dibatalkan") {
            await scheduleRepository.updateStatus(booking.schedule_id, "tersedia", transaction);
        }
    });
    return bookingRepository.findById(id);
}

function cancel(id, user) {
    return updateStatus(id, "dibatalkan", user);
}

async function remove(id, user) {
    await sequelize.transaction(async (transaction) => {
        const booking = await bookingRepository.findByIdForUpdate(id, transaction);
        pastikanBolehAkses(booking, user);
        if (!["selesai", "dibatalkan"].includes(booking.status)) {
            throw new HttpError(409, "Hanya pesanan selesai atau dibatalkan yang dapat dihapus.");
        }
        await bookingRepository.remove(booking, transaction);
    });
}

module.exports = {
    bolehBerubah,
    getAll,
    getById,
    create,
    updateAlamat,
    updateStatus,
    cancel,
    remove
};
