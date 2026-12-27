// Semua response sukses memakai bentuk yang sama: success, message, data.
function sukses(res, status, message, data = null) {
    return res.status(status).json({ success: true, message, data });
}

module.exports = { sukses };
