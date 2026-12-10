/**
 * ─── PM2 ─────────────────────────────────────────────────────────────────────
 *
 * PM2 process file: serves the built SPA (dist/client) with PM2's built-in
 * static server. No Node server code is needed; unknown paths fall back to
 * index.html so deep links and refreshes work.
 *
 *   pnpm install --frozen-lockfile
 *   pnpm build:prod            # or build:dev on the development server;
 *                              # .env.production / .env.development are baked in
 *   pm2 start ecosystem.config.cjs
 *   pm2 save && pm2 startup    # keep it running across reboots (once per server)
 *
 * After a new build there is nothing to reload: files are read from disk on
 * each request. Restart only after changing this file:
 *   pm2 restart ecosystem.config.cjs --update-env
 *
 * Port and name can be overridden per server without editing this file:
 *   PORT=4001 APP_NAME=fe-spa-template-dev pm2 start ecosystem.config.cjs
 * ─────────────────────────────────────────────────────────────────────────────
 */
const path = require("node:path")

module.exports = {
  apps: [
    {
      name: process.env.APP_NAME || "fe-spa-template",
      script: "serve",
      cwd: __dirname,
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      max_restarts: 10,
      restart_delay: 2000,
      time: true,
      env: {
        PM2_SERVE_PATH: path.join(__dirname, "dist/client"),
        PM2_SERVE_PORT: Number(process.env.PORT) || 4000,
        PM2_SERVE_HOST: process.env.HOST || "0.0.0.0",
        PM2_SERVE_SPA: "true",
        PM2_SERVE_HOMEPAGE: "/index.html",
      },
    },
  ],
}
