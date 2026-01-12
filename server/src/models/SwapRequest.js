const mongoose = require("mongoose");

const swapRequestSchema = new mongoose.Schema(
    {
        businessId: { type: mongoose.Schema.Types.ObjectId, ref: "Business", required: true, index: true },
        shiftId: { type: mongoose.Schema.Types.ObjectId, ref: "Shift", required: true, index: true },

        requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        requestedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

        message: { type: String, default: "" },

        status: { type: String, enum: ["pending", "approved", "rejected", "canceled"], default: "pending" },
        decisionBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
        decisionAt: { type: Date, default: null }
    },
    { timestamps: true }
);

swapRequestSchema.index({ businessId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model("SwapRequest", swapRequestSchema);
