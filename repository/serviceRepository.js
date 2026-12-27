const { Op } = require("sequelize");
const { Service } = require("../models");

function findAll({ search }) {
    const where = {};
    if (search) {
        where[Op.or] = [
            { nama_layanan: { [Op.iLike]: `%${search}%` } },
            { deskripsi: { [Op.iLike]: `%${search}%` } }
        ];
    }
    return Service.findAll({ where, order: [["id", "ASC"]] });
}

function findById(id) {
    return Service.findByPk(id);
}

function create(data) {
    return Service.create(data);
}

function update(service, data) {
    return service.update(data);
}

function remove(service) {
    return service.destroy();
}

module.exports = { findAll, findById, create, update, remove };
