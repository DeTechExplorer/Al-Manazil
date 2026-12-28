// Security checks against a running API.
// Usage: start the server, then run `npm run test:security` from server/.
// Needs the same .env as the server (database and JWT_SECRET).
import "dotenv/config";
import { spawn } from "child_process";
import { fileURLToPath } from "url";
import path from "path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

const API = process.env.API_URL || `http://localhost:${process.env.PORT || 5002}/api`;
const run = Date.now();
const email = (name) => `sec-test-${run}-${name}@example.com`;
const results = [];

const check = async (name, fn) => {
    try {
        await fn();
        results.push({ name, ok: true });
        console.log(`PASS  ${name}`);
    } catch (err) {
        results.push({ name, ok: false });
        console.log(`FAIL  ${name}: ${err.message}`);
    }
};

const expect = (condition, message) => {
    if (!condition) throw new Error(message);
};

const post = (route, body, headers = {}) =>
    fetch(`${API}${route}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: typeof body === "string" ? body : JSON.stringify(body),
    });

const get = (route, headers = {}) => fetch(`${API}${route}`, { headers });

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

const timeLogin = async (loginEmail) => {
    const start = performance.now();
    await post("/tenants/login", { email: loginEmail, password: "Wrong-pass1" });
    return performance.now() - start;
};

const createUser = async (role) => {
    const hash = await bcrypt.hash("Passw0rd-test", 10);
    const result = await pool.query(
        "INSERT INTO users (email, password_hash, role, email_verified) VALUES ($1, $2, $3, true) RETURNING user_id",
        [email(role), hash, role]
    );
    const userId = result.rows[0].user_id;
    return { userId, email: email(role), token: jwt.sign({ user_id: userId, role }, process.env.JWT_SECRET, { expiresIn: "10m", algorithm: "HS256" }) };
};

const tenant = await createUser("tenant");
const landlord = await createUser("landlord");

await check("API responses send security headers and no-store", async () => {
    const res = await get("/health");
    expect(!res.headers.get("x-powered-by"), "x-powered-by is set");
    expect(res.headers.get("x-content-type-options") === "nosniff", "nosniff missing");
    expect(res.headers.get("x-frame-options"), "x-frame-options missing");
    expect(res.headers.get("strict-transport-security"), "HSTS missing");
    expect(res.headers.get("content-security-policy"), "CSP missing");
    expect(res.headers.get("cache-control") === "no-store", "Cache-Control is not no-store");
});

await check("CORS doesn't allow other sites", async () => {
    const res = await fetch(`${API}/health`, {
        method: "OPTIONS",
        headers: { Origin: "https://attacker.example", "Access-Control-Request-Method": "POST" },
    });
    expect(res.headers.get("access-control-allow-origin") !== "https://attacker.example", "attacker origin allowed");
});

await check("SQL injection in the login email is rejected", async () => {
    const res = await post("/tenants/login", { email: "' OR '1'='1' --", password: "x" });
    expect(res.status === 401 || res.status === 400, `got ${res.status}`);
});

await check("Login rejects non-text passwords without a server error", async () => {
    const res = await post("/tenants/login", { email: tenant.email, password: { $gt: "" } });
    expect(res.status === 400, `got ${res.status}`);
});

await check("Login takes similar time for unknown and known emails", async () => {
    const unknown = [];
    const known = [];
    for (let i = 0; i < 5; i++) {
        unknown.push(await timeLogin(email(`nobody${i}`)));
        known.push(await timeLogin(tenant.email));
    }
    const ratio = median(unknown) / median(known);
    expect(ratio > 0.5, `unknown emails answer ${ratio.toFixed(2)}x as long as known ones`);
});

await check("Repeated wrong passwords get rate limited", async () => {
    const target = email("bruteforce");
    let status = 0;
    for (let i = 0; i < 11; i++) {
        status = (await post("/tenants/login", { email: target, password: `Wrong-pass${i}` })).status;
    }
    expect(status === 429, `11th attempt got ${status}`);
});

await check("The last sign-up step is rate limited", async () => {
    const target = email("signup-flood");
    let status = 0;
    for (let i = 0; i < 11; i++) {
        status = (await post("/tenants/register", { email: target, password: "Passw0rd-test", full_name: "Test", phone: "+971501234567" })).status;
    }
    expect(status === 429, `11th attempt got ${status}`);
});

await check("Landlord sign-up needs a verified email", async () => {
    const res = await post("/landlords/register", {
        email: email("landlord-unverified"), password: "Passw0rd-test", full_name: "Test Landlord",
        phone: "+971501234567", emirates_id: "784-1990-7654321-1",
    });
    expect(res.status === 400, `got ${res.status}`);
});

await check("Protected routes need a login token", async () => {
    const res = await get("/tenants/me");
    expect(res.status === 401, `got ${res.status}`);
});

await check("Tokens signed with another secret are rejected", async () => {
    const forged = jwt.sign({ user_id: tenant.userId, role: "tenant" }, "not-the-real-secret-not-the-real-secret");
    const res = await get("/tenants/me", { Authorization: `Bearer ${forged}` });
    expect(res.status === 401, `got ${res.status}`);
});

await check("Tokens using another signing algorithm are rejected", async () => {
    const otherAlg = jwt.sign({ user_id: tenant.userId, role: "tenant" }, process.env.JWT_SECRET, { algorithm: "HS512" });
    const unsigned = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString("base64url")}.${Buffer.from(JSON.stringify({ user_id: tenant.userId, role: "tenant" })).toString("base64url")}.`;
    for (const token of [otherAlg, unsigned]) {
        const res = await get("/tenants/me", { Authorization: `Bearer ${token}` });
        expect(res.status === 401, `got ${res.status}`);
    }
});

await check("Users can't open someone else's lease", async () => {
    const res = await get("/leases/999999/document", { Authorization: `Bearer ${tenant.token}` });
    expect(res.status === 404, `got ${res.status}`);
});

await check("Oversized requests are refused", async () => {
    const res = await post("/tenants/login", { email: tenant.email, password: "x".repeat(200 * 1024) });
    expect(res.status === 413, `got ${res.status}`);
    const body = await res.json();
    expect(body.message, "413 response isn't JSON");
});

await check("Only JPEG, PNG and WebP photos are accepted", async () => {
    const pdf = `data:application/pdf;base64,${Buffer.from("%PDF-1.4 test").toString("base64")}`;
    const res = await post("/properties/1/images", { image_url: pdf }, { Authorization: `Bearer ${landlord.token}` });
    expect(res.status === 400, `got ${res.status}`);
});

await check("The server won't start with a weak JWT secret", async () => {
    const serverFile = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "server.js");
    const code = await new Promise((resolve) => {
        const child = spawn(process.execPath, [serverFile], { env: { ...process.env, JWT_SECRET: "short", PORT: "0" }, stdio: "ignore" });
        const timer = setTimeout(() => { child.kill(); resolve("still running"); }, 5000);
        child.on("exit", (exitCode) => { clearTimeout(timer); resolve(exitCode); });
    });
    expect(code === 1, `exit code ${code}`);
});

await pool.query("DELETE FROM users WHERE email LIKE $1", [`sec-test-${run}-%`]);
await pool.query("DELETE FROM otp_verifications WHERE email LIKE $1", [`sec-test-${run}-%`]);
await pool.end();

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
