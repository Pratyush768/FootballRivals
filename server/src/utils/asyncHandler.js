// Wraps an async route handler so any thrown error goes to Express's
// error-handling middleware automatically — no try/catch in every controller.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next)
