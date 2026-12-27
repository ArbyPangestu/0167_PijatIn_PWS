const pg = require("pg");
const { Sequelize, DataTypes } = require("sequelize");

const env = process.env.NODE_ENV || "development";
const config = {
    ...require("../config/config")[env],
    dialectModule: pg,
    pool: { max: 3 }
};

let sequelize;
if (config.use_env_variable) {
    if (!process.env[config.use_env_variable]) {
        throw new Error(`Environment variable ${config.use_env_variable} belum diisi.`);
    }
    // sslmode dihapus dari URL karena pengaturan SSL sudah ada di config.js.
    const url = new URL(process.env[config.use_env_variable]);
    url.searchParams.delete("sslmode");
    sequelize = new Sequelize(url.toString(), config);
} else {
    sequelize = new Sequelize(config.database, config.username, config.password, config);
}

const db = {
    User: require("./user")(sequelize, DataTypes),
    Service: require("./service")(sequelize, DataTypes),
    Therapist: require("./therapist")(sequelize, DataTypes),
    Schedule: require("./schedule")(sequelize, DataTypes),
    Booking: require("./booking")(sequelize, DataTypes),
    RefreshToken: require("./refreshToken")(sequelize, DataTypes)
};

// Menjalankan fungsi associate pada setiap model agar relasinya terbentuk.
Object.values(db).forEach((model) => {
    if (model.associate) {
        model.associate(db);
    }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
