'use strict';

/**
 * Vercel serverless entry point.
 *
 * `pnpm build` compiles TypeScript to `dist/`, then Vercel bundles this file
 * with the compiled app. Exporting the Express app directly gives the runtime
 * an unambiguous request handler.
 */
const entry = require('../dist/index.js');

module.exports = entry.default || entry;
