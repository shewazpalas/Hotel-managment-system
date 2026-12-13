/**
 * Centralized Express error-handling middleware returning normalized JSON errors.
 */
const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err?.code === "P2002") {
        return res.status(400).json({
            message: err.uniqueMessage || "A record with this unique field already exists",
            error: err.uniqueMessage || "Duplicate value",
        });
    }

    if (err?.code === "P2025") {
        return res.status(404).json({
            message: "Record not found",
            error: err.message,
        });
    }

    const statusCode =
        err?.statusCode ||
        err?.status ||
        (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);

    const message = err?.message || "Internal server error";
    const payload = {
        message,
        error: err?.error || message,
    };

    if (process.env.NODE_ENV !== "production" && err?.stack) {
        payload.stack = err.stack;
    }

    console.error(`[Error] ${req.method} ${req.originalUrl} -> ${statusCode}:`, message);
    return res.status(statusCode).json(payload);
};

export default errorHandler;
