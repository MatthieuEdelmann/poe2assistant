#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { projectRoot, installRoot, serverPath, serverEnvironment } from './start-filterblade-mcp.mjs';

const input = process.argv[2];
if (!input) {
  console.error('Usage: node scripts/filterblade.mjs --list | calls.json');
  process.exit(1);
}
const calls = input === '--list' ? null : JSON.parse(readFileSync(input, 'utf8').replace(/^\uFEFF/, ''));
if (calls !== null && (!Array.isArray(calls) || calls.some(call => !call || typeof call.name !== 'string'))) {
  throw new Error('Expected an array of {name, arguments} tool calls');
}
if (!existsSync(serverPath)) throw new Error('FilterBlade MCP is not built. Run scripts/setup-filterblade-mcp.ps1; see FILTERBLADE.md.');
const sdkRoot = path.join(installRoot, 'node_modules', '@modelcontextprotocol', 'sdk', 'dist', 'esm', 'client');
const { Client } = await import(pathToFileURL(path.join(sdkRoot, 'index.js')).href);
const { StdioClientTransport } = await import(pathToFileURL(path.join(sdkRoot, 'stdio.js')).href);
const client = new Client({ name: 'poe2-filterblade-client', version: '1.0.0' });
try {
  await client.connect(new StdioClientTransport({
    command: process.execPath, args: [serverPath], cwd: projectRoot,
    env: Object.fromEntries(Object.entries(serverEnvironment()).filter(([,value]) => typeof value === 'string')),
  }), { timeout: 155000 });
  if (calls === null) {
    console.log(JSON.stringify(await client.listTools(), null, 2));
  } else {
    for (const call of calls) {
      const result = await client.callTool({ name: call.name, arguments: call.arguments ?? {} }, undefined, { timeout: 180000 });
      console.log(JSON.stringify({ name: call.name, result }, null, 2));
      if (result.isError) throw new Error('FilterBlade tool failed: '+call.name);
    }
  }
} finally {
  await client.close();
}
