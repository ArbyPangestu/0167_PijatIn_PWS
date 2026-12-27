const { Op } = require("sequelize");
const { Booking, User, Service, Schedule, Therapist } = require("../models");

const relasi = [
    { model: User, as: "user", attributes: ["id", "nama", "no_whatsapp"] },
    { model: Service, as: "service", attributes: ["id", "nama_layanan", "durasi_menit", "tarif"] },
    {
        model: Schedule,
        as: "schedule",
        attributes: ["id", "tanggal", "jam"],
        include: [{ model: Therapist, as: "therapist", attributes: ["id", "nama", "gender"] }]
    }
];

function findAll({ search, status, user_id }) {
    const where = {};
    if (user_id) where.user_id = user_id;
    if (status) where.status = status;
    if (search) {
        const cari = { [Op.iLike]: `%${search}%` };
        where[Op.or] = [
            { alamat: cari },
            { "$user.nama$": cari },
            { "$service.nama_layanan$": cari },
            { "$schedule.therapist.nama$": cari }
        ];
    }
    return Booking.findAll({ where, include: relasi, order: [["id", "DESC"]] });
}

function findById(id) {
    return Booking.findByPk(id, { include: relasi });
}

function findByIdForUpdate(id, transaction) {
    return Booking.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
}

function create(data, transaction) {
    return Booking.create(data, { transaction });
}

function update(booking, data, transaction) {
    return booking.update(data, { transaction });
}

function remove(booking, transaction) {
    return booking.destroy({ transaction });
}

module.exports = { findAll, findById, findByIdForUpdate, create, update, remove };
