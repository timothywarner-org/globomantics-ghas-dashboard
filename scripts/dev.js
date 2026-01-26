/**
 * Dev process orchestrator.
 *
 * Starts server and client, and exits cleanly on Ctrl+C.
 */

import { spawn } from 'node:child_process';

const children = new Map();
let shuttingDown = false;

function spawnProcess(name, command) {
  const child = spawn(command, {
    stdio: 'inherit',
    shell: true,
    env: process.env,
  });

  children.set(name, child);

  child.on('exit', (code, signal) => {
    if (shuttingDown) {
      return;
    }

    // If one process exits unexpectedly, stop the others and propagate failure.
    const exitCode = code ?? (signal ? 1 : 0);
    if (exitCode !== 0) {
      shutdown(`child:${name}`, exitCode);
    }
  });
}

function shutdown(source, exitCode = 0) {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;

  for (const child of children.values()) {
    if (child.exitCode == null) {
      child.kill('SIGINT');
    }
  }

  // Force close if a child refuses to exit.
  setTimeout(() => {
    for (const child of children.values()) {
      if (child.exitCode == null) {
        child.kill('SIGKILL');
      }
    }
    process.exit(exitCode);
  }, 2000);
}

process.on('SIGINT', () => shutdown('SIGINT', 0));
process.on('SIGTERM', () => shutdown('SIGTERM', 0));

spawnProcess('server', 'npm run dev:server');
spawnProcess('client', 'npm run dev:client');
