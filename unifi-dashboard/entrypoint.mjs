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

function buildIngressShim(prefix) {
  const p = JSON.stringify(prefix);
  return `<script>(function(){
  var P = ${p};
  function rw(u) {
    if (typeof u !== 'string') return u;
    if (u.charAt(0) === '/' && u.charAt(1) !== '/') {
      if (u === P || u.indexOf(P + '/') === 0) return u;
      return P + u;
    }
    try {
      var parsed = new URL(u, window.location.origin);
      if (parsed.origin === window.location.origin && parsed.pathname.indexOf(P + '/') !== 0 && parsed.pathname !== P) {
        return P + parsed.pathname + parsed.search + parsed.hash;
      }
    } catch (e) {}
    return u;
  }
  var origFetch = window.fetch;
  window.fetch = function(input, init) {
    if (typeof input === 'string') {
      input = rw(input);
    } else if (typeof URL !== 'undefined' && input instanceof URL && input.origin === window.location.origin) {
      input = new URL(rw(input.pathname + input.search + input.hash), window.location.origin);
    } else if (typeof Request !== 'undefined' && input instanceof Request) {
      var u = new URL(input.url);
      if (u.origin === window.location.origin) {
        var next = rw(u.pathname + u.search + u.hash);
        if (next !== u.pathname + u.search + u.hash) {
          input = new Request(window.location.origin + next, input);
        }
      }
    }
    return origFetch.call(this, input, init);
  };
  var origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url) {
    var args = Array.prototype.slice.call(arguments);
    if (typeof args[1] === 'string') args[1] = rw(args[1]);
    return origOpen.apply(this, args);
  };
  var origPush = history.pushState;
  history.pushState = function(state, title, url) {
    return origPush.call(this, state, title, url ? rw(String(url)) : url);
  };
  var origReplace = history.replaceState;
  history.replaceState = function(state, title, url) {
    return origReplace.call(this, state, title, url ? rw(String(url)) : url);
  };
})();</script>`;
}

function rewriteHtml(html, prefix) {
  const shim = buildIngressShim(prefix);
  let out = html.replace(/<head([^>]*)>/i, `<head$1>${shim}`);
  out = out.replace(/\b(href|src|action)="\/(?!\/)/gi, `$1="${prefix}/`);
  out = out.replace(/"\/_next\//g, `"${prefix}/_next/`);
  return out;
}

const proxy = http.createServer((req, res) => {
  const rawIngress = req.headers['x-ingress-path'];
  const prefix = typeof rawIngress === 'string' ? rawIngress.replace(/\/+$/, '') : '';

  const reqHeaders = { ...req.headers };
  if (prefix) {
    // Request uncompressed responses when rewriting HTML for Ingress
    delete reqHeaders['accept-encoding'];
  }

  const upstream = http.request(
    {
      hostname: '127.0.0.1',
      port: INTERNAL_PORT,
      path: req.url,
      method: req.method,
      headers: reqHeaders,
    },
    (upRes) => {
      const headers = { ...upRes.headers };
      delete headers['x-frame-options'];

      if (prefix && typeof headers.location === 'string') {
        if (headers.location.startsWith('/') && !headers.location.startsWith('//') && !headers.location.startsWith(prefix)) {
          headers.location = prefix + headers.location;
        }
      }

      const contentType = String(headers['content-type'] ?? '');
      if (prefix && contentType.includes('text/html')) {
        const chunks = [];
        upRes.on('data', (c) => chunks.push(c));
        upRes.on('end', () => {
          const body = rewriteHtml(Buffer.concat(chunks).toString('utf8'), prefix);
          delete headers['content-length'];
          res.writeHead(upRes.statusCode ?? 502, headers);
          res.end(body);
        });
        return;
      }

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
