module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("schedules", {
            id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            therapist_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: "therapists", key: "id" },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },
            tanggal: { type: Sequelize.DATEONLY, allowNull: false },
            jam: { type: Sequelize.STRING(5), allowNull: false },
            status: {
                type: Sequelize.ENUM("tersedia", "dipesan"),
                allowNull: false,
                defaultValue: "tersedia"
            },
            createdAt: { type: Sequelize.DATE, allowNull: false },
            updatedAt: { type: Sequelize.DATE, allowNull: false }
        });

        // Satu terapis tidak boleh punya dua jadwal pada tanggal dan jam yang sama.
        await queryInterface.addIndex("schedules", ["therapist_id", "tanggal", "jam"], {
            unique: true,
            name: "schedules_terapis_tanggal_jam_unique"
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("schedules");
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_schedules_status"');
    }
};
