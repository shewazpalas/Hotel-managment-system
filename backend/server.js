import fs from "fs";
import https from "https";
import path from "path";
import express from "express";
import "dotenv/config";
import cors from "cors";

import redis from "./config/redis.js";
import authRoutes from "./Route/AuthRoute.js";
import userRoutes from "./Route/UserRoute.js";
import roomRoutes from "./Route/RoomRoute.js";
import bookingRoutes from "./Route/BookingRoute.js";
import menuRequestRoutes from "./Route/MenuRequestRoute.js";
import salesRoutes from "./Route/SalesRoute.js";
import customerRoutes from "./Route/CustomerRoute.js";
import housekeepingRoutes from "./Route/HouseKeepinRoute.js";
import inventoryRoutes from "./Route/InventoryRoute.js";
import invoiceRoutes from "./Route/InvoiceRoute.js";
import contactRoutes from "./Route/ContactRoute.js";
import notFound from "./Middleware/notFound.js";
import errorHandler from "./Middleware/errorMiddleware.js";

const app = express();
const PORT = process.env.PORT || 3001;

const corsOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",")
          .map((origin) => origin.trim())
          .filter(Boolean)
    : true;

app.use(
    cors({
        origin: corsOrigins,
        credentials: true,
    })
);
app.use(express.json());
app.use((req, res, next) => {
    console.log(`[DEBUG] Incoming request: ${req.method} ${req.url}`);
    next();
});

app.use("/", authRoutes);
app.use("/", userRoutes);
app.use("/", roomRoutes);
app.use("/", bookingRoutes);
app.use("/", menuRequestRoutes);
app.use("/", salesRoutes);
app.use("/", customerRoutes);
app.use("/", housekeepingRoutes);
app.use("/", inventoryRoutes);
app.use("/", invoiceRoutes);
app.use("/", contactRoutes);

app.use(notFound);
app.use(errorHandler);

await redis.connectRedis();

const enableTls = process.env.ENABLE_TLS === "true";
const keyPath = path.resolve(process.env.SSL_KEY_PATH || "./certs/key.pem");
const certPath = path.resolve(process.env.SSL_CERT_PATH || "./certs/cert.pem");

if (enableTls && fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    const tlsOptions = {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
        minVersion: "TLSv1.2",
    };

    https.createServer(tlsOptions, app).listen(PORT, () => {
        console.log(`TLS Server running on https://localhost:${PORT}`);
    });
} else {
    if (enableTls) {
        console.warn("[TLS] Certificate files not found; falling back to HTTP.");
    }
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}
