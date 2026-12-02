import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Client } from '../vendor/pob2-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js';
import { StdioClientTransport } from '../vendor/pob2-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const client = new Client({ name: 'poe2assistant-smoke', version: '1.0.0' });
const transport = new StdioClientTransport({
  command: 'bash', args: [`${root}scripts/start-pob2-mcp.sh`], cwd: tmpdir(),
});
async function call(name, args = {}) {
  const result = await client.callTool({ name, arguments: args }, undefined, { timeout: 120000 });
  assert.ok(!result.isError, `${name}: ${JSON.stringify(result)}`);
  const data = JSON.parse(result.content.filter(c => c.type === 'text').map(c => c.text).join('\n'));
  assert.notEqual(data.ok, false, `${name}: ${JSON.stringify(data)}`);
  return data;
}
try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  for (const name of ['lua_ping', 'lua_load_build', 'lua_get_stats', 'search_tree_nodes']) {
    assert.ok(tools.some(t => t.name === name), `Missing tool: ${name}`);
  }
  assert.equal((await call('lua_ping')).alive, true);
  const buildCode = readFileSync(`${root}vendor/pob2-mcp/tests/fixtures/sample-build.code.txt`, 'utf8').trim();
  await call('lua_load_build', { buildCode, name: 'Upstream test fixture (not a current player)' });
  const baseline = await call('lua_get_stats', { fields: ['Life', 'TotalDPS'] });
  assert.ok(Number.isFinite(baseline.stats.TotalDPS) && baseline.stats.TotalDPS > 0);
  assert.ok(Number.isFinite(baseline.stats.Life) && baseline.stats.Life > 0);
  console.log(JSON.stringify({ tools: tools.length, baseline }));
  await call('lua_set_level', { level: 90 });
  const changed = await call('lua_get_stats', { fields: ['Life', 'TotalDPS'] });
  assert.ok(changed.stats.Life > baseline.stats.Life, 'Changing level must recalculate life');
  await call('lua_load_build', { buildCode, name: 'Upstream test fixture (not a current player)' });
  assert.deepEqual(await call('lua_get_stats', { fields: ['Life', 'TotalDPS'] }), baseline);
  const nodes = await call('search_tree_nodes', { query: 'Life', limit: 3 });
  assert.ok(JSON.stringify(nodes).includes('Life'), 'Tree search must return matching data');
  console.log(JSON.stringify({ changed, nodes }));
  console.log('PASS: MCP discovery, live load/recalculation/restore and passive-tree lookup from another cwd.');
} finally {
  await client.close();
}
