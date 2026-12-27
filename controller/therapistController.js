const therapistService = require("../service/therapistService");
const { sukses } = require("../utils/response");

async function getAll(req, res) {
    const data = await therapistService.getAll(req.dataQuery);
    return sukses(res, 200, "Data terapis berhasil diambil.", data);
}

async function getById(req, res) {
    const data = await therapistService.getById(Number(req.params.id));
    return sukses(res, 200, "Detail terapis berhasil diambil.", data);
}

async function create(req, res) {
    const data = await therapistService.create(req.dataBody);
    return sukses(res, 201, "Terapis berhasil ditambahkan.", data);
}

async function update(req, res) {
    const data = await therapistService.update(Number(req.params.id), req.dataBody);
    return sukses(res, 200, "Terapis berhasil diperbarui.", data);
}

async function remove(req, res) {
    await therapistService.remove(Number(req.params.id));
    return sukses(res, 200, "Terapis berhasil dihapus.");
}

module.exports = { getAll, getById, create, update, remove };
