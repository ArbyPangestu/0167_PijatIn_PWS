module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("services", {
            id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            nama_layanan: { type: Sequelize.STRING, allowNull: false, unique: true },
            deskripsi: { type: Sequelize.TEXT },
            durasi_menit: { type: Sequelize.INTEGER, allowNull: false },
            tarif: { type: Sequelize.INTEGER, allowNull: false },
            createdAt: { type: Sequelize.DATE, allowNull: false },
            updatedAt: { type: Sequelize.DATE, allowNull: false }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("services");
    }
};
