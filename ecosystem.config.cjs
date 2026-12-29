module.exports = {
  apps: [
    {
      name: "astrological-solutions",
      script: "server.js",
      instances: 1,
      exec_mode: "fork",
      cwd: __dirname,
      env: {
        NODE_ENV: "production",
        PORT: 3000
      },
      restart_delay: 2000,
      max_memory_restart: "512M",
      out_file: "./logs/out.log",
      error_file: "./logs/error.log",
      merge_logs: true
    }
  ]
};