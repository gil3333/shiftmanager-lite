const Shift = require("../models/Shift");

function inRange(dateStr, from, to) {
    if (from && dateStr < from) return false;
    if (to && dateStr > to) return false;
    return true;
}

async function createShift({ businessId, createdBy, date, startTime, endTime, roleLabel, assignedTo, notes }) {
    return Shift.create({
        businessId,
        createdBy,
        date,
        startTime,
        endTime,
        roleLabel,
        assignedTo: assignedTo || null,
        notes: notes || ""
    });
}

async function listShifts({ businessId, from, to }) {
    const query = { businessId };
    // סינון עם string dates (YYYY-MM-DD) עובד יפה ל-range
    if (from || to) query.date = {};
    if (from) query.date.$gte = from;
    if (to) query.date.$lte = to;

    return Shift.find(query)
        .populate("assignedTo", "name email role")
        .sort({ date: 1, startTime: 1 });
}

async function listMyShifts({ businessId, userId, from, to }) {
    const query = { businessId, assignedTo: userId };
    if (from || to) query.date = {};
    if (from) query.date.$gte = from;
    if (to) query.date.$lte = to;

    return Shift.find(query).sort({ date: 1, startTime: 1 });
}

async function updateShift({ businessId, shiftId, patch }) {
    const updated = await Shift.findOneAndUpdate(
        { _id: shiftId, businessId },
        { $set: patch },
        { new: true }
    ).populate("assignedTo", "name email role");

    if (!updated) {
        const err = new Error("Shift not found");
        err.status = 404;
        throw err;
    }
    return updated;
}

async function deleteShift({ businessId, shiftId }) {
    const deleted = await Shift.findOneAndDelete({ _id: shiftId, businessId });
    if (!deleted) {
        const err = new Error("Shift not found");
        err.status = 404;
        throw err;
    }
    return deleted;
}

module.exports = { createShift, listShifts, listMyShifts, updateShift, deleteShift };
