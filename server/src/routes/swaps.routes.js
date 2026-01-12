const express = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/requireRole");
const swapService = require("../services/swap.service");

const router = express.Router();

router.use(requireAuth);

// Employee: יצירת בקשת החלפה
router.post(
    "/",
    asyncHandler(async (req, res) => {
        const { shiftId, requestedTo, message } = req.body || {};
        if (!shiftId) return res.status(400).json({ message: "shiftId is required" });

        const swap = await swapService.createSwap({
            businessId: req.user.businessId,
            shiftId,
            requestedBy: req.user.sub,
            requestedTo,
            message
        });

        res.status(201).json({ swap });
    })
);

// Admin: רשימת בקשות (אפשר status=pending)
router.get(
    "/",
    requireRole("admin"),
    asyncHandler(async (req, res) => {
        const { status } = req.query || {};
        const swaps = await swapService.listSwaps({ businessId: req.user.businessId, status });
        res.json({ swaps });
    })
);

// Employee: הבקשות שלי
router.get(
    "/mine",
    asyncHandler(async (req, res) => {
        const swaps = await swapService.listMySwaps({ businessId: req.user.businessId, userId: req.user.sub });
        res.json({ swaps });
    })
);

// Admin: approve (אפשר להעביר assignToUserId כדי לשבץ עובד ספציפי)
router.post(
    "/:id/approve",
    requireRole("admin"),
    asyncHandler(async (req, res) => {
        const { assignToUserId } = req.body || {};
        const result = await swapService.approveSwap({
            businessId: req.user.businessId,
            swapId: req.params.id,
            adminId: req.user.sub,
            assignToUserId
        });

        res.json({ ok: true, ...result });
    })
);

// Admin: reject
router.post(
    "/:id/reject",
    requireRole("admin"),
    asyncHandler(async (req, res) => {
        const swap = await swapService.rejectSwap({
            businessId: req.user.businessId,
            swapId: req.params.id,
            adminId: req.user.sub
        });
        res.json({ ok: true, swap });
    })
);

// Employee: cancel
router.post(
    "/:id/cancel",
    asyncHandler(async (req, res) => {
        const swap = await swapService.cancelSwap({
            businessId: req.user.businessId,
            swapId: req.params.id,
            userId: req.user.sub
        });
        res.json({ ok: true, swap });
    })
);

module.exports = router;
