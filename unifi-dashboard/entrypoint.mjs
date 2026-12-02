import { existsSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import http from 'node:http';

const OPTIONS_PATH = '/data/options.json';
const INTERNAL_PORT = 3001;
const PUBLIC_PORT = 3000;

if (existsSync(OPTIONS_PATH)) {
  try {
    const raw = readFileSync(OPTIONS_PATH, 'utf8');
    const opts = JSON.parse(raw);
    for (const [key, val] of Object.entries(opts)) {
      if (val !== undefined && val !== null && val !== '') {
        process.env[key] = String(val);
      }
    }
  } catch (err) {
    console.error('[ha-entrypoint] Failed to parse /data/options.json:', err);
  }
}

process.env.DATA_DIR = '/data';
process.env.PORT = String(INTERNAL_PORT);
process.env.HOSTNAME = '127.0.0.1';
process.env.NODE_ENV = 'production';

const child = spawn('node', ['server.js'], {
  stdio: 'inherit',
  env: process.env,
});

// Strip X-Frame-Options: DENY so Home Assistant's Webpage card iframe can embed the dashboard
const proxy = http.createServer((req, res) => {
  const upstream = http.request(
    {
      hostname: '127.0.0.1',
      port: INTERNAL_PORT,
      path: req.url,
      method: req.method,
      headers: req.headers,
    },
    (upRes) => {
      const headers = { ...upRes.headers };
      delete headers['x-frame-options'];
      res.writeHead(upRes.statusCode ?? 502, headers);
      upRes.pipe(res);
    },
  );
  upstream.on('error', (err) => {
    if (!res.headersSent) res.writeHead(502);
    res.end(`Upstream error: ${err.message}`);
  });
  req.pipe(upstream);
});

proxy.listen(PUBLIC_PORT, '0.0.0.0');

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => {
    proxy.close();
    child.kill(sig);
  });
}

child.on('exit', (code, signal) => {
  proxy.close();
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
