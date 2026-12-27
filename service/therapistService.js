const HttpError = require("../utils/httpError");
const therapistRepository = require("../repository/therapistRepository");

function getAll(filter) {
    return therapistRepository.findAll(filter);
}

async function getById(id) {
    const terapis = await therapistRepository.findById(id);
    if (!terapis) {
        throw new HttpError(404, "Terapis tidak ditemukan.");
    }
    return terapis;
}

function create(data) {
    return therapistRepository.create(data);
}

async function update(id, data) {
    const terapis = await getById(id);
    return therapistRepository.update(terapis, data);
}

async function remove(id) {
    const terapis = await getById(id);
    await therapistRepository.remove(terapis);
}

module.exports = { getAll, getById, create, update, remove };
