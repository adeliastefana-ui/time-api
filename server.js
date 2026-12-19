// Встроенный модуль Node.js позволяет обойтись без сторонних пакетов.
const http = require('node:http');
const page = require('node:fs').readFileSync(__dirname + '/index.html');
const version = '1.0';
// На хостинге порт задаёт платформа. Дома используем порт 3000.
const port = Number(process.env.PORT || 3000);
const server = http.createServer((req, res) => {
  // При повторном запросе клиент должен получить новое время.
  res.setHeader('Cache-Control', 'no-store');
  const path = req.url.split('?')[0];
  console.log(req.method, path);
  function json(code, data) {
    res.writeHead(code, {'Content-Type': 'application/json; charset=utf-8'});
    res.end(JSON.stringify(data));
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return json(405, {error: 'Method not allowed'});
  }
  if (path === '/') {
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
    return res.end(page);
  }
  if (path === '/api/health') return json(200, {status:'ok', version});
  if (path === '/api/time') {
    // Оба представления вычисляются для одного момента на сервере.
    const now = new Date();
    return json(200, {
      utc: now.toISOString(),
      moscow: now.toLocaleString('ru-RU', {timeZone:'Europe/Moscow'}),
      unix: Math.floor(now.getTime()/1000)
    });
  }
  return json(404, {error:'Not found'});
});
server.listen(port, '0.0.0.0', () => console.log('Listening on port', port));
