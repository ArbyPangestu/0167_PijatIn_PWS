const { Op } = require("sequelize");
const { Therapist } = require("../models");

function findAll({ search, gender, status }) {
    const where = {};
    if (search) where.nama = { [Op.iLike]: `%${search}%` };
    if (gender) where.gender = gender;
    if (status) where.status = status;
    return Therapist.findAll({ where, order: [["id", "ASC"]] });
}

function findById(id, transaction) {
    return Therapist.findByPk(id, { transaction });
}

function create(data) {
    return Therapist.create(data);
}

function update(therapist, data) {
    return therapist.update(data);
}

function remove(therapist) {
    return therapist.destroy();
}

module.exports = { findAll, findById, create, update, remove };
