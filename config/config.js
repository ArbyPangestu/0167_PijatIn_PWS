require("dotenv").config({ quiet: true });

const local = {
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "postgres",
    logging: false
};

module.exports = {
    development: { ...local, database: process.env.DB_DATABASE },

    // Database terpisah, karena isi tabel dikosongkan setiap kali test dijalankan.
    test: { ...local, database: process.env.DB_DATABASE_TEST },

    // Dipakai di Vercel. Supabase mewajibkan koneksi SSL.
    production: {
        use_env_variable: "POSTGRES_URL",
        dialect: "postgres",
        logging: false,
        dialectOptions: {
            ssl: { require: true, rejectUnauthorized: false }
        }
    }
};
