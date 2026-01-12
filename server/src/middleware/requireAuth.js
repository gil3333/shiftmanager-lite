import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
    const token = req.cookies?.sm_token; // <-- cookie שאתה שולח

    if (!token) {
        return res.status(401).json({ message: "Unauthorized (no token)" });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.user = payload; // payload מכיל email/role/businessId וכו'
        next();
    } catch (err) {
        return res.status(401).json({ message: "Unauthorized (bad token)" });
    }
}
