import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
    host: "localhost",
    port: 5433,
    user: "manazil_user",
    password: "manazil_password",
    database: "manazil_db",
});

export default pool;