import dotenv from 'dotenv'
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { Server } from "socket.io";
import http from "http";
import tenantRoutes from "./routes/tenantRoutes.js";
import landlordRoutes from "./routes/landlordRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js";
import messageRoutes from './routes/messageRoutes.js';
import normalizeEmail from './middleware/normalizeEmail.js';
import authRoutes from './routes/authRoutes.js';
import leaseRoutes from './routes/leaseRoutes.js';


dotenv.config();

const jwtSecret = process.env.JWT_SECRET || "";
if (jwtSecret.length < 32 || jwtSecret === "replace-with-a-long-random-string") {
    console.error("JWT_SECRET must be a random string of at least 32 characters. Generate one with: openssl rand -hex 32");
    process.exit(1);
}

const clientOrigin = process.env.FRONTEND_URL || "http://localhost:5173";

const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: clientOrigin }));
// Photos are sent as base64, so only the two upload routes get the large limit.
const uploadRoutes = [/^\/api\/properties\/[^/]+\/images$/, /^\/api\/tenants\/complaints$/];
const largeJson = express.json({ limit: '10mb' });
const smallJson = express.json({ limit: '100kb' });
app.use((req, res, next) =>
    (uploadRoutes.some((route) => route.test(req.path)) ? largeJson : smallJson)(req, res, next)
);
app.use(express.urlencoded({ limit: '100kb', extended: true }));
app.use(normalizeEmail);
app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        message: "Manazil backend is running",
        time: new Date().toISOString(),
    });
});



app.use("/api/auth", authRoutes);
app.use("/api/leases", leaseRoutes);
app.use("/api/tenants", tenantRoutes);
app.use("/api/landlords", landlordRoutes);
app.use("/api/properties", propertyRoutes);
app.use('/api/messages', messageRoutes);

app.use((err, req, res, next) => {
    if (err.type === "entity.too.large") return res.status(413).json({ message: "Request is too large" });
    if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid request body" });
    console.error("Unhandled error:", err);
    return res.status(500).json({ message: "Server error" });
});

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: clientOrigin },
});

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);
    socket.on("disconnect", () => console.log("User disconnected:", socket.id));
});

const PORT = process.env.PORT || 5002;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
