const serviceService = require("../service/serviceService");
const { sukses } = require("../utils/response");

async function getAll(req, res) {
    const data = await serviceService.getAll(req.dataQuery);
    return sukses(res, 200, "Data layanan berhasil diambil.", data);
}

async function getById(req, res) {
    const data = await serviceService.getById(Number(req.params.id));
    return sukses(res, 200, "Detail layanan berhasil diambil.", data);
}

async function create(req, res) {
    const data = await serviceService.create(req.dataBody);
    return sukses(res, 201, "Layanan berhasil ditambahkan.", data);
}

async function update(req, res) {
    const data = await serviceService.update(Number(req.params.id), req.dataBody);
    return sukses(res, 200, "Layanan berhasil diperbarui.", data);
}

async function remove(req, res) {
    await serviceService.remove(Number(req.params.id));
    return sukses(res, 200, "Layanan berhasil dihapus.");
}

module.exports = { getAll, getById, create, update, remove };
