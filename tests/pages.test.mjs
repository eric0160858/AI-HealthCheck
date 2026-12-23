import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const files = readdirSync('dist', {recursive:true});
const page = read('dist/index.html');
test('Pages uses repository-relative paths for scripts, styles and all six illustrations', () => {
  const links = [...page.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]);
  assert.ok(links.some(link => link.endsWith('.js')));
  for (const link of links) {
    assert.ok(link.startsWith('/AI-HealthCheck/assets/'), link);
    assert.ok(existsSync('dist/' + link.slice('/AI-HealthCheck/'.length)));
  }
  for (const image of readdirSync('src/assets/images')) {
    assert.ok(files.includes('src/assets/images/' + image), image);
  }
});
test('Pages contains only the static UI, without credentials, server code or live AI calls', () => {
  assert.ok(page.replaceAll('&#39;', "'").includes("connect-src 'none'"));
  for (const file of files) {
    if (!file.includes('.')) continue;
    assert.match(file, /^(index\.html|assets\/[\w-]+\.(css|js)|src\/assets\/images\/[\w-]+\.jpg)$/);
    if (!file.endsWith('.jpg')) {
      const contents = read('dist/' + file);
      assert.ok(!/GEMINI_API_KEY|AIza[\w-]{30}|github_pat_|ghp_|BEGIN .*PRIVATE KEY|\/api\/(fact-check|med-check)|generativelanguage\.googleapis\.com/.test(contents), file);
    }
  }
});
