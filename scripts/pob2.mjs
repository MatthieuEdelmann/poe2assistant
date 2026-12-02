#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Client } from '../vendor/pob2-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js';
import { StdioClientTransport } from '../vendor/pob2-mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const input = process.argv[2];
if (!input) {
  console.error('Usage: node scripts/pob2.mjs --list | calls.json');
  process.exit(1);
}
const calls = input === '--list' ? null : JSON.parse(readFileSync(input, 'utf8'));
if (calls !== null && (!Array.isArray(calls) || calls.some(c => !c || typeof c.name !== 'string'))) {
  throw new Error('Expected an array of {name, arguments} tool calls');
}
const client = new Client({ name: 'poe2assistant', version: '1.0.0' });
try {
  await client.connect(new StdioClientTransport({ command: 'bash', args: [`${root}scripts/start-pob2-mcp.sh`] }));
  if (calls === null) {
    console.log(JSON.stringify(await client.listTools(), null, 2));
  } else {
    for (const call of calls) {
      const result = await client.callTool({ name: call.name, arguments: call.arguments ?? {} }, undefined, { timeout: 120000 });
      console.log(JSON.stringify({ name: call.name, result }, null, 2));
      if (result.isError) throw new Error(`Tool failed: ${call.name}`);
    }
  }
} finally {
  await client.close();
}
