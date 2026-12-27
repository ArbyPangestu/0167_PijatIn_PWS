const scheduleService = require("../service/scheduleService");
const { sukses } = require("../utils/response");

async function getAll(req, res) {
    const data = await scheduleService.getAll(req.dataQuery, req.user);
    return sukses(res, 200, "Data jadwal berhasil diambil.", data);
}

async function getById(req, res) {
    const data = await scheduleService.getById(Number(req.params.id), req.user);
    return sukses(res, 200, "Detail jadwal berhasil diambil.", data);
}

async function create(req, res) {
    const data = await scheduleService.create(req.dataBody);
    return sukses(res, 201, "Jadwal berhasil ditambahkan.", data);
}

async function update(req, res) {
    const data = await scheduleService.update(Number(req.params.id), req.dataBody, req.user);
    return sukses(res, 200, "Jadwal berhasil diperbarui.", data);
}

async function remove(req, res) {
    await scheduleService.remove(Number(req.params.id), req.user);
    return sukses(res, 200, "Jadwal berhasil dihapus.");
}

module.exports = { getAll, getById, create, update, remove };
