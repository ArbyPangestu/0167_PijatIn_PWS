const bcrypt = require("bcrypt");
const HttpError = require("../utils/httpError");
const token = require("../utils/token");
const userRepository = require("../repository/userRepository");
const refreshTokenRepository = require("../repository/refreshTokenRepository");

async function buatPasanganToken(user) {
    const refresh_token = token.buatRefreshToken();
    const umurHari = Number(process.env.REFRESH_TOKEN_DAYS) || 7;

    await refreshTokenRepository.create({
        user_id: user.id,
        token_hash: token.hashToken(refresh_token),
        expires_at: new Date(Date.now() + umurHari * 24 * 60 * 60 * 1000)
    });

    return { access_token: token.buatAccessToken(user), refresh_token };
}

async function register(data) {
    const password = await bcrypt.hash(data.password, 10);
    // Role ditulis di sini supaya orang tidak bisa mendaftar sebagai admin.
    return userRepository.create({ ...data, password, role: "pelanggan" });
}

async function login({ email, password }) {
    const user = await userRepository.findByEmailWithPassword(email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new HttpError(401, "Email atau password salah.");
    }

    const pasanganToken = await buatPasanganToken(user);
    return {
        ...pasanganToken,
        user: { id: user.id, nama: user.nama, email: user.email, role: user.role }
    };
}

// Token lama langsung dicabut, jadi setiap refresh token hanya bisa dipakai satu kali.
async function refresh(refresh_token) {
    const tokenLama = await refreshTokenRepository.revoke(token.hashToken(refresh_token));
    if (!tokenLama) {
        throw new HttpError(401, "Refresh token tidak valid atau telah kedaluwarsa.");
    }

    const user = await userRepository.findById(tokenLama.user_id);
    return buatPasanganToken(user);
}

async function logout(refresh_token) {
    await refreshTokenRepository.revoke(token.hashToken(refresh_token));
}

module.exports = { register, login, refresh, logout };
