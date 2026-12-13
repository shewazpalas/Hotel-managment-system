/**
 * Handles requests that match no route and forwards a 404 Error to errorHandler.
 */
const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
};

export default notFound;

