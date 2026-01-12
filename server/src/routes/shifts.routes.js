const express = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/requireRole");
const shiftService = require("../services/shift.service");

const router = express.Router();

router.use(requireAuth);

// Admin: יצירת משמרת
router.post(
    "/",
    requireRole("admin"),
    asyncHandler(async (req, res) => {
        const { date, startTime, endTime, roleLabel, assignedTo, notes } = req.body || {};
        if (!date || !startTime || !endTime || !roleLabel) {
            return res.status(400).json({ message: "Missing fields" });
        }

        const shift = await shiftService.createShift({
            businessId: req.user.businessId,
            createdBy: req.user.sub,
            date,
            startTime,
            endTime,
            roleLabel,
            assignedTo,
            notes
        });

        res.status(201).json({ shift });
    })
);

// כל המשמרות בטווח (admin וגם employee יכולים לראות לוח)
router.get(
    "/",
    asyncHandler(async (req, res) => {
        const { from, to } = req.query || {};
        const shifts = await shiftService.listShifts({
            businessId: req.user.businessId,
            from,
            to
        });
        res.json({ shifts });
    })
);

// משמרות שלי (employee)
router.get(
    "/mine",
    asyncHandler(async (req, res) => {
        const { from, to } = req.query || {};
        const shifts = await shiftService.listMyShifts({
            businessId: req.user.businessId,
            userId: req.user.sub,
            from,
            to
        });
        res.json({ shifts });
    })
);

// Admin: עדכון משמרת
router.patch(
    "/:id",
    requireRole("admin"),
    asyncHandler(async (req, res) => {
        const allowed = ["date", "startTime", "endTime", "roleLabel", "assignedTo", "status", "notes"];
        const patch = {};
        for (const k of allowed) {
            if (req.body?.[k] !== undefined) patch[k] = req.body[k];
        }

        const shift = await shiftService.updateShift({
            businessId: req.user.businessId,
            shiftId: req.params.id,
            patch
        });

        res.json({ shift });
    })
);

// Admin: מחיקה
router.delete(
    "/:id",
    requireRole("admin"),
    asyncHandler(async (req, res) => {
        await shiftService.deleteShift({
            businessId: req.user.businessId,
            shiftId: req.params.id
        });
        res.json({ ok: true });
    })
);

module.exports = router;
