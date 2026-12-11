import "dotenv/config";
import pkg from "pg";
const { Pool, types } = pkg;

types.setTypeParser(1082, (value) => value);

const pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5433,
    user: process.env.DB_USER || "manazil_user",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "manazil_db",
});

export default pool;
