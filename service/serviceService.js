const HttpError = require("../utils/httpError");
const serviceRepository = require("../repository/serviceRepository");

function getAll(filter) {
    return serviceRepository.findAll(filter);
}

async function getById(id) {
    const layanan = await serviceRepository.findById(id);
    if (!layanan) {
        throw new HttpError(404, "Layanan tidak ditemukan.");
    }
    return layanan;
}

function create(data) {
    return serviceRepository.create(data);
}

async function update(id, data) {
    const layanan = await getById(id);
    return serviceRepository.update(layanan, data);
}

async function remove(id) {
    const layanan = await getById(id);
    await serviceRepository.remove(layanan);
}

module.exports = { getAll, getById, create, update, remove };
