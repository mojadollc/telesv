// ============================================================
// TELECENTRIX — PM2 Ecosystem Configuration
// File: /var/www/telecentrix/deployment/ecosystem.config.js
//
// Usage:
//   pm2 start deployment/ecosystem.config.js
//   pm2 reload deployment/ecosystem.config.js --update-env
//   pm2 save
//   pm2 startup   (run the printed command as root)
// ============================================================

module.exports = {
  apps: [
    // ── Next.js application server ──────────────────────────
    {
      name: "telecentrix",
      script: "node_modules/.bin/next",
      args: "start",
      cwd: "/var/www/telecentrix",

      // Cluster mode: one process per CPU core
      // For a 2-vCPU VPS use instances: 2 to leave headroom
      instances: 2,
      exec_mode: "cluster",

      // Environment — secrets loaded from .env.production.local
      // Do NOT put secrets here; PM2 logs are readable
      env: {
        NODE_ENV: "production",
        PORT: 3004,
      },

      // Memory guard — restart if process exceeds limit
      max_memory_restart: "512M",

      // Logs
      error_file: "/var/log/telecentrix/app-error.log",
      out_file:   "/var/log/telecentrix/app-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,

      // Restart policy
      restart_delay: 3000,       // wait 3s before restart
      max_restarts: 10,          // stop restarting after 10 failures
      min_uptime: "10s",         // must stay up 10s to count as stable
      autorestart: true,

      // Graceful shutdown — wait for in-flight requests
      kill_timeout: 10000,       // 10s to finish requests before SIGKILL
      listen_timeout: 8000,      // 8s for new instance to start listening

      // Health check — PM2 will restart if /api/health returns non-2xx
      // Requires pm2-health or manual monitoring (see DEPLOYMENT.md)
    },

    // ── BullMQ notification worker ───────────────────────────
    {
      name: "telecentrix-worker",
      script: "node_modules/.bin/tsx",
      args: "--env-file=.env.production.local src/lib/notifications/worker.ts",
      cwd: "/var/www/telecentrix",

      // Single fork — worker uses Redis queues, not HTTP
      instances: 1,
      exec_mode: "fork",

      env: {
        NODE_ENV: "production",
      },

      max_memory_restart: "256M",

      error_file: "/var/log/telecentrix/worker-error.log",
      out_file:   "/var/log/telecentrix/worker-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",

      restart_delay: 5000,
      max_restarts: 10,
      min_uptime: "10s",
      autorestart: true,
      kill_timeout: 15000,       // allow worker to drain queue on shutdown
    },
  ],
};
