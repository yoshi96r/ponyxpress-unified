// 🔧 PM2 Ecosystem Configuration for PonyXpress
module.exports = {
  apps: [
    {
      name: 'ponyxpress-backend',
      script: 'fixed-backend-server.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
        USPS_PORT: 3002,
        FAIRFLOW_PORT: 3003
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
        USPS_PORT: 3002,
        FAIRFLOW_PORT: 3003
      },
      log_file: './logs/combined.log',
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      max_memory_restart: '1G',
      restart_delay: 4000,
      max_restarts: 10,
      min_uptime: '10s',
      watch: false,
      ignore_watch: ['node_modules', 'logs'],
      watch_options: {
        followSymlinks: false
      },
      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 8000
    }
  ],

  deploy: {
    production: {
      user: 'deploy',
      host: 'your-production-server.com',
      ref: 'origin/main',
      repo: 'git@github.com:yourusername/ponyxpress.git',
      path: '/var/www/ponyxpress',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': ''
    }
  }
};
