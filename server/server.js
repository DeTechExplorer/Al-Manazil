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
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(normalizeEmail);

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
