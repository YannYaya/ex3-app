const http = require('node:http');
const os = require('node:os');

const VERSION = process.env.APP_VERSION || '1.0';
const items = [{ id: 1, nom: 'Clavier' }, { id: 2, nom: 'Souris' }];
let requests = 0;

function handler(req, res) {
  requests += 1;
  const url = new URL(req.url, 'http://localhost');
  const send = (code, body, type = 'application/json') => {
    res.writeHead(code, { 'Content-Type': type });
    res.end(typeof body === 'string' ? body : JSON.stringify(body));
  };
  if (url.pathname === '/') return send(200, { service: 'catalogue', version: VERSION, instance: os.hostname() });
  if (url.pathname === '/health') return send(500, { status: 'ok' });
  if (url.pathname === '/produits') return send(200, items);
  if (url.pathname === '/metrics') return send(200, `app_requests_total ${requests}\n`, 'text/plain; version=0.0.4');
  return send(404, { error: 'introuvable' });
}

const server = http.createServer(handler);
if (require.main === module) {
  server.listen(3000, () => console.log('catalogue sur le port 3000'));
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}
module.exports = server;
