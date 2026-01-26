/**
 * Kill any processes listening on common dev ports.
 * Intended for local development only.
 */

import { execSync } from 'node:child_process';

const ports = [3001, 5173, 5174, 5175];

function log(message) {
  console.log(`[kill-ports] ${message}`);
}

function killWindows(port) {
  try {
    const output = execSync(`netstat -ano | findstr :${port}`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });

    const pids = new Set();
    for (const line of output.split(/\r?\n/)) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 5) {
        const pid = parts[parts.length - 1];
        if (pid && pid !== '0') {
          pids.add(pid);
        }
      }
    }

    if (pids.size === 0) {
      return;
    }

    for (const pid of pids) {
      execSync(`taskkill /PID ${pid} /F`, {
        stdio: ['ignore', 'ignore', 'ignore'],
      });
      log(`Closed PID ${pid} on port ${port}.`);
    }
  } catch {
    // No listeners found; ignore.
  }
}

function killUnix(port) {
  try {
    const output = execSync(`lsof -ti tcp:${port}`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const pids = output
      .split(/\r?\n/)
      .map((pid) => pid.trim())
      .filter(Boolean);

    if (pids.length === 0) {
      return;
    }

    for (const pid of pids) {
      execSync(`kill -9 ${pid}`, {
        stdio: ['ignore', 'ignore', 'ignore'],
      });
      log(`Closed PID ${pid} on port ${port}.`);
    }
  } catch {
    // No listeners found; ignore.
  }
}

for (const port of ports) {
  if (process.platform === 'win32') {
    killWindows(port);
  } else {
    killUnix(port);
  }
}
