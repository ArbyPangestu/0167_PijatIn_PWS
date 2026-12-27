const { Op } = require("sequelize");
const { User } = require("../models");

function findAll({ search, role }) {
    const where = {};
    if (role) where.role = role;
    if (search) {
        where[Op.or] = [
            { nama: { [Op.iLike]: `%${search}%` } },
            { email: { [Op.iLike]: `%${search}%` } }
        ];
    }
    return User.findAll({ where, order: [["id", "ASC"]] });
}

function findById(id) {
    return User.findByPk(id);
}

// Hanya untuk login, karena password perlu dibandingkan.
function findByEmailWithPassword(email) {
    return User.scope("withPassword").findOne({ where: { email } });
}

async function create(data) {
    const user = await User.create(data);
    return findById(user.id);
}

function update(user, data) {
    return user.update(data);
}

function remove(user) {
    return user.destroy();
}

module.exports = { findAll, findById, findByEmailWithPassword, create, update, remove };
