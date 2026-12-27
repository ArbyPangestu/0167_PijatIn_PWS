const userService = require("../service/userService");
const { sukses } = require("../utils/response");

async function getProfile(req, res) {
    return sukses(res, 200, "Profil berhasil diambil.", req.user);
}

async function updateProfile(req, res) {
    const data = await userService.updateProfile(req.user.id, req.dataBody);
    return sukses(res, 200, "Profil berhasil diperbarui.", data);
}

async function getAll(req, res) {
    const data = await userService.getAll(req.dataQuery);
    return sukses(res, 200, "Data pengguna berhasil diambil.", data);
}

async function getById(req, res) {
    const data = await userService.getById(Number(req.params.id));
    return sukses(res, 200, "Detail pengguna berhasil diambil.", data);
}

async function create(req, res) {
    const data = await userService.create(req.dataBody);
    return sukses(res, 201, "Pengguna berhasil ditambahkan.", data);
}

async function update(req, res) {
    const data = await userService.update(Number(req.params.id), req.dataBody, req.user.id);
    return sukses(res, 200, "Pengguna berhasil diperbarui.", data);
}

async function remove(req, res) {
    await userService.remove(Number(req.params.id), req.user.id);
    return sukses(res, 200, "Pengguna berhasil dihapus.");
}

module.exports = { getProfile, updateProfile, getAll, getById, create, update, remove };
