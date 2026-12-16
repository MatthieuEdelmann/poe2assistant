import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { applyCompatibility } from '../scripts/apply-filterblade-compat.mjs';
import { serverEnvironment } from '../scripts/start-filterblade-mcp.mjs';

function fixture(run) {
  const root = mkdtempSync(path.join(tmpdir(), 'poe2-compat-'));
  try { return run(root); }
  finally {
    assert.equal(path.dirname(root), path.resolve(tmpdir()));
    assert.ok(path.basename(root).startsWith('poe2-compat-'));
    rmSync(root, { recursive: true, force: true });
  }
}

const patch = 'diff --git a/server.txt b/server.txt\n--- a/server.txt\n+++ b/server.txt\n@@ -1 +1 @@\n-foreground\n+background\n';

test('patch applies once and preserves unrelated local baseline work', () => fixture(root => {
  const patchPath = path.join(root, 'compat.patch');
  writeFileSync(patchPath, patch);
  writeFileSync(path.join(root, 'server.txt'), 'foreground\n');
  writeFileSync(path.join(root, 'golden.filter'), 'approved baseline\n');
  assert.equal(applyCompatibility(root, patchPath), 'applied');
  assert.equal(applyCompatibility(root, patchPath), 'already-applied');
  assert.equal(readFileSync(path.join(root, 'server.txt'), 'utf8').replaceAll('\r\n', '\n'), 'background\n');
  assert.equal(readFileSync(path.join(root, 'golden.filter'), 'utf8'), 'approved baseline\n');
}));

test('patch conflicts preserve the original files', () => fixture(root => {
  const patchPath = path.join(root, 'compat.patch');
  writeFileSync(patchPath, patch);
  writeFileSync(path.join(root, 'server.txt'), 'custom local server\n');
  assert.throws(() => applyCompatibility(root, patchPath), /Local changes were preserved/);
  assert.equal(readFileSync(path.join(root, 'server.txt'), 'utf8'), 'custom local server\n');
}));

test('project launcher always enforces background mode', () => {
  const previous = process.env.FILTERBLADE_BACKGROUND;
  process.env.FILTERBLADE_BACKGROUND = '0';
  try { assert.equal(serverEnvironment().FILTERBLADE_BACKGROUND, '1'); }
  finally {
    if (previous == null) delete process.env.FILTERBLADE_BACKGROUND;
    else process.env.FILTERBLADE_BACKGROUND = previous;
  }
});
