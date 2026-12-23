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

test('search metadata points to the portfolio domain', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  const domain = 'https://portfolio.korvexa.dev/';
  assert.ok(page.includes(`rel="canonical" href="${domain}"`));
  assert.ok(page.includes('name="description"'));
  const json = page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(json);
  const person = JSON.parse(json[1]);
  assert.equal(person.name, 'Ernest Sebastian');
  assert.equal(person.url, domain);
  assert.ok(fs.readFileSync('sitemap.xml', 'utf8').includes(`<loc>${domain}</loc>`));
  assert.ok(fs.readFileSync('robots.txt', 'utf8').includes(`${domain}sitemap.xml`));
});

test('training records have navigation and local galleries', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  for (const id of ['ngala', 'cfms', 'tvr', 'thunduwike', 'kazuni']) {
    assert.ok(page.includes(`id="${id}"`));
    assert.ok(page.includes(`href="#${id}"`));
    assert.ok(page.includes(`data-gallery="${id}"`));
  }
  assert.ok(fs.existsSync('training.css'));
  assert.ok(fs.existsSync('assets/anton-regular.ttf'));
});
