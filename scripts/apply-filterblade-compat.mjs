#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const compatibilityPatch = fileURLToPath(new URL('../patches/filterblade-mcp-compat.patch', import.meta.url));

export function applyCompatibility(installDir, patch = compatibilityPatch) {
  const git = args => execFileSync('git', ['-C', path.resolve(installDir), ...args], { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  const accepts = args => { try { git(args); return true; } catch { return false; } };
  if (accepts(['apply', '--reverse', '--check', patch])) return 'already-applied';
  if (!accepts(['apply', '--check', patch])) {
    throw new Error('FilterBlade compatibility patch conflicts with this installation. Local changes were preserved; use a clean InstallDir at the pinned revision.');
  }
  git(['apply', patch]);
  return 'applied';
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw new Error('Usage: node scripts/apply-filterblade-compat.mjs <install-dir>');
  console.log(`FilterBlade compatibility: ${applyCompatibility(process.argv[2])}`);
}
