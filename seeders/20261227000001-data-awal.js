const bcrypt = require("bcrypt");

module.exports = {
    async up(queryInterface) {
        const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
            throw new Error("Isi ADMIN_EMAIL dan ADMIN_PASSWORD (minimal 8 karakter) di .env.");
        }

        // Jika admin sudah ada, seeder dilewati agar data tidak dobel.
        const [adminLama] = await queryInterface.sequelize.query(
            "SELECT id FROM users WHERE email = :email",
            { replacements: { email: ADMIN_EMAIL.toLowerCase() } }
        );
        if (adminLama.length > 0) {
            console.log("Data awal sudah ada, seeder dilewati.");
            return;
        }

        const waktu = { createdAt: new Date(), updatedAt: new Date() };

        await queryInterface.sequelize.transaction(async (transaction) => {
            await queryInterface.bulkInsert("users", [{
                nama: "Admin PijatIn",
                email: ADMIN_EMAIL.toLowerCase(),
                password: await bcrypt.hash(ADMIN_PASSWORD, 10),
                role: "admin",
                ...waktu
            }], { transaction });

            await queryInterface.bulkInsert("services", [
                { nama_layanan: "Pijat Tradisional", deskripsi: "Pijat seluruh badan", durasi_menit: 90, tarif: 120000, ...waktu },
                { nama_layanan: "Pijat Refleksi", deskripsi: "Pijat titik refleksi kaki", durasi_menit: 60, tarif: 85000, ...waktu }
            ], { transaction });

            const terapis = await queryInterface.bulkInsert("therapists", [
                { nama: "Siti Aminah", gender: "wanita", status: "aktif", ...waktu },
                { nama: "Budi Santoso", gender: "pria", status: "aktif", ...waktu }
            ], { transaction, returning: true });

            // Jadwal contoh dibuat untuk 7 hari ke depan.
            const jadwal = [];
            for (let hari = 1; hari <= 7; hari++) {
                const tanggal = new Date(Date.now() + hari * 24 * 60 * 60 * 1000)
                    .toISOString().slice(0, 10);
                for (const t of terapis) {
                    jadwal.push({ therapist_id: t.id, tanggal, jam: "10:00", status: "tersedia", ...waktu });
                    jadwal.push({ therapist_id: t.id, tanggal, jam: "14:00", status: "tersedia", ...waktu });
                }
            }
            await queryInterface.bulkInsert("schedules", jadwal, { transaction });
        });
    },

    // Sengaja kosong: menghapus otomatis berisiko ikut menghapus data asli.
    async down() {}
};
