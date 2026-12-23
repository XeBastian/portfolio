# Ernest Sebastian’s portfolio

A static portfolio built with HTML, CSS and JavaScript. No build step or dependencies are required.

## Local preview

Run from this directory

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. The page includes a full-screen menu, scroll reveals, animated counts, project hover previews, a collaboration marquee, training galleries and accessible disclosure controls. Motion respects the system’s reduced-motion preference.

## Editing

- `index.html` contains the content and metadata.
- `blog.html` links to the Korvexa blog.
- `style.css`, `sections.css`, `training.css` and `capabilities.css` contain the layout and styles.
- `script.js` handles scrolling, training navigation and the gallery. `motion.js` handles the menu, service previews and animations.
- `capabilities.js` displays the skills sequence from the footer orb.
- `assets/` contains local images, fonts and logos.

The WhatsApp links use Malawi’s country code, +265, and the supplied number 0881402533. They open a prefilled message. Update the links when the calendar is ready.

## Content needed

The local preview deliberately shows placeholders for content that has not been supplied.

- Testimonials — approved quotes, names, roles and permission to publish.
- Award bands — images for the listed DMI recognitions and any additional verified awards.
- Experience — dates and any additional roles, if a dated timeline is wanted.

The animated numbers count featured projects, training records and skills currently listed on this page. They do not represent lifetime totals.

## Asset credits

Book covers are from [Open Library](https://openlibrary.org/) and represent available editions of the listed books.

Bricolage Grotesque and DM Sans are included with their font licenses in `assets/`. Skill brand marks come from [Simple Icons](https://simpleicons.org/) and are colored for the dark background. The icon license is in `assets/skills/LICENSE.md`.

The Korvexa, Pashello Trust and Mitengo icons come from their existing project assets. PayChangu and DMI icons come from [PayChangu](https://paychangu.com/) and [DMI](https://www.dmisjbu.edu.mw/). Training photographs and district geometry come from the Korvexa website source.

The Akumudzi photograph and brand mark come from the Akumudzi Group website source.

The Sygen entry uses the [SyGenius app icon](https://play.google.com/store/apps/details?id=com.sygenmw.sygenius) as a related product mark. Replace it with the company logo when available. The MobiPay wordmark comes from its [Malawi company profile](https://mw.linkedin.com/company/mobipaymalawi). The HackerRank icon comes from its [website](https://www.hackerrank.com/).

## Checks

```sh
node --test tests/portfolio.test.js
node --check script.js
node --check motion.js
```

## Google Search

The canonical URL, sitemap, robots file and person structured data target https://portfolio.korvexa.dev/. After publishing, verify the domain in [Google Search Console](https://search.google.com/search-console/), submit the sitemap and request indexing for the homepage. Link to the portfolio from Korvexa, GitHub and LinkedIn. Rankings depend on Google and cannot be guaranteed. See the [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide).
