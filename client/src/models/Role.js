const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema(
    {
        businessId: { type: mongoose.Schema.Types.ObjectId, ref: "Business", required: true, index: true },
        name: { type: String, required: true, trim: true },
        isActive: { type: Boolean, default: true },
        createdBy: { type: String }, // req.user.sub
    },
    { timestamps: true }
);

roleSchema.index({ businessId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Role", roleSchema);
