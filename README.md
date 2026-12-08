# TAVAAZO Recipes

With Node.js 20.19 or later, run `npm ci` and then `node build.mjs` to generate the static site and printable recipe PDFs. Serve `dist/` with an HTTP static server that serves directory indexes.

Recipe ingredients and instructions are in `recipes.json`. Recipe categories, product pairings, dietary notes, Roman Urdu names and seasonal collections are in `recipe-metadata.mjs`.

Set `SITE_ORIGIN` when deploying on a different domain. It controls canonical URLs, the sitemap, social previews and recipe structured data.
