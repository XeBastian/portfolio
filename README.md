# Ernest Sebastian’s portfolio

A responsive portfolio built with HTML, CSS and JavaScript. The page works without JavaScript. Scene entrances respect the visitor’s reduced motion preference.

## Preview

Open `index.html` directly or run

```sh
python3 -m http.server 8000
```

Visit http://localhost:8000.

Edit content in `index.html`, styles in `style.css` and scene entrances in `script.js`. Images and the font are in `assets/`.

Run the checks with

```sh
node --test tests/portfolio.test.js
```

## Hosting and Google Search

The intended address is https://portfolio.korvexa.dev/. Serve the project directory from a static host, configure the subdomain’s DNS using the host’s instructions and enable HTTPS. The homepage, `robots.txt` and `sitemap.xml` should all return HTTP 200.

After publishing

1. Add the domain to [Google Search Console](https://search.google.com/search-console/) and verify ownership using the provided DNS record.
2. Submit `https://portfolio.korvexa.dev/sitemap.xml` under Sitemaps.
3. Use URL Inspection on the homepage, run the live test and request indexing.
4. Link to the portfolio from Korvexa, GitHub and LinkedIn.
5. Monitor queries and clicks in the Search Console Performance report. Keep project descriptions and work history current.

Google decides when to index and how to rank a page. No configuration can guarantee first place. See the [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide).
