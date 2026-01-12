
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const rolesRoutes = require("./routes/roles.routes");
const { errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/auth.routes");
const usersRoutes = require("./routes/users.routes");
const shiftsRoutes = require("./routes/shifts.routes");
const swapsRoutes = require("./routes/swaps.routes");

function createApp() {
    const app = express();

    app.use(express.json());
    app.use(cookieParser());

    app.use(
        cors({
            origin: process.env.CLIENT_ORIGIN,
            credentials: true
        })
    );

    app.get("/api/health", (req, res) => res.json({ ok: true }));

    app.use("/api/auth", authRoutes);
    app.use("/api/users", usersRoutes);
    app.use("/api/shifts", shiftsRoutes);
    app.use("/api/swaps", swapsRoutes);
    app.use("/api/roles", rolesRoutes);
    app.use(errorHandler);
    return app;
}

module.exports = { createApp };
