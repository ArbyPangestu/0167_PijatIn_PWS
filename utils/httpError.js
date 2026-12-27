// Error yang membawa status code, dipakai service untuk menolak permintaan.
class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

module.exports = HttpError;
