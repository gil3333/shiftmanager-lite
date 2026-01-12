const express = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/requireRole");
const roleService = require("../services/role.service");

const router = express.Router();
router.use(requireAuth);

// כולם יכולים לראות roles פעילים (admin/employee) כדי להציג שמות בכל מקום
router.get(
    "/",
    asyncHandler(async (req, res) => {
        const roles = await roleService.listRoles({ businessId: req.user.businessId });
        res.json({ roles });
    })
);

// רק admin יכול ליצור תפקיד
router.post(
    "/",
    requireRole("admin"),
    asyncHandler(async (req, res) => {
        const { name } = req.body || {};
        const role = await roleService.createRole({
            businessId: req.user.businessId,
            name,
            createdBy: req.user.sub,
        });
        res.status(201).json({ role });
    })
);

// soft delete (deactivate)
router.delete(
    "/:id",
    requireRole("admin"),
    asyncHandler(async (req, res) => {
        await roleService.deactivateRole({
            businessId: req.user.businessId,
            roleId: req.params.id,
        });
        res.json({ ok: true });
    })
);

module.exports = router;
