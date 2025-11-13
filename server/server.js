import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Server } from "socket.io";
import http from "http";
import tenantRoutes from "./routes/tenantRoutes.js";
import landlordRoutes from "./routes/landlordRoutes.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());


app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        message: "Manazil backend is running",
        time: new Date().toISOString(),
    });
});



app.use("/api/tenants", tenantRoutes);
app.use("/api/landlords", landlordRoutes);

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" },
});

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);
    socket.on("disconnect", () => console.log("User disconnected:", socket.id));
});

const PORT = process.env.PORT || 5002;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
