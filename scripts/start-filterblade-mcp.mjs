#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

export const projectRoot = path.resolve(process.env.FILTERBLADE_PROJECT_ROOT ?? fileURLToPath(new URL('../', import.meta.url)));
export const localRoot = process.env.LOCALAPPDATA ?? path.join(homedir(), 'AppData', 'Local');
export const installRoot = path.resolve(process.env.FILTERBLADE_MCP_DIR ?? path.join(localRoot, 'filterblade-mcp'));
export const serverPath = path.join(installRoot, 'dist', 'mcp', 'server.js');
export const portableChrome = path.join(localRoot, 'filterblade-mcp-tooling', 'chrome-win64', 'chrome.exe');

export function serverEnvironment() {
  return {
    ...process.env,
    FILTERBLADE_PROJECT_ROOT: projectRoot,
    FILTERBLADE_BACKGROUND: "1",
    ...(process.env.FILTERBLADE_CHROME_PATH ? {} : existsSync(portableChrome) ? { FILTERBLADE_CHROME_PATH: portableChrome } : {}),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!existsSync(serverPath)) throw new Error('FilterBlade MCP is not built. See FILTERBLADE.md.');
  const child = spawn(process.execPath, [serverPath], {
    cwd: projectRoot, env: serverEnvironment(), stdio: 'inherit', windowsHide: true,
  });
  child.on('error', error => { console.error(error.message); process.exitCode = 1; });
  child.on('exit', (code) => { process.exitCode = code ?? 1; });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => { child.kill(signal); });
  }
}
