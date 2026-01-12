const express = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { requireAuth } = require("../middleware/auth");
const { registerAdmin, login } = require("../services/auth.service");
const Business = require("../models/Business");

const router = express.Router();

function setAuthCookie(res, token) {
    const cookieName = process.env.COOKIE_NAME || "sm_token";
    res.cookie(cookieName, token, {
        httpOnly: true,
        sameSite: "lax"
    });
}

// DEV: יצירת עסק + אדמין ראשון
router.post(
    "/register-admin",
    asyncHandler(async (req, res) => {
        const { businessName, name, email, password } = req.body || {};
        if (!businessName || !name || !email || !password) {
            return res.status(400).json({ message: "Missing fields" });
        }

        const { business, admin } = await registerAdmin({ businessName, name, email, password });
        res.status(201).json({
            business: { id: business._id, name: business.name },
            admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role }
        });
    })
);

// Login דורש businessId (כדי לאפשר multi-tenant)
router.post(
    "/login",
    asyncHandler(async (req, res) => {
        const { email, password, businessId } = req.body || {};
        if (!email || !password || !businessId) {
            return res.status(400).json({ message: "Missing fields" });
        }

        const { token } = await login({ email, password, businessId });
        setAuthCookie(res, token);
        res.json({ ok: true });
    })
);

router.post(
    "/logout",
    asyncHandler(async (req, res) => {
        const cookieName = process.env.COOKIE_NAME || "sm_token";
        res.clearCookie(cookieName);
        res.json({ ok: true });
    })
);

router.get(
    "/me",
    requireAuth,
    asyncHandler(async (req, res) => {
        res.json({ user: req.user });
    })
);

// helper: רשימת עסקים (מועיל ל-login במסך הראשון)
router.get(
    "/businesses",
    asyncHandler(async (req, res) => {
        const businesses = await Business.find().select("_id name").sort({ createdAt: -1 });
        res.json({ businesses });
    })
);

module.exports = router;
