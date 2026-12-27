const bookingService = require("../service/bookingService");
const { sukses } = require("../utils/response");

async function getAll(req, res) {
    const data = await bookingService.getAll(req.dataQuery, req.user);
    return sukses(res, 200, "Data pesanan berhasil diambil.", data);
}

async function getById(req, res) {
    const data = await bookingService.getById(Number(req.params.id), req.user);
    return sukses(res, 200, "Detail pesanan berhasil diambil.", data);
}

async function create(req, res) {
    const data = await bookingService.create(req.dataBody, req.user);
    return sukses(res, 201, "Pesanan berhasil dibuat.", data);
}

async function updateAlamat(req, res) {
    const data = await bookingService.updateAlamat(Number(req.params.id), req.dataBody, req.user);
    return sukses(res, 200, "Alamat pesanan berhasil diperbarui.", data);
}

async function updateStatus(req, res) {
    const data = await bookingService.updateStatus(Number(req.params.id), req.dataBody.status, req.user);
    return sukses(res, 200, "Status pesanan berhasil diperbarui.", data);
}

async function cancel(req, res) {
    const data = await bookingService.cancel(Number(req.params.id), req.user);
    return sukses(res, 200, "Pesanan berhasil dibatalkan.", data);
}

async function remove(req, res) {
    await bookingService.remove(Number(req.params.id), req.user);
    return sukses(res, 200, "Pesanan berhasil dihapus.");
}

module.exports = { getAll, getById, create, updateAlamat, updateStatus, cancel, remove };
