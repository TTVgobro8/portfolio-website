const ngrok = require('ngrok');

(async () => {
  try {
    const url = await ngrok.connect({ addr: 3000 });
    console.log('NGROK_TUNNEL_URL=' + url);
    console.log('If you want to stop the tunnel, press CTRL+C in this terminal or run ngrok.disconnect()');
  } catch (err) {
    console.error('Failed to start ngrok tunnel:', err);
    process.exit(1);
  }
})();
