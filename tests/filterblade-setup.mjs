import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { configureFilterBlade } from '../scripts/configure-filterblade-mcp.mjs';

function fixture(run) {
  const root = mkdtempSync(path.join(tmpdir(), 'poe2-filterblade-'));
  try { return run(root); }
  finally {
    assert.equal(path.dirname(root), path.resolve(tmpdir()));
    assert.ok(path.basename(root).startsWith('poe2-filterblade-'));
    rmSync(root, { recursive: true, force: true });
  }
}

test('preserves PoB and other settings, supports paths with spaces, and is repeatable', () => fixture(root => {
  mkdirSync(path.join(root,'.codex'));
  mkdirSync(path.join(root,'.cursor'));
  const existing = { extra: 'keep', mcpServers: { pob2: { command: 'bash', args: ['existing launcher'] } } };
  for (const file of ['.mcp.json','.cursor/mcp.json']) writeFileSync(path.join(root,file),JSON.stringify(existing));
  const previous = '[mcp_servers.pob2]\ncommand = "bash"\nargs = ["existing launcher"]\n';
  writeFileSync(path.join(root,'.codex/config.toml'),previous);
  const dependency = path.join(root,'dependency with spaces');
  const chrome = path.join(root,'Chrome with spaces','chrome.exe');
  configureFilterBlade(root,dependency,chrome);
  const first = readFileSync(path.join(root,'.codex/config.toml'),'utf8');
  configureFilterBlade(root,dependency,chrome);
  assert.equal(readFileSync(path.join(root,'.codex/config.toml'),'utf8'),first);
  assert.ok(first.startsWith(previous));
  assert.equal(first.match(/\[mcp_servers\.filterblade\]/g).length,1);
  for (const file of ['.mcp.json','.cursor/mcp.json']) {
    const config = JSON.parse(readFileSync(path.join(root,file),'utf8'));
    assert.equal(config.extra,'keep');
    assert.deepEqual(config.mcpServers.pob2,existing.mcpServers.pob2);
    assert.equal(config.mcpServers.filterblade.env.FILTERBLADE_MCP_DIR,dependency.replaceAll('\\','/'));
    assert.equal(config.mcpServers.filterblade.env.FILTERBLADE_CHROME_PATH,chrome.replaceAll('\\','/'));
  }
}));

test('keeps independently configured FilterBlade entries', () => fixture(root => {
  mkdirSync(path.join(root,'.codex'));
  const json = '{"mcpServers":{"filterblade":{"command":"custom-server","args":[]}}}';
  const toml = '[mcp_servers.filterblade]\ncommand = "custom-server"\n';
  writeFileSync(path.join(root,'.mcp.json'),json);
  writeFileSync(path.join(root,'.codex/config.toml'),toml);
  const messages = configureFilterBlade(root,path.join(root,'dependency'));
  assert.equal(readFileSync(path.join(root,'.mcp.json'),'utf8'),json);
  assert.equal(readFileSync(path.join(root,'.codex/config.toml'),'utf8'),toml);
  assert.equal(messages.filter(message=>message.startsWith('Preserved')).length,2);
}));

test('PoB registration preserves FilterBlade when installed second', () => fixture(root => {
  configureFilterBlade(root,path.join(root,'dependency'));
  const script = readFileSync(new URL('../scripts/setup-pob2-mcp.sh',import.meta.url),'utf8');
  const registration = script.match(/<<'JS'\r?\n([\s\S]*?)\r?\nJS/)[1];
  execFileSync(process.execPath,['--input-type=module','-',root],{input:registration});
  execFileSync(process.execPath,['--input-type=module','-',root],{input:registration});
  for (const file of ['.mcp.json','.cursor/mcp.json']) {
    const config = JSON.parse(readFileSync(path.join(root,file),'utf8'));
    assert.equal(config.mcpServers.pob2.command,'bash');
    assert.equal(config.mcpServers.filterblade.command,'node');
  }
  const toml = readFileSync(path.join(root,'.codex/config.toml'),'utf8');
  assert.equal(toml.match(/\[mcp_servers\.pob2\]/g).length,1);
  assert.equal(toml.match(/\[mcp_servers\.filterblade\]/g).length,1);
}));
