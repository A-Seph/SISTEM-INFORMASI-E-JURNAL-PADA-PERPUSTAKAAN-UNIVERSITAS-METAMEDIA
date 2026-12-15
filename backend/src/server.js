const app = require('./app');
const appConfig = require('./config/app');
const { sequelize, testConnection } = require('./config/database');
const { ensureStorageDirs } = require('./config/storage');

async function start() {
  try {
    ensureStorageDirs();
    await testConnection();
    console.log('[DATABASE] Koneksi MySQL berhasil.');

    const server = app.listen(appConfig.port, () => {
      console.log(`[SERVER] ${appConfig.appName}`);
      console.log(`[SERVER] Berjalan di http://localhost:${appConfig.port} (${appConfig.nodeEnv})`);
    });

    const shutdown = async (signal) => {
      console.log(`\n[SERVER] Menerima ${signal}, menutup koneksi...`);
      server.close(async () => {
        await sequelize.close();
        console.log('[SERVER] Berhenti dengan aman.');
        process.exit(0);
      });
    };

    ['SIGINT', 'SIGTERM'].forEach((signal) => {
      process.on(signal, () => shutdown(signal));
    });
  } catch (error) {
    console.error('[FATAL] Gagal menjalankan server:', error.message);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason) => {
  console.error('[UNHANDLED REJECTION]', reason);
});

start();
