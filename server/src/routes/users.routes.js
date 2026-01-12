const express = require("express");
const bcrypt = require("bcrypt");
const { asyncHandler } = require("../utils/asyncHandler");
const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/requireRole");
const User = require("../models/User");

const router = express.Router();

router.use(requireAuth);
router.use(requireRole("admin"));

// יצירת עובד
router.post(
    "/",
    asyncHandler(async (req, res) => {
        const { name, email, password } = req.body || {};
        if (!name || !email || !password) return res.status(400).json({ message: "Missing fields" });

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({
            businessId: req.user.businessId,
            name,
            email,
            passwordHash,
            role: "employee"
        });

        res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
    })
);

// רשימת עובדים
router.get(
    "/",
    asyncHandler(async (req, res) => {
        const users = await User.find({ businessId: req.user.businessId })
            .select("_id name email role isActive createdAt")
            .sort({ createdAt: -1 });

        res.json({ users });
    })
);

// עדכון (למשל השבתה)
router.patch(
    "/:id",
    asyncHandler(async (req, res) => {
        const patch = {};
        if (typeof req.body?.isActive === "boolean") patch.isActive = req.body.isActive;
        if (typeof req.body?.name === "string") patch.name = req.body.name;

        const updated = await User.findOneAndUpdate(
            { _id: req.params.id, businessId: req.user.businessId },
            { $set: patch },
            { new: true }
        ).select("_id name email role isActive");

        if (!updated) return res.status(404).json({ message: "User not found" });
        res.json({ user: updated });
    })
);

module.exports = router;
