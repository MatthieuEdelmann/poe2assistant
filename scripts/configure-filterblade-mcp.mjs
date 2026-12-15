#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installRoot, projectRoot } from './start-filterblade-mcp.mjs';

export function configureFilterBlade(root, dependency, chromePath) {
  root = path.resolve(root);
  dependency = path.resolve(dependency);
  const launcher = path.join(root, 'scripts', 'start-filterblade-mcp.mjs').replaceAll('\\', '/');
  const env = { FILTERBLADE_MCP_DIR: dependency.replaceAll('\\', '/') };
  if (chromePath) env.FILTERBLADE_CHROME_PATH = path.resolve(chromePath).replaceAll('\\', '/');
  const server = { command: 'node', args: [launcher], cwd: root.replaceAll('\\', '/'), env };
  const messages = [];

  for (const relative of ['.mcp.json', '.cursor/mcp.json']) {
    const file = path.join(root, relative);
    const config = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) : {};
    if (!config || typeof config !== 'object' || Array.isArray(config) ||
        (config.mcpServers !== undefined && (!config.mcpServers || typeof config.mcpServers !== 'object' || Array.isArray(config.mcpServers)))) {
      throw new Error(`Invalid MCP configuration: ${relative}`);
    }
    const existing = config.mcpServers?.filterblade;
    if (existing && !(Array.isArray(existing.args) && existing.args.some(arg => typeof arg === 'string' && arg.endsWith('/scripts/start-filterblade-mcp.mjs')))) {
      messages.push(`Preserved existing FilterBlade entry in ${relative}; check its settings manually.`);
      continue;
    }
    config.mcpServers = { ...config.mcpServers, filterblade: server };
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(config, null, 2)+'\n');
    messages.push(`Configured ${relative}`);
  }

  const file = path.join(root, '.codex', 'config.toml');
  const previous = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const begin = '# BEGIN poe2assistant FilterBlade MCP';
  const end = '# END poe2assistant FilterBlade MCP';
  const block = [begin, '[mcp_servers.filterblade]', 'command = "node"',
    `args = ${JSON.stringify(server.args)}`, `cwd = ${JSON.stringify(server.cwd)}`,
    'startup_timeout_sec = 155', 'tool_timeout_sec = 180',
    '[mcp_servers.filterblade.env]', ...Object.entries(env).map(([key,value]) => `${key} = ${JSON.stringify(value)}`), end].join('\n');
  const start = previous.indexOf(begin);
  const finish = previous.indexOf(end);
  if ((start >= 0) !== (finish >= 0) || (start >= 0 && finish < start)) throw new Error('Incomplete FilterBlade config markers.');
  if (start < 0 && /^\s*\[mcp_servers\.filterblade(?:\.|\])/m.test(previous)) {
    messages.push('Preserved existing FilterBlade entry in .codex/config.toml; check its settings manually.');
  } else {
    const content = start >= 0
      ? previous.slice(0,start)+block+previous.slice(finish+end.length)
      : previous+(previous && !previous.endsWith('\n') ? '\n' : '')+(previous ? '\n' : '')+block+'\n';
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content);
    messages.push('Configured .codex/config.toml');
  }
  return messages;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(configureFilterBlade(projectRoot, process.argv[2] ?? installRoot, process.argv[3]).join('\n'));
}
