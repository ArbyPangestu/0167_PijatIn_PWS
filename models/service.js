module.exports = (sequelize, DataTypes) => {
    const Service = sequelize.define("Service", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama_layanan: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        deskripsi: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        durasi_menit: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        tarif: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        tableName: "services",
        timestamps: true
    });

    Service.associate = (models) => {
        Service.hasMany(models.Booking, {
            foreignKey: "service_id",
            as: "bookings"
        });
    };

    return Service;
};
