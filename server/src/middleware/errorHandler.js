function errorHandler(err, req, res, next) {
    const status = err.status || 500;
    const message = err.message || "Server error";

    if (process.env.NODE_ENV !== "production") {
        console.error("ERROR:", err);
    }

    res.status(status).json({
        message,
        ...(process.env.NODE_ENV !== "production" ? { stack: err.stack } : {})
    });
}

module.exports = { errorHandler };
