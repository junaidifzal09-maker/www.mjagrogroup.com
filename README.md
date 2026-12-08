# TAVAAZO Recipes

With Node.js 20.19 or later, run `npm ci` and then `node build.mjs` to generate the static site and printable recipe PDFs. Serve `dist/` with an HTTP static server that serves directory indexes.

`recipes.json` holds recipe content, product pairings, images, dietary tags, search terms and collections. `recipe-metadata.mjs` defines shared category labels. Prep and cook times record active stages, with soaking and marinating recorded separately. Add dietary tags and editorial notes when the underlying recipe and product information supports them.

Set `SITE_ORIGIN` when deploying on a different domain. It controls canonical URLs, the sitemap, social previews and recipe structured data.
