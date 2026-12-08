import { access, cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { categories, details, keywords, products, seasonal, vegetarian } from './recipe-metadata.mjs';

const origin = (process.env.SITE_ORIGIN || 'https://tavaazo-recipes.discordsdiscords.chatgpt.site').replace(/\/$/, '');
const template = await readFile('index.html', 'utf8');
const data = JSON.parse(await readFile('recipes.json', 'utf8'));
const h = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const mins = (value) => [...value.matchAll(/(\d+)\s*(hours?|hrs?|minutes?|mins?)\b/gi)]
  .reduce((sum, [, n, unit]) => sum + Number(n) * (unit.startsWith('h') ? 60 : 1), 0);
const productUrl = (key) => `https://www.mjagrogroup.com/products/${key}/`;
const mail = 'info@mjagrogroup.com';
const partner = 'S&amp;J Foods France';
const annachiNihari = 'https://annachi.fr/product/tavaazo-nihari-masala-120g/';
const annachiSindhi = 'https://annachi.fr/product/tavaazo-sindhi-biryani-masala-120g/';
const stockists = `<section class="section-wrap utility-section" id="where-to-buy" aria-labelledby="buy-title">
  <p class="eyebrow">EUROPE &amp; UNITED KINGDOM</p><h2 id="buy-title">Where to buy TAVAAZO</h2>
  <p><strong>${partner}</strong> is TAVAAZO’s strategic brand and distribution partner in the EU, based in Groslay, France.</p>
  <p>Check each retailer’s product page or call the shop before visiting. Availability can differ by SKU, location and delivery postcode.</p>
  <div class="seasonal-grid">
    <div>
      <h3>France</h3>
      <ul class="link-list">
        <li><strong>Annachi Supermarket</strong> · Online stock and click &amp; collect at 20 Boulevard de la Muette, 95140 Garges-lès-Gonesse. <a href="${annachiNihari}">Nihari Masala</a> · <a href="${annachiSindhi}">Sindhi Biryani Masala</a>.</li>
        <li><strong>Chozhan Palporul Vaanibam</strong> · Online stock and store pickup at 5 Rue Joseph Hénaff, 93700 Drancy. <a href="https://www.chozhan.fr/fr/products/tavaazo-tikka-boti-masala-100g">Tikka Boti Masala</a> · <a href="https://www.chozhan.fr/fr/products/tavaazo-tandoori-bbq-masala-100g">Tandoori BBQ Masala</a>.</li>
        <li><strong>AJWA Boucherie &amp; Alimentation</strong> · S&amp;J Foods location at 25 Avenue du Général Gallieni, 93200 Saint-Denis. Check TAVAAZO availability before visiting. <a href="https://annuaire-entreprises.data.gouv.fr/etablissement/93456033500028">Location details</a>.</li>
        <li><strong>Danalakshmi – Grossiste des goûts du monde</strong> · Trade wholesaler at 15 Impasse Bloch Praeger, 93120 La Courneuve. Ask about TAVAAZO case stock and trade terms. <a href="https://www.danalakshmi.fr/">Danalakshmi website</a> · <a href="tel:+33184749680">+33 1 84 74 96 80</a> · <a href="mailto:contact@danalakshmi.fr">Email Danalakshmi</a>.</li>
        <li><strong>ABM Grossiste</strong> · Trade wholesaler at 7 Rue Maryse Bastié, 93120 La Courneuve. <a href="https://abmgrossiste.com/en/products/tavaazo-biryani-masala-100g-x-6-pack-melange-depices-classique-pour-biryani">Biryani Masala, case of six</a>, listed on backorder when checked.</li>
      </ul>
    </div>
    <div>
      <h3>Spain</h3>
      <p><strong>Sheikh Cash &amp; Carry</strong> lists the TAVAAZO masala range online and has a physical location at Carrer d’Alarcón 126, 08930 Sant Adrià de Besòs, Barcelona. Contact the store for current SKU availability.</p>
      <ul class="link-list"><li><a href="https://sheikhcashandcarry.com/">View the featured TAVAAZO range</a></li><li><a href="https://sheikhcashandcarry.com/faq/">Check store and ordering details</a></li></ul>
    </div>
    <div>
      <h3>Germany and Belgium</h3>
      <ul class="link-list">
        <li><strong>Kassan Super Markt</strong> · Retail grocery shop at Fischbacher Straße 4, 65197 Wiesbaden, Germany. Call to check which TAVAAZO products are available before visiting. <a href="https://www.kassanstore.com/">Kassan online shop</a> · <a href="tel:+4961120592982">+49 611 20592982</a>.</li>
        <li><strong>Exotic City SRL</strong> · Trade wholesaler at Avenue de l’Expansion 1, 4432 Alleur, Belgium. Ask about TAVAAZO case stock and trade terms. <a href="https://exoticcity.be/en/">Exotic City wholesale catalogue</a> · <a href="mailto:info@exoticcity.be">Email Exotic City</a>.</li>
      </ul>
      <h3>Online delivery across the EU</h3>
      <p>Annachi publishes online delivery coverage for Germany, Belgium, the Netherlands, Luxembourg, Italy, Austria, Ireland, Denmark, Portugal, Czechia, Poland, Hungary, Estonia, Latvia, Lithuania, Slovenia and Slovakia, as well as France and Spain.</p>
      <ul class="link-list"><li><a href="${annachiNihari}">Check Annachi’s product and delivery information</a></li></ul>
    </div>
    <div>
      <h3>United Kingdom</h3>
      <p>Ask MJ Agro for the latest UK stockist or wholesale availability. Include your town or postcode and the products you’re looking for.</p>
      <ul class="link-list"><li><a href="mailto:${mail}?subject=TAVAAZO%20UK%20stockist%20enquiry">Ask about UK availability</a></li></ul>
    </div>
  </div>
  <p class="recipe-note"><a href="mailto:${mail}?subject=TAVAAZO%20EU%20distribution%20enquiry">Enquire about EU distribution and trade supply</a></p>
</section>`;
const enquiry = `<section class="section-wrap utility-section" id="trade-enquiry" aria-labelledby="trade-title">
  <p class="eyebrow">CATERERS AND RESTAURANTS</p><h2 id="trade-title">Bulk-pack enquiries</h2>
  <p>Enquire about TAVAAZO product availability and bulk pack sizes for your business.</p>
  <form class="trade-form" id="trade-form">
    <label>Contact name<input name="name" autocomplete="name" required maxlength="100"></label>
    <label>Business<input name="business" autocomplete="organization" required maxlength="150"></label>
    <label>Country<input name="country" autocomplete="country-name" required maxlength="80"></label>
    <label>Products of interest<textarea name="products" required maxlength="600" rows="2"></textarea></label>
    <button class="button button-green" type="submit">Open email draft</button>
  </form>
  <p class="recipe-note">Opens a draft addressed to <a href="mailto:${mail}">${mail}</a>. Send it from your email app.</p>
</section>`;
const recipes = Object.entries(data).map(([key, recipe]) => {
  const [slug, group, spice, product, urdu, allergens] = details[key];
  const prepMins = mins(recipe.prep);
  const cookMins = mins(recipe.cook);
  const halal = recipe.ingredients.some(x => /wine|beer|pork|bacon|gelatin/i.test(x)) ? 'review' : 'ready';
  return { ...recipe, key, slug, group, category: categories[group], spice, cookMins, prepMins,
    product, urdu, allergens, halal, vegetarian: vegetarian.has(key), url: `/recipes/${slug}/`,
    action: key === 'mango-lassi' ? 'Make step by step' : 'Cook step by step' };
});
const facts = (r) => `<dl class="card-facts">
  <div><dt>Prep</dt><dd>${h(r.prep)}</dd></div><div><dt>Cook</dt><dd>${h(r.cook)}</dd></div>
  <div><dt>${/^\d+$/.test(r.serves) ? 'Serves' : 'Makes'}</dt><dd>${h(r.serves)}</dd></div>
  <div><dt>Spice</dt><dd class="spice-value">${h(r.spice)}</dd></div></dl>`;
const title = (r) => `<span data-name-english="${h(r.title)}" data-name-urdu="${h(r.urdu)}">${h(r.title)}</span>`;
const product = (r) => `<a class="blend-tag" href="${productUrl(r.product)}">With ${h(products[r.product])}</a>`;
const cards = recipes.map(r => {
  const search = [r.title, r.urdu, r.subtitle, r.category, products[r.product], keywords[r.key], ...r.ingredients].filter(Boolean).join(' ');
  return `<article class="recipe-card" data-category="${r.group}" data-search="${h(search)}" data-prep="${r.prepMins}" data-total="${r.cookMins + r.prepMins}" data-spice="${r.spice}" data-vegetarian="${r.vegetarian}" data-halal="${r.halal}">
  <a class="recipe-photo" href="${r.url}" tabindex="-1" aria-hidden="true"><img src="/${h(r.image)}" alt="" loading="lazy" decoding="async"></a>
  <p class="recipe-category">${h(r.category)}</p>
  <h3><a class="recipe-card-link" href="${r.url}">${title(r)}</a></h3><p>${h(r.subtitle)}</p>
  ${facts(r)}
  <div class="recipe-footer"><a href="${r.url}#cook">${r.action}</a>${product(r)}</div>
</article>`;
}).join('\n');
const filters = Object.entries({ all: 'All recipes', ...categories }).map(([key, label]) =>
  `<button class="filter${key === 'all' ? ' active' : ''}" type="button" data-filter="${key}" aria-pressed="${key === 'all'}">${h(label)} <span class="filter-count" data-count-for="${key}">${recipes.filter(r => key === 'all' || r.group === key).length}</span></button>`
).join('\n');
const seasonalSection = `<section class="section-wrap utility-section" id="ramadan-eid" aria-labelledby="seasonal-title">
  <p class="eyebrow">RAMADAN &amp; EID</p><h2 id="seasonal-title">Recipes for iftar and Eid</h2>
  <div class="seasonal-grid">${Object.entries(seasonal).map(([name, keys]) => `<div><h3>${name}</h3><ul class="link-list">${keys.map(key => {
  const recipe = recipes.find(r => r.key === key);
  return `<li><a href="${recipe.url}">${title(recipe)}</a></li>`;
}).join('')}</ul></div>`).join('')}</div>
</section>`;
const home = { origin, filters, count: recipes.length, cards, seasonal: seasonalSection, stockists, enquiry, partner };
await mkdir('dist/assets', { recursive: true });
await cp('assets', 'dist/assets', { recursive: true });
for (const file of ['styles.css','script.js','recipe-tools.js']) await cp(file, `dist/${file}`);
await writeFile('dist/index.html', template.replace(/\{\{(\w+)\}\}/g, (_, key) => String(home[key])));
const durations = (r) => ({
  prepTime: `PT${r.prepMins}M`,
  cookTime: `PT${r.cookMins}M`,
  totalTime: `PT${r.prepMins + r.cookMins}M`,
});
const schemaText = (object) => JSON.stringify(object).replace(/</g, '\\u003c');
for (const r of recipes) {
  await access(r.image);
  const canonical = origin + r.url;
  const schema = {
    '@context': 'https://schema.org', '@type': 'Recipe', name: r.title, description: r.subtitle,
    image: [`${origin}/${r.image}`], author: { '@type': 'Organization', name: 'TAVAAZO' },
    url: canonical, ...durations(r), recipeYield: r.serves, recipeCategory: r.category,
    recipeCuisine: 'South Asian', recipeIngredient: r.ingredients,
    recipeInstructions: r.steps.map((text, i) => ({ '@type': 'HowToStep', text, url: `${canonical}#step-${i + 1}` })),
  };
  const allergen = `<p class="allergen-note"><strong>Allergen notes</strong> ${h(r.allergens)}. Check spice mixes, sauces and other packaged ingredients for allergens and cross-contact.</p>`;
  const html = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${h(r.title)} recipe | TAVAAZO</title><meta name="description" content="${h(r.subtitle)}">
  <link rel="canonical" href="${h(canonical)}"><link rel="icon" href="/assets/tavaazo-logo.svg" type="image/svg+xml">
  <meta property="og:type" content="article"><meta property="og:title" content="${h(r.title)} | TAVAAZO">
  <meta property="og:description" content="${h(r.subtitle)}"><meta property="og:image" content="${h(schema.image[0])}">
  <meta property="og:url" content="${h(canonical)}">
  <link rel="stylesheet" href="/styles.css"><script type="application/ld+json">${schemaText(schema)}</script>
  <script src="/recipe-tools.js" defer></script>
</head>
<body class="recipe-page">
  <header class="site-header"><a class="brand" href="/"><img src="/assets/tavaazo-logo.svg" alt="TAVAAZO"></a><a class="header-cta" href="/#recipes">All recipes</a></header>
  <main>
    <article class="section-wrap recipe-main">
      <div class="recipe-detail">
        <div><p class="eyebrow">${h(r.category)}</p><h1>${title(r)}</h1><p>${h(r.subtitle)}</p>
        ${facts(r)}
        <div class="recipe-actions"><button id="cook" class="button button-green" type="button">${r.action}</button>${product(r)}</div>
        <div class="recipe-actions">
          <a href="https://wa.me/?text=${encodeURIComponent(r.title + ' | TAVAAZO ' + canonical)}">Share on WhatsApp</a>
          <button id="print-recipe" type="button">Print recipe</button>
        </div>
        <label class="recipe-language">Dish name <select id="dish-language"><option value="en">English</option><option value="ur-Latn">Roman Urdu</option></select></label></div>
        <img src="/${h(r.image)}" alt="${h(r.imageAlt)}" width="640" height="480" fetchpriority="high">
      </div>
      <div class="recipe-detail-content">
        <section aria-labelledby="ingredients-title"><h2 id="ingredients-title">Ingredients</h2>
          <ul>${r.ingredients.map(x => `<li>${h(x)}</li>`).join('')}</ul>${allergen}
        </section>
        <section aria-labelledby="method-title"><h2 id="method-title">Method</h2>
          <ol>${r.steps.map((x, i) => `<li id="step-${i + 1}">${h(x)}</li>`).join('')}</ol>
        </section>
      </div>
      ${r.source?.startsWith('https://www.mjagrogroup.com/') ? `<p class="recipe-note"><a href="${h(r.source)}">View the MJ Agro recipe</a></p>` : ''}
    </article>
    ${stockists}
    <dialog class="recipe-dialog" id="recipe-dialog" aria-labelledby="cook-title">
      <div class="dialog-shell">
        <div class="dialog-topline"><strong id="cook-title">${h(r.title)}</strong><button class="dialog-close" id="close-cook" type="button" aria-label="Close cook-along">×</button></div>
        <div class="dialog-content">
          <div class="recipe-options">
            <label>${/^\d+$/.test(r.serves) ? 'Serves' : 'Makes ' + h(r.serves.replace(/^\d+\s*/, ''))}
              <input id="yield" type="number" min="1" max="200" value="${parseInt(r.serves, 10)}"></label>
            <label>Measurements <select id="units"><option value="metric">Metric</option><option value="cups">Cups where suitable</option></select></label>
          </div>
          <p class="recipe-note" id="wake-status" aria-live="polite"></p>
          <details class="ingredients-panel" open><summary>Ingredient checklist</summary><ul id="checklist"></ul></details>
          ${allergen}
          <section class="step-panel" aria-label="Cooking instructions">
            <p id="step-count" class="eyebrow" aria-live="polite"></p>
            <p id="step-text" aria-live="polite"></p>
            <div id="timers"></div><div id="timer-status"></div><p id="timer-announcement" role="status"></p>
            <div class="step-controls"><button id="step-prev" type="button">Previous step</button><button id="step-next" type="button">Next step</button></div>
          </section>
        </div>
      </div>
    </dialog>
  </main>
  <footer class="site-footer"><a href="/"><img src="/assets/tavaazo-logo.svg" alt="TAVAAZO"></a><span>© TAVAAZO · MJ Agro Group<br>EU strategic brand and distribution partner: ${partner}</span></footer>
  <script type="application/json" id="cook-data">${schemaText({ingredients: r.ingredients, steps: r.steps, yield: parseInt(r.serves, 10)})}</script>
</body>
</html>`;
  const directory = `dist/recipes/${r.slug}`;
  await mkdir(directory, { recursive: true });
  await writeFile(`${directory}/index.html`, html);
}
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...recipes.map(r => r.url)].map(url => `<url><loc>${h(origin + url)}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
console.log(`Built ${recipes.length} recipe pages`);
