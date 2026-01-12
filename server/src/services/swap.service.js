const SwapRequest = require("../models/SwapRequest");
const Shift = require("../models/Shift");

async function createSwap({ businessId, shiftId, requestedBy, requestedTo, message }) {
    const shift = await Shift.findOne({ _id: shiftId, businessId });
    if (!shift) {
        const err = new Error("Shift not found");
        err.status = 404;
        throw err;
    }
    if (!shift.assignedTo || String(shift.assignedTo) !== String(requestedBy)) {
        const err = new Error("You can only request swap for your own assigned shift");
        err.status = 403;
        throw err;
    }

    return SwapRequest.create({
        businessId,
        shiftId,
        requestedBy,
        requestedTo: requestedTo || null,
        message: message || ""
    });
}

async function listSwaps({ businessId, status }) {
    const q = { businessId };
    if (status) q.status = status;

    return SwapRequest.find(q)
        .populate("shiftId")
        .populate("requestedBy", "name email")
        .populate("requestedTo", "name email")
        .sort({ createdAt: -1 });
}

async function listMySwaps({ businessId, userId }) {
    return SwapRequest.find({ businessId, requestedBy: userId })
        .populate("shiftId")
        .populate("requestedTo", "name email")
        .sort({ createdAt: -1 });
}

async function approveSwap({ businessId, swapId, adminId, assignToUserId }) {
    const swap = await SwapRequest.findOne({ _id: swapId, businessId, status: "pending" });
    if (!swap) {
        const err = new Error("Swap request not found");
        err.status = 404;
        throw err;
    }

    const shift = await Shift.findOne({ _id: swap.shiftId, businessId });
    if (!shift) {
        const err = new Error("Shift not found");
        err.status = 404;
        throw err;
    }

    // אם לא הועבר משתמש יעד — נשתמש ב-requestedTo, ואם גם אין אז משאירים את המשמרת ללא שיבוץ
    const newAssignee = assignToUserId || swap.requestedTo || null;

    shift.assignedTo = newAssignee;
    await shift.save();

    swap.status = "approved";
    swap.decisionBy = adminId;
    swap.decisionAt = new Date();
    await swap.save();

    return { swap, shift };
}

async function rejectSwap({ businessId, swapId, adminId }) {
    const swap = await SwapRequest.findOne({ _id: swapId, businessId, status: "pending" });
    if (!swap) {
        const err = new Error("Swap request not found");
        err.status = 404;
        throw err;
    }

    swap.status = "rejected";
    swap.decisionBy = adminId;
    swap.decisionAt = new Date();
    await swap.save();

    return swap;
}

async function cancelSwap({ businessId, swapId, userId }) {
    const swap = await SwapRequest.findOne({ _id: swapId, businessId, status: "pending" });
    if (!swap) {
        const err = new Error("Swap request not found");
        err.status = 404;
        throw err;
    }
    if (String(swap.requestedBy) !== String(userId)) {
        const err = new Error("Forbidden");
        err.status = 403;
        throw err;
    }

    swap.status = "canceled";
    await swap.save();
    return swap;
}

module.exports = { createSwap, listSwaps, listMySwaps, approveSwap, rejectSwap, cancelSwap };
