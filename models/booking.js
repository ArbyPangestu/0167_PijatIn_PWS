module.exports = (sequelize, DataTypes) => {
    const Booking = sequelize.define("Booking", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        service_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        schedule_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        alamat: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        link_maps: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        status: {
            type: DataTypes.ENUM("menunggu", "dikonfirmasi", "selesai", "dibatalkan"),
            allowNull: false,
            defaultValue: "menunggu"
        }
    }, {
        tableName: "bookings",
        timestamps: true
    });

    Booking.associate = (models) => {
        Booking.belongsTo(models.User, {
            foreignKey: "user_id",
            as: "user"
        });
        Booking.belongsTo(models.Service, {
            foreignKey: "service_id",
            as: "service"
        });
        Booking.belongsTo(models.Schedule, {
            foreignKey: "schedule_id",
            as: "schedule"
        });
    };

    return Booking;
};
