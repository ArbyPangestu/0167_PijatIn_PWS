const express = require("express");
const authController = require("../controller/authController");
const userController = require("../controller/userController");
const serviceController = require("../controller/serviceController");
const therapistController = require("../controller/therapistController");
const scheduleController = require("../controller/scheduleController");
const bookingController = require("../controller/bookingController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { loginLimiter } = require("../middleware/rateLimiter");
const validate = require("../middleware/validate");
const v = require("../middleware/validators");

const router = express.Router();
const admin = roleMiddleware("admin");
const pelanggan = roleMiddleware("pelanggan");

// Endpoint publik
router.post("/auth/register", validate(v.register), authController.register);
router.post("/auth/login", loginLimiter, validate(v.login), authController.login);
router.post("/auth/refresh", validate(v.refreshToken), authController.refresh);
router.post("/auth/logout", validate(v.refreshToken), authController.logout);

// Semua endpoint di bawah baris ini wajib memakai access token
router.use(authMiddleware);

// Profil sendiri
router.get("/profile", userController.getProfile);
router.put("/profile", validate(v.updateProfile), userController.updateProfile);

// Fitur 1: pengguna
router.get("/users", admin, validate(v.cariUser), userController.getAll);
router.get("/users/:id", admin, validate(v.id), userController.getById);
router.post("/users", admin, validate(v.user(true)), userController.create);
router.put("/users/:id", admin, validate([...v.id, ...v.user(false)]), userController.update);
router.delete("/users/:id", admin, validate(v.id), userController.remove);

// Fitur 2: layanan
router.get("/services", validate(v.cariLayanan), serviceController.getAll);
router.get("/services/:id", validate(v.id), serviceController.getById);
router.post("/services", admin, validate(v.layanan(true)), serviceController.create);
router.put("/services/:id", admin, validate([...v.id, ...v.layanan(false)]), serviceController.update);
router.delete("/services/:id", admin, validate(v.id), serviceController.remove);

// Fitur 3: terapis
router.get("/therapists", admin, validate(v.cariTerapis), therapistController.getAll);
router.get("/therapists/:id", admin, validate(v.id), therapistController.getById);
router.post("/therapists", admin, validate(v.terapis(true)), therapistController.create);
router.put("/therapists/:id", admin, validate([...v.id, ...v.terapis(false)]), therapistController.update);
router.delete("/therapists/:id", admin, validate(v.id), therapistController.remove);

// Fitur 4: jadwal
router.get("/schedules", validate(v.cariJadwal), scheduleController.getAll);
router.get("/schedules/:id", validate(v.id), scheduleController.getById);
router.post("/schedules", admin, validate(v.jadwal(true)), scheduleController.create);
router.put("/schedules/:id", admin, validate([...v.id, ...v.jadwal(false)]), scheduleController.update);
router.delete("/schedules/:id", admin, validate(v.id), scheduleController.remove);

// Fitur 5: pesanan
router.get("/bookings", validate(v.cariBooking), bookingController.getAll);
router.get("/bookings/:id", validate(v.id), bookingController.getById);
router.post("/bookings", pelanggan, validate(v.createBooking), bookingController.create);
router.put("/bookings/:id", pelanggan, validate([...v.id, ...v.updateBooking]), bookingController.updateAlamat);
router.patch("/bookings/:id/cancel", pelanggan, validate(v.id), bookingController.cancel);
router.patch("/bookings/:id/status", admin, validate([...v.id, ...v.updateStatusBooking]), bookingController.updateStatus);
router.delete("/bookings/:id", admin, validate(v.id), bookingController.remove);

module.exports = router;
