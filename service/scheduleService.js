const HttpError = require("../utils/httpError");
const { hariIniWib, sudahLewat } = require("../utils/waktu");
const scheduleRepository = require("../repository/scheduleRepository");
const therapistRepository = require("../repository/therapistRepository");

function bisaDipesan(jadwal) {
    return jadwal.status === "tersedia"
        && jadwal.therapist.status === "aktif"
        && !sudahLewat(jadwal.tanggal, jadwal.jam);
}

async function pastikanTerapisAda(id) {
    const terapis = await therapistRepository.findById(id);
    if (!terapis) {
        throw new HttpError(404, "Terapis tidak ditemukan.");
    }
}

// Admin melihat semua jadwal. Pelanggan hanya melihat jadwal yang bisa dipesan.
async function getAll(filter, user) {
    if (user.role === "admin") {
        return scheduleRepository.findAll(filter);
    }

    const jadwal = await scheduleRepository.findAll({
        ...filter,
        status: "tersedia",
        statusTerapis: "aktif",
        dariTanggal: hariIniWib()
    });
    return jadwal.filter(bisaDipesan);
}

async function getById(id, user) {
    const jadwal = await scheduleRepository.findById(id);
    if (!jadwal || (user.role !== "admin" && !bisaDipesan(jadwal))) {
        throw new HttpError(404, "Jadwal tidak ditemukan.");
    }
    return jadwal;
}

async function create(data) {
    await pastikanTerapisAda(data.therapist_id);
    if (sudahLewat(data.tanggal, data.jam)) {
        throw new HttpError(400, "Jadwal tidak boleh berada di waktu yang sudah lewat.");
    }
    return scheduleRepository.create(data);
}

async function update(id, data, user) {
    const jadwal = await getById(id, user);
    if (data.therapist_id) {
        await pastikanTerapisAda(data.therapist_id);
    }
    if (sudahLewat(data.tanggal || jadwal.tanggal, data.jam || jadwal.jam)) {
        throw new HttpError(400, "Jadwal tidak boleh berada di waktu yang sudah lewat.");
    }

    const jumlah = await scheduleRepository.updateJikaTersedia(id, data);
    if (jumlah === 0) {
        throw new HttpError(409, "Jadwal yang sudah dipesan tidak dapat diubah.");
    }
    return getById(id, user);
}

async function remove(id, user) {
    await getById(id, user);
    const jumlah = await scheduleRepository.removeJikaTersedia(id);
    if (jumlah === 0) {
        throw new HttpError(409, "Jadwal yang sudah dipesan tidak dapat dihapus.");
    }
}

module.exports = { getAll, getById, create, update, remove };
