/* Checks every page in WebKit, the engine inside Safari, at six widths: node test/webkit.mjs
   Needs a Mac with Apple's Command Line Tools. Other hosts are blocked, so Square is never reached. */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../build.mjs';
import { serve } from '../scripts/serve.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), 'webkit'), work = mkdtempSync(join(tmpdir(), 'saud-webkit-')), tools = '/Library/Developer/CommandLineTools';
execFileSync('swiftc', ['-O', join(here, 'run.swift'), '-o', join(work, 'run')], { stdio: 'inherit', env: { ...process.env, ...(existsSync(tools) ? { DEVELOPER_DIR: tools } : {}) } });
build({ out: join(work, 'site'), siteUrl: 'https://example.org/' });
const { server, url } = await serve({ root: join(work, 'site') });
const run = spawn(join(work, 'run'), [url, join(here, 'page.js')], { stdio: 'inherit' }), limit = setTimeout(() => run.kill(), 120000);
run.on('close', (code) => { clearTimeout(limit); server.close(); process.exitCode = code ?? 1; });
