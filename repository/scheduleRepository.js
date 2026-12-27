const { Op } = require("sequelize");
const { Schedule, Therapist } = require("../models");

const denganTerapis = {
    model: Therapist,
    as: "therapist",
    attributes: ["id", "nama", "gender", "status"]
};

function findAll({ search, tanggal, gender, status, dariTanggal, statusTerapis }) {
    const where = {};
    if (tanggal) where.tanggal = tanggal;
    if (status) where.status = status;
    if (dariTanggal) {
        where[Op.and] = [{ tanggal: { [Op.gte]: dariTanggal } }];
    }

    const whereTerapis = {};
    if (search) whereTerapis.nama = { [Op.iLike]: `%${search}%` };
    if (gender) whereTerapis.gender = gender;
    if (statusTerapis) whereTerapis.status = statusTerapis;

    return Schedule.findAll({
        where,
        include: [{ ...denganTerapis, where: whereTerapis }],
        order: [["tanggal", "ASC"], ["jam", "ASC"], ["id", "ASC"]]
    });
}

function findById(id) {
    return Schedule.findByPk(id, { include: [denganTerapis] });
}

// Baris dikunci sampai transaksi selesai, agar tidak dipesan dua orang sekaligus.
function findByIdForUpdate(id, transaction) {
    return Schedule.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
}

async function create(data) {
    const schedule = await Schedule.create(data);
    return findById(schedule.id);
}

// Hanya mengubah jadwal yang belum dipesan. Mengembalikan jumlah baris yang berubah.
async function updateJikaTersedia(id, data) {
    const [jumlah] = await Schedule.update(data, { where: { id, status: "tersedia" } });
    return jumlah;
}

function updateStatus(id, status, transaction) {
    return Schedule.update({ status }, { where: { id }, transaction });
}

function removeJikaTersedia(id) {
    return Schedule.destroy({ where: { id, status: "tersedia" } });
}

module.exports = {
    findAll,
    findById,
    findByIdForUpdate,
    create,
    updateJikaTersedia,
    updateStatus,
    removeJikaTersedia
};
