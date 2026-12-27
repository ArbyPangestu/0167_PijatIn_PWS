module.exports = (sequelize, DataTypes) => {
    const Therapist = sequelize.define("Therapist", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama: {
            type: DataTypes.STRING,
            allowNull: false
        },
        gender: {
            type: DataTypes.ENUM("pria", "wanita"),
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM("aktif", "nonaktif"),
            allowNull: false,
            defaultValue: "aktif"
        }
    }, {
        tableName: "therapists",
        timestamps: true
    });

    Therapist.associate = (models) => {
        Therapist.hasMany(models.Schedule, {
            foreignKey: "therapist_id",
            as: "schedules"
        });
    };

    return Therapist;
};
