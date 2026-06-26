/**
 * Async Handler Utility
 * Membungkus async function untuk menangani error secara otomatis
 */
const asyncHandler = (fn) => (req, res, next) => 
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
