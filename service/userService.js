const bcrypt = require("bcrypt");
const HttpError = require("../utils/httpError");
const userRepository = require("../repository/userRepository");
const refreshTokenRepository = require("../repository/refreshTokenRepository");

function getAll(filter) {
    return userRepository.findAll(filter);
}

async function getById(id) {
    const user = await userRepository.findById(id);
    if (!user) {
        throw new HttpError(404, "Pengguna tidak ditemukan.");
    }
    return user;
}

async function create(data) {
    const password = await bcrypt.hash(data.password, 10);
    return userRepository.create({ ...data, password });
}

async function update(id, data, adminId) {
    const user = await getById(id);

    if (id === adminId && data.role && data.role !== "admin") {
        throw new HttpError(409, "Admin tidak dapat mengubah role miliknya sendiri.");
    }

    const dataBaru = { ...data };
    if (data.password) {
        dataBaru.password = await bcrypt.hash(data.password, 10);
    }
    await userRepository.update(user, dataBaru);

    // Setelah password diganti, semua sesi lama harus login ulang.
    if (data.password) {
        await refreshTokenRepository.revokeAllByUser(id);
    }
    return getById(id);
}

async function updateProfile(id, data) {
    const user = await getById(id);
    return userRepository.update(user, data);
}

async function remove(id, adminId) {
    if (id === adminId) {
        throw new HttpError(409, "Admin tidak dapat menghapus akunnya sendiri.");
    }
    const user = await getById(id);
    await userRepository.remove(user);
}

module.exports = { getAll, getById, create, update, updateProfile, remove };
