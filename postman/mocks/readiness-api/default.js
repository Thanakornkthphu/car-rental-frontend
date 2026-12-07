const http = require('node:http');
let mode = 'normal';
let calls = 0;
http.createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  function json(status, value) {
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(value));
  }
  if (path === '/__control') {
    if (request.method === 'POST') {
      if (!['normal', 'error', 'html', 'slow'].includes(request.body?.mode)) return json(400, { message: 'Unknown test mode' });
      mode = request.body.mode;
    }
    return json(200, { mode, calls });
  }
  if (request.method === 'GET' && (path === '/cars' || path.startsWith('/cars/'))) {
    calls++;
    if (mode === 'error') return json(503, { statusCode: 503, message: 'Service unavailable', error: 'Service Unavailable' });
    if (mode === 'html') {
      response.writeHead(502, { 'Content-Type': 'text/html' });
      return response.end('<h1>Upstream unavailable</h1>');
    }
    const reply = () => path === '/cars' ? json(200, []) : json(404, { statusCode: 404, message: 'Car not found' });
    if (mode !== 'slow') return reply();
    const timer = setTimeout(reply, 32_000);
    response.on('close', () => clearTimeout(timer));
    return;
  }
  return json(501, { message: 'This readiness mock does not model that operation' });
}).listen(process.env.PORT || 4500);
