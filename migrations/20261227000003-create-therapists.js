module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("therapists", {
            id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            nama: { type: Sequelize.STRING, allowNull: false },
            gender: { type: Sequelize.ENUM("pria", "wanita"), allowNull: false },
            status: {
                type: Sequelize.ENUM("aktif", "nonaktif"),
                allowNull: false,
                defaultValue: "aktif"
            },
            createdAt: { type: Sequelize.DATE, allowNull: false },
            updatedAt: { type: Sequelize.DATE, allowNull: false }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("therapists");
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_therapists_gender"');
        await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_therapists_status"');
    }
};
