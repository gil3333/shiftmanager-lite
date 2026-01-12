const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Business = require("../models/Business");
const User = require("../models/User");

function signToken(user) {
    return jwt.sign(
        {
            sub: String(user._id),
            email: user.email,
            role: user.role,
            businessId: String(user.businessId)
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}

async function registerAdmin({ businessName, name, email, password }) {
    // create business + admin
    const passwordHash = await bcrypt.hash(password, 10);

    // Temporary business (owner filled after creating user)
    const tempBusiness = await Business.create({ name: businessName, ownerUserId: new (require("mongoose")).Types.ObjectId() });

    const admin = await User.create({
        businessId: tempBusiness._id,
        name,
        email,
        passwordHash,
        role: "admin"
    });

    // update owner
    tempBusiness.ownerUserId = admin._id;
    await tempBusiness.save();

    return { business: tempBusiness, admin };
}

async function login({ email, password, businessId }) {
    const user = await User.findOne({ businessId, email: email.toLowerCase().trim(), isActive: true });
    if (!user) {
        const err = new Error("Bad credentials");
        err.status = 401;
        throw err;
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
        const err = new Error("Bad credentials");
        err.status = 401;
        throw err;
    }

    const token = signToken(user);
    return { user, token };
}

module.exports = { registerAdmin, login, signToken };
