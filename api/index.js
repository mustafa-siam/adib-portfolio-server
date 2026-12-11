'use strict';

/**
 * Vercel serverless entry point.
 *
 * `pnpm build` compiles TypeScript to `dist/`, then Vercel bundles this file
 * with the compiled app. Exporting the Express app directly gives the runtime
 * an unambiguous request handler.
 */

let handler;
let initError;

try {
  const entry = require('../dist/index.js');
  handler = entry && entry.default ? entry.default : entry;

  if (typeof handler !== 'function') {
    throw new Error('dist/index.js did not export a request handler');
  }
} catch (error) {
  initError = error;
  console.error('Failed to initialize the Express app:', error);
}

module.exports = function vercelHandler(req, res) {
  // Without this guard a module-level throw (for example a failed env
  // validation) shows up as an opaque FUNCTION_INVOCATION_FAILED.
  if (initError) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(
      JSON.stringify({
        error: 'Server initialization failed',
        message: initError.message,
      })
    );
    return;
  }

  return handler(req, res);
};
