module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("users", {
            id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            nama: { type: Sequelize.STRING, allowNull: false },
            email: { type: Sequelize.STRING, allowNull: false, unique: true },
            password: { type: Sequelize.STRING, allowNull: false },
            role: {
                type: Sequelize.ENUM("admin", "pelanggan"),
                allowNull: false,
                defaultValue: "pelanggan"
            },
            no_whatsapp: { type: Sequelize.STRING(20) },
            alamat: { type: Sequelize.TEXT },
            link_maps: { type: Sequelize.TEXT },
            createdAt: { type: Sequelize.DATE, allowNull: false },
            updatedAt: { type: Sequelize.DATE, allowNull: false }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("users");
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_users_role"');
    }
};
