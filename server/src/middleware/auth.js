const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
    const cookieName = process.env.COOKIE_NAME || "sm_token";

    // token מה-cookie
    const tokenFromCookie = req.cookies?.[cookieName];

    // אופציונלי: לתמוך גם ב-Authorization Bearer
    const auth = req.headers.authorization || "";
    const tokenFromHeader = auth.startsWith("Bearer ") ? auth.slice(7) : null;

    const token = tokenFromCookie || tokenFromHeader;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized (no token)" });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.user = payload; // { sub, email, role, businessId, ... }
        return next();
    } catch (err) {
        return res.status(401).json({ message: "Unauthorized (bad token)" });
    }
}

module.exports = { requireAuth };
