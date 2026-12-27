const { Op } = require("sequelize");
const { RefreshToken } = require("../models");

function create(data) {
    return RefreshToken.create(data);
}

// Mencabut token yang masih berlaku. Mengembalikan null jika token tidak berlaku lagi.
async function revoke(token_hash) {
    const [, rows] = await RefreshToken.update(
        { revoked_at: new Date() },
        {
            where: {
                token_hash,
                revoked_at: null,
                expires_at: { [Op.gt]: new Date() }
            },
            returning: true
        }
    );
    return rows[0] || null;
}

function revokeAllByUser(user_id) {
    return RefreshToken.update(
        { revoked_at: new Date() },
        { where: { user_id, revoked_at: null } }
    );
}

module.exports = { create, revoke, revokeAllByUser };
