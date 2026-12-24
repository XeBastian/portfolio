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
  assert.ok(fs.existsSync('styles/training.css'));
  assert.ok(fs.existsSync('assets/anton-regular.ttf'));
});

test('navigation and scroll controls support the new page flow', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  const styles = fs.readFileSync('styles/navigation.css', 'utf8');
  assert.match(page, /class="scroll-slider"[^>]*type="range"/);
  assert.match(page, /class="back-to-top"[^>]*type="button"/);
  assert.match(styles, /\.site-header\s*{[^}]*position:\s*sticky/s);
  assert.doesNotMatch(page, /Personal portfolio|Founder, Korvexa|\d\d \/ |[↗↘↑←→]/);
});

test('skills, project status and background have clear accessible structure', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  assert.doesNotMatch(page.split('class="project-grid"')[1].split('class="project-index"')[0], /Brücke/);
  assert.match(page, /class="background-tree"/);
  assert.match(page, /class="skill-logos"/);
  const logos = [...page.matchAll(/src="(assets\/skills\/[^"]+)"/g)];
  assert.ok(logos.length >= 8);
  for (const [, path] of logos) assert.ok(fs.existsSync(path), path);
});

test('contact opens WhatsApp with the supplied number and a message', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  const links = [...page.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)];
  assert.ok(links.length >= 2);
  for (const [, href] of links) {
    const url = new URL(href.replaceAll('&amp;', '&'));
    assert.equal(url.pathname, '/265881402533');
    assert.ok(url.searchParams.get('text').includes('Ernest'));
  }
});

test('portfolio reflects collaborations and programming teaching', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  assert.doesNotMatch(page, /Nyumba265/);
  assert.match(page, /https:\/\/icongen\.korvexa\.dev\//);
  assert.match(page, /Sygen[\s\S]*PayChangu|PayChangu[\s\S]*Sygen/);
  assert.match(page, /teach programming/i);
  assert.match(page, /distributed systems/i);
  assert.ok(fs.existsSync('assets/fonarto-regular.ttf'));
  assert.ok(fs.existsSync('assets/fonarto-xt.ttf'));
});

test('the reference-inspired page retains the full section sequence', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  const sections = ['top', 'services', 'work', 'goals', 'about', 'collaborations', 'training', 'awards', 'experience', 'testimonials', 'quote', 'faq', 'contact'];
  let last = -1;
  for (const id of sections) {
    const position = page.indexOf(`id="${id}"`);
    assert.ok(position > last, `${id} must follow the preceding section`);
    last = position;
  }
  assert.match(page, /<dialog[^>]*class="site-menu"/);
  assert.match(page, /class="hero-collage"/);
  assert.match(page, /class="count-value"/);
});

test('testimonials are attributed and awards have no image placeholders', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  assert.match(page, /Konrad Ess/);
  assert.match(page, /Rebekka Zirnbauer/);
  assert.match(page, /RZkonzept/);
  assert.doesNotMatch(page, /Nohaata Seven/);
  assert.doesNotMatch(page, /Award image needed/i);
  assert.doesNotMatch(page, /id="pricing"/);
  assert.match(page, /<details[^>]*class="faq-item"/);
});

test('local assets and in-page links resolve', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  for (const [, path] of page.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (path.startsWith('assets/') || /^(style|training|sections)\.css$|^(script|motion)\.js$/.test(path)) {
      assert.ok(fs.existsSync(path), path);
    }
    if (path.startsWith('#')) {
      assert.ok(page.includes(`id="${path.slice(1)}"`), path);
    }
  }
});

test('displayed counts describe the items in the page', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  const count = (pattern) => [...page.matchAll(pattern)].length;
  const expected = {
    projects: count(/class="project"/g),
    training: count(/class="training-record"/g),
    skills: count(/<li tabindex="0"><img src="assets\/skills\//g)
  };
  for (const name of ['projects', 'training']) {
    assert.ok(page.includes(`data-count="${name}">${expected[name]}</strong>`), name);
  }
  assert.ok(expected.skills >= 5);
  assert.ok(page.includes('data-count="skills" data-minimum="5">5+</strong>'));
});

test('hero keeps the portrait separate from the rotating badge and moving collage', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  assert.match(page, /class="hero-portrait"[\s\S]*?src="assets\/ernest-cutout.png"/);
  assert.match(page, /class="badge-ring"/);
  assert.match(page, /class="collage-tiles"/);
});

test('service previews name actual work and the blog and Akumudzi are linked', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  assert.equal([...page.matchAll(/class="service-preview(?: is-active)?" data-preview=/g)].length, 4);
  assert.match(page, /href="https:\/\/akumudzi-group\.vercel\.app\/"/);
  assert.match(page, /href="blog\.html"/);
  const blog = fs.readFileSync('blog.html', 'utf8');
  assert.match(blog, /href="https:\/\/blog\.korvexa\.dev\/"/);
});

test('the glowing footer reveals skills without opening a dialog', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  assert.match(page, /<button[^>]*class="footer-orb"[^>]*aria-controls="skills-display"/);
  assert.match(page, /<div[^>]*id="skills-display"[^>]*aria-live="polite"/);
  assert.doesNotMatch(page, /<dialog[^>]*id="capabilities-dialog"/);
  for (const skill of ['Infrastructure management', 'Docker', 'NestJS', 'API security', 'Idempotency', 'Reconciliation', 'Flutter', 'Go', 'Mobile apps']) {
    assert.ok(page.includes(`<li>${skill}</li>`), skill);
  }
  assert.doesNotMatch(page, /I’ve worked with .*PayChangu.*Sygenius/);
});

test('company and certificate marks are present', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  for (const name of ['sygen.png', 'mobipay.jpg', 'hackerrank.png']) {
    assert.ok(page.includes('assets/brands/' + name), name);
    assert.ok(fs.existsSync('assets/brands/' + name), name);
  }
});

test('count labels do not shrink animated numbers', () => {
  const styles = fs.readFileSync('styles/layout.css', 'utf8');
  assert.match(styles, /\.counts > div > span\s*\{/);
  assert.doesNotMatch(styles, /\.counts span\s*\{/);
});

test('the home hero pairs the portrait and name with centered training goals', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  const stage = page.match(/<div class="hero-stage">([\s\S]*?)<div class="hero-collage">/);
  assert.ok(stage);
  assert.ok(stage[1].indexOf('class="hero-portrait"') < stage[1].indexOf('<h1'));
  assert.match(stage[1], /digital literacy educator/i);
  assert.match(page, /https:\/\/sdgs\.un\.org\/goals\/goal4/);
  assert.match(page, /https:\/\/sdgs\.un\.org\/goals\/goal9/);
  assert.match(page, /"homeLocation": \{ "@type": "Place", "name": "Lilongwe, Malawi" \}/);
});

test('podcast covers and requested tool logos are available locally', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  const covers = [...page.matchAll(/src="(assets\/podcasts\/[^"]+)"/g)];
  assert.equal(covers.length, 13);
  for (const [, path] of covers) assert.ok(fs.existsSync(path), path);
  for (const tool of ['docker', 'nestjs', 'go']) {
    assert.match(page, new RegExp('assets/skills/' + tool + '\\.svg'));
  }
});

test('each skills click reveals one item without advancing automatically', () => {
  const script = fs.readFileSync('scripts/capabilities.js', 'utf8');
  assert.match(script, /skillNames\[skillIndex\]/);
  assert.doesNotMatch(script, /setTimeout\(showSkills/);
});

test('drone photos share the fullscreen gallery viewer', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  const script = fs.readFileSync('scripts/gallery.js', 'utf8');
  const gallery = page.match(/<div class="drone-gallery"[^>]*>([\s\S]*?)<\/div>/);
  assert.ok(gallery);
  const photos = [...gallery[1].matchAll(/href="(assets\/drone\/[^"]+)"/g)];
  assert.equal(photos.length, 3);
  for (const [, path] of photos) assert.ok(fs.existsSync(path), path);
  assert.match(page, /class="gallery-image"/);
  assert.match(script, /galleryImage\.src = link\.href/);
  assert.match(script, /closest\('\.training-gallery, \.drone-gallery'\)/);
});

test('What I do names digital skills trainings', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  assert.match(page, /data-service="3"><strong>Digital Skills Trainings<\/strong>/);
});

test('page styles and scripts live in their own directories', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  const styles = [...page.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)];
  const scripts = [...page.matchAll(/<script src="([^"]+)"/g)];
  assert.ok(styles.length > 0 && scripts.length > 0);
  for (const [, path] of styles) {
    assert.ok(path.startsWith('styles/'), path);
    assert.ok(fs.existsSync(path), path);
  }
  for (const [, path] of scripts) {
    assert.ok(path.startsWith('scripts/'), path);
    assert.ok(fs.existsSync(path), path);
  }
});

test('Sygen uses the company wordmark', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  assert.match(page, /assets\/brands\/sygen\.png/);
  assert.doesNotMatch(page, /sygenius\.png/);
});

test('the portfolio uses the scalable ES monogram', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  for (const name of ['es-mark.svg', 'es-mark-light.svg']) {
    const logo = fs.readFileSync('assets/brand/' + name, 'utf8');
    assert.match(logo, /viewBox=/);
    assert.match(logo, /<path /);
    assert.doesNotMatch(logo, /<text /);
  }
  assert.match(page, /src="assets\/brand\/es-mark-light.svg"/);
  assert.match(page, /href="assets\/favicon.svg"/);
});

test('education and collaborator logos are included', () => {
  const page = fs.readFileSync('index.html', 'utf8');
  for (const name of ['must.png', 'mhs.png']) {
    assert.ok(page.includes('assets/brands/' + name), name);
    assert.ok(fs.existsSync('assets/brands/' + name), name);
  }
  for (const company of ['PayChangu', 'MobiPay Malawi', 'Sygen', 'Stack Labs']) {
    assert.ok(page.includes(company), company);
  }
});

test('headings use Fonarto instead of the former heavy font', () => {
  const css = fs.readFileSync('styles/base.css', 'utf8');
  assert.match(css, /font-family: "Fonarto"/);
  assert.doesNotMatch(css, /Bricolage Grotesque/);
});
