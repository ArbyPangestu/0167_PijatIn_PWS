const authService = require("../service/authService");
const { sukses } = require("../utils/response");

async function register(req, res) {
    const user = await authService.register(req.dataBody);
    return sukses(res, 201, "Registrasi berhasil.", user);
}

async function login(req, res) {
    const data = await authService.login(req.dataBody);
    return sukses(res, 200, "Login berhasil.", data);
}

async function refresh(req, res) {
    const data = await authService.refresh(req.dataBody.refresh_token);
    return sukses(res, 200, "Token berhasil diperbarui.", data);
}

async function logout(req, res) {
    await authService.logout(req.dataBody.refresh_token);
    return sukses(res, 200, "Logout berhasil.");
}

module.exports = { register, login, refresh, logout };
