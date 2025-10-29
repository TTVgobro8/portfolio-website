const localtunnel = require('localtunnel');

(async () => {
  try {
    const tunnel = await localtunnel({ port: 3000 });
    console.log('LOCALTUNNEL_URL=' + tunnel.url);
    tunnel.on('close', () => {
      console.log('Tunnel closed');
      process.exit(0);
    });
    // Keep process alive
  } catch (err) {
    console.error('Failed to start localtunnel:', err);
    process.exit(1);
  }
})();
