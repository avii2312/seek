// PM2 Configuration for cPanel Node.js deployment
module.exports = {
  apps: [
    {
      name: 'seekho-api',
      script: './dist/index.js',
      cwd: '/home/YOUR_CPANEL_USER/seekho-server',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '256M',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
    },
  ],
};
