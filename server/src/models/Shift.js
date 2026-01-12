const mongoose = require("mongoose");

const shiftSchema = new mongoose.Schema(
    {
        businessId: { type: mongoose.Schema.Types.ObjectId, ref: "Business", required: true, index: true },

        date: { type: String, required: true },       // YYYY-MM-DD
        startTime: { type: String, required: true },  // HH:mm
        endTime: { type: String, required: true },    // HH:mm

        roleLabel: { type: String, required: true, trim: true },
        assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

        status: { type: String, enum: ["scheduled", "completed", "canceled"], default: "scheduled" },
        notes: { type: String, default: "" },

        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
    },
    { timestamps: true }
);

shiftSchema.index({ businessId: 1, date: 1 });

module.exports = mongoose.model("Shift", shiftSchema);
