module.exports = (sequelize, DataTypes) => {
    const Schedule = sequelize.define("Schedule", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        therapist_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        tanggal: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        jam: {
            type: DataTypes.STRING(5),
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM("tersedia", "dipesan"),
            allowNull: false,
            defaultValue: "tersedia"
        }
    }, {
        tableName: "schedules",
        timestamps: true
    });

    Schedule.associate = (models) => {
        Schedule.belongsTo(models.Therapist, {
            foreignKey: "therapist_id",
            as: "therapist"
        });
        Schedule.hasMany(models.Booking, {
            foreignKey: "schedule_id",
            as: "bookings"
        });
    };

    return Schedule;
};
