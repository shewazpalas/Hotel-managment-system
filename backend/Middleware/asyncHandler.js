/**
 * Wraps an async Express route handler and forwards rejected/thrown errors to next().
 */
const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;

