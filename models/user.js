module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define("User", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama: {
            type: DataTypes.STRING,
            allowNull: false
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false
        },
        role: {
            type: DataTypes.ENUM("admin", "pelanggan"),
            allowNull: false,
            defaultValue: "pelanggan"
        },
        no_whatsapp: {
            type: DataTypes.STRING(20),
            allowNull: true
        },
        alamat: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        link_maps: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        tableName: "users",
        timestamps: true,
        // Password tidak ikut terbaca, kecuali diminta lewat scope "withPassword".
        defaultScope: {
            attributes: { exclude: ["password"] }
        },
        scopes: {
            withPassword: {}
        }
    });

    User.associate = (models) => {
        User.hasMany(models.Booking, {
            foreignKey: "user_id",
            as: "bookings"
        });
        User.hasMany(models.RefreshToken, {
            foreignKey: "user_id",
            as: "refresh_tokens"
        });
    };

    return User;
};
