import { existsSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';

const OPTIONS_PATH = '/data/options.json';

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
process.env.PORT = '3000';
process.env.HOSTNAME = '0.0.0.0';
process.env.NODE_ENV = 'production';

const child = spawn('node', ['server.js'], {
  stdio: 'inherit',
  env: process.env,
});

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => child.kill(sig));
}

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
