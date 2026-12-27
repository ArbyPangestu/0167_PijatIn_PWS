module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("bookings", {
            id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            user_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: "users", key: "id" },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },
            service_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: "services", key: "id" },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },
            schedule_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: "schedules", key: "id" },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },
            alamat: { type: Sequelize.TEXT, allowNull: false },
            link_maps: { type: Sequelize.TEXT },
            status: {
                type: Sequelize.ENUM("menunggu", "dikonfirmasi", "selesai", "dibatalkan"),
                allowNull: false,
                defaultValue: "menunggu"
            },
            createdAt: { type: Sequelize.DATE, allowNull: false },
            updatedAt: { type: Sequelize.DATE, allowNull: false }
        });

        // Satu jadwal hanya boleh punya satu pesanan yang tidak dibatalkan.
        await queryInterface.sequelize.query(
            "CREATE UNIQUE INDEX bookings_jadwal_aktif_unique ON bookings (schedule_id) WHERE status <> 'dibatalkan'"
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable("bookings");
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_bookings_status"');
    }
};
