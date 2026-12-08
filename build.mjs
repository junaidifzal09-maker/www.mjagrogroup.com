import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { categories } from './recipe-metadata.mjs';
import { writeRecipePdf } from './recipe-print.mjs';
import { buildRecipeImages } from './recipe-images.mjs';

const origin = (process.env.SITE_ORIGIN || 'https://tavaazo-recipes.discordsdiscords.chatgpt.site').replace(/\/$/, '');
const template = await readFile('index.html', 'utf8');
const data = JSON.parse(await readFile('recipes.json', 'utf8'));
const h = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const mail = 'info@mjagrogroup.com';
const partner = 'S&amp;J Foods France';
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
const seenSlugs = new Set();
const recipes = Object.values(data).map(recipe => {
  const { slug, category: group, ingredients, prepMinutes, cookMinutes, waitMinutes } = recipe;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || seenSlugs.has(slug)) throw new Error(`Invalid or duplicate recipe slug: ${slug}`);
  if (!categories[group]) throw new Error(`Unknown recipe category for ${slug}: ${group}`);
  if ([prepMinutes, cookMinutes, waitMinutes].some(x => !Number.isInteger(x) || x < 0)) throw new Error(`Invalid recipe time: ${slug}`);
  seenSlugs.add(slug);
  const ingredientLines = ingredients.flatMap(group => group.items);
  const halal = ingredientLines.some(x => /wine|beer|pork|bacon|gelatin/i.test(x)) ? 'review' : 'ready';
  return { ...recipe, group, category: categories[group], ingredientLines, halal,
    url: `/recipes/${slug}/`, action: slug === 'mango-lassi' ? 'Make step by step' : 'Cook step by step' };
});
const recipesBySlug = new Map(recipes.map(recipe => [recipe.slug, recipe]));
await mkdir('dist/assets', { recursive: true });
await cp('assets', 'dist/assets', { recursive: true });
await buildRecipeImages(recipes);
const featured = recipesBySlug.get('chicken-biryani');
const seasonal = Object.fromEntries(['Ramadan', 'Eid'].map(label => [
  label, recipes.filter(recipe => recipe.collections.includes(label)),
]));
const elapsed = r => r.prepMinutes + r.cookMinutes + r.waitMinutes;
const duration = minutes => minutes % 60 === 0 && minutes ? `${minutes / 60} hr` : `${minutes} min`;
const facts = (r) => `<dl class="card-facts">
  <div><dt>Prep</dt><dd>${duration(r.prepMinutes)}</dd></div><div><dt>Cook</dt><dd>${h(r.cookDisplay || duration(r.cookMinutes))}</dd></div>
  <div><dt>${/^\d+$/.test(r.serves) ? 'Serves' : 'Makes'}</dt><dd>${h(r.serves)}</dd></div>
  <div><dt>Spice</dt><dd class="spice-value">${h(r.heat)}</dd></div>
  ${r.waitMinutes ? `<div><dt>Wait</dt><dd>${duration(r.waitMinutes)} ${h(r.waitNote || "")}</dd></div>` : ""}</dl>`;
const title = (r) => `<span data-name-english="${h(r.title)}" data-name-urdu="${h(r.urdu)}">${h(r.title)}</span>`;
const productLink = (r, placement) => {
  const url = new URL(r.product.storeUrl);
  url.searchParams.set('utm_source', 'tavaazo-recipes');
  url.searchParams.set('utm_medium', 'recipe-page');
  url.searchParams.set('utm_campaign', r.slug);
  url.searchParams.set('utm_content', placement);
  return h(url.href);
};
const ingredientMarkup = (r, ingredient) => {
  const name = `TAVAAZO ${r.product.name}`;
  const index = ingredient.indexOf(name);
  if (index < 0) return h(ingredient);
  return `${h(ingredient.slice(0, index))}<a href="${productLink(r, 'ingredient')}">${h(name)}</a>${h(ingredient.slice(index + name.length))}`;
};
const packshots = {
  'Tandoori / BBQ Masala': 'tandoori-bbq',
  'Nihari Masala': 'nihari-masala',
  'Pakora Mix': 'pakora-mix',
  'Sabzi & Bhaji Masala': 'sabzi-bhaji',
  'Ginger Garlic Paste': 'ginger-garlic-paste',
};
const productCard = (r) => {
  const packshot = packshots[r.product.name];
  return `<aside class="product-card" aria-labelledby="blend-title">
    ${packshot ? `<img src="/assets/${packshot}.webp" alt="" loading="lazy" decoding="async">` : ''}
    <div><p class="eyebrow">THE SPICE BLEND</p>
    <h2 id="blend-title">TAVAAZO ${h(r.product.name)}</h2>
    <a class="button button-green" href="${productLink(r, 'card')}">View product</a></div>
  </aside>`;
};
const photo = (r, { alt = '', sizes, loading = '', priority = '' }) =>
  `<img src="${r.photos.path}" srcset="${r.photos.srcset}" sizes="${sizes}" alt="${h(alt)}" width="${r.photos.width}" height="${r.photos.height}" decoding="async"${loading ? ` loading="${loading}"` : ''}${priority ? ` fetchpriority="${priority}"` : ''}>`;
const cards = recipes.map((r, index) => {
  const search = [r.title, r.urdu, r.blurb, r.category, r.product.name, r.keywords.primary, ...r.keywords.secondary, ...r.keywords.aliases, ...r.ingredientLines].filter(Boolean).join(' ');
  return `<article class="recipe-card" data-category="${r.group}" data-search="${h(search)}" data-prep="${r.prepMinutes}" data-total="${elapsed(r)}" data-spice="${h(r.heat)}" data-diet-tags="${h(r.dietTags.join(' '))}" data-halal="${r.halal}">
  <div class="recipe-card-copy">
    <p class="recipe-category">${h(r.category)}</p>
    <h3><a class="recipe-card-link" href="${r.url}">${title(r)}</a></h3>
    <p>${h(r.blurb)}</p>
    <span class="blend-tag">With ${h(r.product.name)}</span>
  </div>
  <div class="recipe-photo">${photo(r, { alt: r.image.alt, sizes: '(max-width: 650px) 88vw, (max-width: 1050px) 42vw, 26vw', loading: index < 3 ? '' : 'lazy' })}</div>
  <div class="recipe-footer"><span>${duration(elapsed(r))} total</span><a href="${r.url}#cook">${r.action}</a></div>
</article>`;
}).join('\n');
const filters = Object.entries({ all: 'All recipes', ...categories }).map(([key, label]) =>
  `<button class="filter${key === 'all' ? ' active' : ''}" type="button" data-filter="${key}" aria-pressed="${key === 'all'}">${h(label)} <span class="filter-count" data-count-for="${key}">${recipes.filter(r => key === 'all' || r.group === key).length}</span></button>`
).join('\n');
const seasonalSection = `<section class="section-wrap utility-section" id="ramadan-eid" aria-labelledby="seasonal-title">
  <p class="eyebrow">RAMADAN &amp; EID</p><h2 id="seasonal-title">Recipes for iftar and Eid</h2>
  <div class="seasonal-grid">${Object.entries(seasonal).map(([name, entries]) => `<div><h3>${name}</h3><ul class="link-list">${entries.map(recipe => `<li><a href="${recipe.url}">${title(recipe)}</a></li>`).join('')}</ul></div>`).join('')}</div>
</section>`;
const schemaText = (object) => JSON.stringify(object).replace(/</g, '\\u003c');
const indexSchema = schemaText({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: recipes.map((r, index) => ({ '@type': 'ListItem', position: index + 1, url: origin + r.url })),
});
const heroPhoto = photo(featured, { alt: featured.image.alt, sizes: '(max-width: 650px) 100vw, 54vw', priority: 'high' });
const home = { origin, filters, count: recipes.length, cards, seasonal: seasonalSection, enquiry, partner, indexSchema, heroPhoto };
for (const file of ['styles.css','script.js','recipe-tools.js']) await cp(file, `dist/${file}`);
await writeFile('dist/index.html', template.replace(/\{\{(\w+)\}\}/g, (_, key) => String(home[key])));
const durations = (r) => ({
  ...(r.cookMinutes ? { prepTime: `PT${r.prepMinutes}M`, cookTime: `PT${r.cookMinutes}M` } : {}),
  totalTime: `PT${elapsed(r)}M`,
});
for (const r of recipes) {
  const canonical = origin + r.url;
  const schema = {
    '@context': 'https://schema.org', '@type': 'Recipe', name: r.title, description: r.blurb,
    image: [`${origin}/${r.image.src}`], author: { '@type': 'Organization', name: 'TAVAAZO' },
    url: canonical, ...durations(r), recipeYield: r.serves, recipeCategory: r.category,
    recipeCuisine: 'South Asian', recipeIngredient: r.ingredientLines, keywords: [r.keywords.primary, ...r.keywords.secondary, ...r.keywords.aliases].join(", "),
    recipeInstructions: r.steps.map((text, i) => ({ '@type': 'HowToStep', text, url: `${canonical}#step-${i + 1}` })),
  };
  const allergenText = `${r.allergens}. Check spice mixes, sauces and other packaged ingredients for allergens and cross-contact.`;
  const allergen = `<p class="allergen-note"><strong>Allergen notes</strong> ${h(allergenText)}</p>`;
  const shareUrl = new URL('https://api.whatsapp.com/send');
  shareUrl.searchParams.set('text', `${r.title} | TAVAAZO\n${canonical}`);
  const html = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${h(r.seoTitle)} | TAVAAZO</title><meta name="description" content="${h(r.metaDescription)}">
  <link rel="canonical" href="${h(canonical)}"><link rel="icon" href="/assets/tavaazo-logo.svg" type="image/svg+xml">
  <meta property="og:type" content="article"><meta property="og:title" content="${h(r.title)} | TAVAAZO">
  <meta property="og:description" content="${h(r.metaDescription)}"><meta property="og:image" content="${h(schema.image[0])}">
  <meta property="og:url" content="${h(canonical)}">
  <link rel="stylesheet" href="/styles.css"><script type="application/ld+json">${schemaText(schema)}</script>
  <script src="/recipe-tools.js" defer></script>
</head>
<body class="recipe-page">
  <a class="skip-link" href="#recipe-main">Skip to recipe</a>
  <header class="site-header"><a class="brand" href="/"><img src="/assets/tavaazo-logo.svg" alt="TAVAAZO"></a><a class="header-cta" href="/#recipes">All recipes</a></header>
  <main id="recipe-main">
    <article class="section-wrap recipe-main">
      <div class="recipe-detail">
        <div><p class="eyebrow">${h(r.category)}</p><h1>${title(r)}</h1><p>${h(r.blurb)}</p>
        ${facts(r)}
        <p class="recipe-note">Difficulty <span class="spice-value">${h(r.difficulty)}</span></p>
        <div class="recipe-actions"><button id="cook" class="button button-green" type="button">${r.action}</button></div>
        <div class="recipe-actions">
          <a href="${h(shareUrl.href)}" target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
          <button id="copy-recipe-link" type="button" hidden>Copy recipe link</button>
          <a class="recipe-print-link" href="${r.url}recipe.pdf" download="${r.slug}.pdf">Print recipe (PDF)</a>
        </div>
        <label id="manual-recipe-link" hidden>Recipe link <input type="url" value="${h(canonical)}" readonly></label>
        <p class="recipe-note share-status" id="share-status" role="status"></p>
        <label class="recipe-language">Dish name <select id="dish-language"><option value="en">English</option><option value="ur-Latn">Roman Urdu</option></select></label></div>
        ${photo(r, { alt: r.image.alt, sizes: '(max-width: 650px) 88vw, 43vw', priority: 'high' })}
      </div>
      ${productCard(r)}
      <div class="recipe-detail-content">
        <section aria-labelledby="ingredients-title"><h2 id="ingredients-title">Ingredients</h2>
          ${r.ingredients.map(group => `${group.title ? `<h3>${h(group.title)}</h3>` : ""}<ul>${group.items.map(x => `<li>${ingredientMarkup(r, x)}</li>`).join("")}</ul>`).join("")}${allergen}
        </section>
        <section aria-labelledby="method-title"><h2 id="method-title">Method</h2>
          <ol>${r.steps.map((x, i) => `<li id="step-${i + 1}">${h(x)}</li>`).join('')}</ol>
        </section>
      </div>
      ${r.source?.startsWith('https://www.mjagrogroup.com/') ? `<p class="recipe-note"><a href="${h(r.source)}">View the MJ Agro recipe</a></p>` : ''}
      ${[["Tip", r.tip], ["Chef’s note", r.chefNote], ["Serving", r.serving], ["Make ahead", r.makeAhead]].filter(([, text]) => text).map(([label, text]) => `<p><strong>${label}</strong> ${h(text)}</p>`).join("")}
      <section class="recipe-repeat" aria-labelledby="repeat-title">
        <h2 id="repeat-title">Cook it again</h2>
        <a href="${productLink(r, 'closing')}">View TAVAAZO ${h(r.product.name)}</a>
      </section>
      ${r.relatedSlugs.length ? `<section aria-labelledby="related-title"><h2 id="related-title">Related recipes</h2><ul class="link-list">${r.relatedSlugs.map(slug => {
        const related = recipesBySlug.get(slug);
        if (!related) throw new Error(`Unknown related recipe: ${slug}`);
        return `<li><a href="${related.url}">${title(related)}</a></li>`;
      }).join("")}</ul></section>` : ""}
    </article>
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
  <script type="application/json" id="cook-data">${schemaText({ingredients: r.ingredientLines, steps: r.steps, yield: parseInt(r.serves, 10)})}</script>
</body>
</html>`;
  const directory = `dist/recipes/${r.slug}`;
  await mkdir(directory, { recursive: true });
  await Promise.all([
    writeFile(`${directory}/index.html`, html),
    writeRecipePdf(`${directory}/recipe.pdf`, r, { canonical, blend: r.product.name, allergenText }),
  ]);
}
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...recipes.map(r => r.url)].map(url => `<url><loc>${h(origin + url)}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
console.log(`Built ${recipes.length} recipe pages`);
