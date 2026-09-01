#!/usr/bin/env node
/**
 * Tiny wrapper that runs the API and the dashboard in parallel with colored,
 * prefixed logs and a single Ctrl+C shutdown.
 *
 * Usage: node scripts/dev.mjs
 */
import { spawn } from 'node:child_process';

const RESET = '\x1b[0m';
const DIM = '\x1b[2m';
const CYAN = '\x1b[36m';
const MAGENTA = '\x1b[35m';

function prefix(color, label) {
    return (data) => {
        const text = data.toString();
        const lines = text.split('\n').filter((l) => l.length > 0);
        for (const line of lines) {
            process.stdout.write(`${color}[${label}]${RESET} ${DIM}${line}${RESET}\n`);
        }
    };
}

function spawnLogged(label, color, cmd, args, opts = {}) {
    // detached: true + setsid puts each child in its own process group so we
    // can signal the whole tree with process.kill(-pid) on shutdown.
    const child = spawn(cmd, args, {
        cwd: process.cwd(),
        env: process.env,
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: true,
        ...opts,
    });
    child.stdout.on('data', prefix(color, label));
    child.stderr.on('data', prefix(color, label));
    child.on('exit', (code, signal) => {
        if (signal === 'SIGTERM' || signal === 'SIGINT') return;
        process.stdout.write(`${color}[${label}]${RESET} exited with code ${code}\n`);
        for (const other of Object.values(children)) {
            if (other && other.pid && !other.killed) {
                try { process.kill(-other.pid, 'SIGTERM'); } catch {}
            }
        }
        process.exit(code ?? 0);
    });
    return child;
}

const children = {
    api: spawnLogged('api ', MAGENTA, 'cargo', ['run', '-p', 'Sentrix'], {
        env: { ...process.env, SERVER_PORT: '8080' },
    }),
    web: spawnLogged('web ', CYAN, 'pnpm', ['--dir', 'frontend', 'dev']),
};

let shuttingDown = false;
const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    process.stdout.write(`\n${DIM}Received ${signal}, shutting down...${RESET}\n`);
    for (const child of Object.values(children)) {
        if (child.pid && !child.killed) {
            try { process.kill(-child.pid, 'SIGTERM'); } catch {}
        }
    }
    setTimeout(() => {
        for (const child of Object.values(children)) {
            if (child.pid && !child.killed) {
                try { process.kill(-child.pid, 'SIGKILL'); } catch {}
            }
        }
        process.exit(0);
    }, 1500).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
