import { createApp } from './src/server/app';

const isProd = process.env.NODE_ENV === 'production';

const PORT =
  isProd && !process.env.NGINX_PORT
    ? Number(process.env.PORT) || 3000
    : 3000;

async function startServer() {
  const app = await createApp();

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
