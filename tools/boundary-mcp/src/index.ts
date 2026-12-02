#!/usr/bin/env node
/**
 * boundary-mcp — Model Context Protocol server for Phantom Limb.
 *
 * Tools:
 *  check_imports   — Verifies an app only imports from the public API
 *  list_public_api — Lists all exports from limb-core
 *  scaffold_app    — Creates a new app under apps/<name> in < 60 s
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
import { readdir, readFile, mkdir, writeFile } from 'fs/promises'
import { join, resolve } from 'path'

const REPO_ROOT = resolve(new URL('.', import.meta.url).pathname, '../../../')
const LIMB_CORE_SRC = join(REPO_ROOT, 'packages/limb-core/src')
const APPS_DIR = join(REPO_ROOT, 'apps')

// ── Public API ────────────────────────────────────────────────────────────────

async function listPublicAPI(): Promise<string[]> {
  const indexPath = join(LIMB_CORE_SRC, 'index.ts')
  try {
    const src = await readFile(indexPath, 'utf-8')
    return src
      .split('\n')
      .filter((l) => l.startsWith('export'))
      .map((l) => l.trim())
  } catch {
    return ['(index.ts not found — run build first)']
  }
}

// ── Check imports ─────────────────────────────────────────────────────────────

async function checkImports(appPath: string): Promise<{ ok: boolean; violations: string[] }> {
  const violations: string[] = []
  const abs = resolve(REPO_ROOT, appPath)

  async function walk(dir: string): Promise<void> {
    let entries
    try { entries = await readdir(dir, { withFileTypes: true }) } catch { return }
    for (const e of entries) {
      const full = join(dir, e.name)
      if (e.isDirectory()) { await walk(full); continue }
      if (!e.name.endsWith('.ts') && !e.name.endsWith('.tsx')) continue
      const src = await readFile(full, 'utf-8')
      const lines = src.split('\n')
      lines.forEach((line, i) => {
        // Disallow direct imports from limb-core internals (not via public index)
        if (line.includes('@phantom-limb/limb-core/src/')) {
          violations.push(`${full}:${i + 1} — imports internal path: ${line.trim()}`)
        }
        // Disallow relative ../../ escaping the app boundary
        if (line.match(/from ['"]\.\.\/\.\.\//)) {
          violations.push(`${full}:${i + 1} — escapes app boundary: ${line.trim()}`)
        }
      })
    }
  }

  await walk(abs)
  return { ok: violations.length === 0, violations }
}

// ── Scaffold app ──────────────────────────────────────────────────────────────

async function scaffoldApp(name: string): Promise<string> {
  const safeName = name.replace(/[^a-z0-9-]/g, '-').toLowerCase()
  const dir = join(APPS_DIR, safeName)

  const pkgJson = JSON.stringify({
    name: `@phantom-limb/${safeName}`,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: { dev: 'vite', build: 'tsc && vite build', typecheck: 'tsc --noEmit' },
    dependencies: { '@phantom-limb/limb-core': 'workspace:*' },
    devDependencies: { typescript: '^5.3.3', vite: '^5.0.11' },
  }, null, 2)

  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName}</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.ts"></script>
</body>
</html>`

  const mainTs = `import { PairingHost, SensorRegistry, AlertEngine } from '@phantom-limb/limb-core'
// TODO: implement ${safeName}
console.warn('${safeName} running')
`

  const tsConfig = JSON.stringify({
    extends: '../../tsconfig.base.json',
    compilerOptions: { outDir: 'dist', rootDir: 'src' },
    include: ['src'],
  }, null, 2)

  await mkdir(join(dir, 'src'), { recursive: true })
  await writeFile(join(dir, 'package.json'), pkgJson)
  await writeFile(join(dir, 'index.html'), indexHtml)
  await writeFile(join(dir, 'src/main.ts'), mainTs)
  await writeFile(join(dir, 'tsconfig.json'), tsConfig)

  return `Scaffolded ${safeName} at apps/${safeName}/ — 4 files created.`
}

// ── MCP Server ────────────────────────────────────────────────────────────────

const server = new Server(
  { name: 'boundary-mcp', version: '0.1.0' },
  { capabilities: { tools: {} } }
)

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'list_public_api',
      description: 'List all exports from @phantom-limb/limb-core (the allowed import surface)',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'check_imports',
      description: 'Check that an app only imports from the public limb-core API',
      inputSchema: {
        type: 'object',
        properties: { appPath: { type: 'string', description: 'Relative path to the app (e.g. apps/night-nurse)' } },
        required: ['appPath'],
      },
    },
    {
      name: 'scaffold_app',
      description: 'Create a new app under apps/<name> with package.json, index.html, main.ts and tsconfig',
      inputSchema: {
        type: 'object',
        properties: { name: { type: 'string', description: 'App name (e.g. demo-app)' } },
        required: ['name'],
      },
    },
  ],
}))

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params
  const a = (args ?? {}) as Record<string, string>

  if (name === 'list_public_api') {
    const lines = await listPublicAPI()
    return { content: [{ type: 'text', text: lines.join('\n') }] }
  }

  if (name === 'check_imports') {
    const result = await checkImports(a['appPath'] ?? '')
    return {
      content: [{
        type: 'text',
        text: result.ok
          ? '✅ No boundary violations found.'
          : `❌ ${result.violations.length} violation(s):\n${result.violations.join('\n')}`,
      }],
    }
  }

  if (name === 'scaffold_app') {
    const msg = await scaffoldApp(a['name'] ?? 'my-app')
    return { content: [{ type: 'text', text: msg }] }
  }

  throw new Error(`Unknown tool: ${name}`)
})

const transport = new StdioServerTransport()
await server.connect(transport)
