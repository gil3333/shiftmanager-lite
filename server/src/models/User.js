const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        businessId: { type: mongoose.Schema.Types.ObjectId, ref: "Business", required: true, index: true },
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, lowercase: true, trim: true, index: true },
        passwordHash: { type: String, required: true },
        role: { type: String, enum: ["admin", "employee"], default: "employee" },
        isActive: { type: Boolean, default: true }
    },
    { timestamps: true }
);

// ייחודיות אימייל בתוך עסק (multi-tenant נכון)
userSchema.index({ businessId: 1, email: 1 }, { unique: true });

module.exports = mongoose.model("User", userSchema);
