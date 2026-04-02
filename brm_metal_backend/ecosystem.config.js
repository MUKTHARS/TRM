module.exports = {
    apps: [
        {
            name: 'brm-backend',
            script: './dist/server.js',
            instances: 1,
            exec_mode: 'cluster',
            env: {
                NODE_ENV: 'development',
                PORT: process.env.PORT || 3001,
                SERVER_HOST: process.env.SERVER_HOST || '0.0.0.0',
                FRONTEND_URL: process.env.FRONTEND_URL || 'https://dev.titanforgemetals.co.uk',
                FRONTEND_HOST: process.env.FRONTEND_HOST || 'localhost',
                FRONTEND_PORT: process.env.FRONTEND_PORT || 3000,
                REDIS_HOST: process.env.REDIS_HOST || 'localhost',
                REDIS_PORT: process.env.REDIS_PORT || 6379,
            },
            env_production: {
                NODE_ENV: 'production',
                PORT: process.env.PORT || 3001,
                SERVER_HOST: process.env.SERVER_HOST || '0.0.0.0',
                FRONTEND_URL: process.env.FRONTEND_URL || 'https://dev.titanforgemetals.co.uk',
                FRONTEND_HOST: process.env.FRONTEND_HOST || 'localhost',
                FRONTEND_PORT: process.env.FRONTEND_PORT || 3000,
                REDIS_HOST: process.env.REDIS_HOST || 'localhost',
                REDIS_PORT: process.env.REDIS_PORT || 6379,
            },
            error_file: './logs/pm2-error.log',
            out_file: './logs/pm2-out.log',
            log_file: './logs/pm2-combined.log',
            time: true,
            max_memory_restart: '1G',
            autorestart: true,
            watch: false,
            max_restarts: 10,
            min_uptime: '10s',
            listen_timeout: 10000,
            kill_timeout: 5000
        }
    ]
};
