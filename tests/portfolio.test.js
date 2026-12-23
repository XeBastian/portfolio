const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('the page identifies Ernest and provides the main sections', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  assert.match(page, /<h1[^>]*>Ernest\s+Sebastian<\/h1>/);
  for (const section of ['work', 'about', 'contact']) {
    assert.ok(page.includes(`id="${section}"`));
    assert.ok(page.includes(`href="#${section}"`));
  }
});

test('local page assets exist', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  const assets = [...page.matchAll(/(?:src|href)="(assets\/[^\"]+|style\.css|script\.js)"/g)];
  assert.ok(assets.length > 3);
  for (const [, path] of assets) assert.ok(fs.existsSync(path), path);
});
