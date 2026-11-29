const http = require('node:http');
const { readFile } = require('node:fs/promises');
const path = require('node:path');

const publicDir = path.join(__dirname, 'public');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

function documentFor(url) {
  if (url === '/favicon.ico') return 'favicon.ico';
  if (url === '/') return 'index.html';
  if (url === '/plateforme') return 'pages/plateforme.html';
  if (url === '/test-sms') return 'test-sms.html';
  if (/^\/ecoles\/[a-z0-9-]+\/proprietaire\/?$/.test(url)) return 'pages/proprietaire.html';
  if (/^\/(support|facturation)(?:\/[a-zA-Z0-9_-]+)?\/?$/.test(url)) return 'index.html';
  if (/^\/(ecoles\/[a-z0-9-]+\/[a-z0-9-]+(?:\/[a-zA-Z0-9-]+)?|groupes\/[a-zA-Z0-9-]+)\/?$/.test(url)) {
    return 'index.html';
  }
  if (/^\/(?:js|css|js\/vendor)\/[a-z0-9.-]+$/.test(url)) return url.slice(1);
}

http.createServer(async (req, res) => {
  try {
    const file = documentFor(new URL(req.url, 'http://localhost').pathname);
    if (!file) throw new Error('Route inconnue');
    const content = await readFile(path.join(publicDir, file));
    res.writeHead(200, { 'Content-Type': file === 'favicon.ico' ? 'image/x-icon' : types[path.extname(file)] + '; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Page introuvable. Accueil SMS : /');
  }
}).listen(Number(process.env.SMS_PORT || 8080), '127.0.0.1', () => {
  console.log('SMS · http://127.0.0.1:' + (process.env.SMS_PORT || 8080));
});
