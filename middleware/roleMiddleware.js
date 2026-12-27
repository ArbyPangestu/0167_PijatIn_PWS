const HttpError = require("../utils/httpError");

// Contoh: roleMiddleware("admin") hanya meloloskan admin.
function roleMiddleware(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            throw new HttpError(403, "Anda tidak memiliki akses ke fitur ini.");
        }
        next();
    };
}

module.exports = roleMiddleware;
