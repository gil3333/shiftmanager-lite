const Role = require("../models/Role");

async function listRoles({ businessId }) {
    return Role.find({ businessId, isActive: true }).sort({ name: 1 });
}

async function createRole({ businessId, name, createdBy }) {
    const clean = String(name || "").trim();
    if (!clean) {
        const err = new Error("Missing role name");
        err.status = 400;
        throw err;
    }

    // unique index יגן גם אם כפול
    return Role.create({ businessId, name: clean, createdBy });
}

async function deactivateRole({ businessId, roleId }) {
    const updated = await Role.findOneAndUpdate(
        { _id: roleId, businessId },
        { $set: { isActive: false } },
        { new: true }
    );

    if (!updated) {
        const err = new Error("Role not found");
        err.status = 404;
        throw err;
    }
    return updated;
}

module.exports = { listRoles, createRole, deactivateRole };
