const cards = [...document.querySelectorAll('.recipe-card')];
const filterButtons = [...document.querySelectorAll('.filter')];
const filterCounts = [...document.querySelectorAll('.filter-count')];
const searchInput = document.querySelector('#recipe-search');
const sortSelect = document.querySelector('#recipe-sort');
const recipeGrid = document.querySelector('#recipe-grid');
const clearSearchButton = document.querySelector('#clear-search');
const clearFiltersButton = document.querySelector('#clear-filters');
const emptyState = document.querySelector('#empty-state');
const status = document.querySelector('#recipe-status');
let activeFilter = 'all';
let recipeSearchIndex = new Map();
let recipeSortData = new Map();
const originalOrder = new Map(cards.map((card, index) => [card, index]));

function normalizeSearch(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function sortRecipeCards() {
  const mode = sortSelect.value;
  const sortedCards = [...cards].sort((a, b) => {
    const dataA = recipeSortData.get(a);
    const dataB = recipeSortData.get(b);
    let comparison = 0;
    if (mode === 'prep-asc' || mode === 'prep-desc') {
      comparison = dataA.prepMinutes - dataB.prepMinutes;
      if (mode === 'prep-desc') comparison *= -1;
    } else if (mode === 'total-asc' || mode === 'total-desc') {
      comparison = dataA.totalMinutes - dataB.totalMinutes;
      if (mode === 'total-desc') comparison *= -1;
    } else if (mode === 'name-asc') {
      comparison = dataA.title.localeCompare(dataB.title, 'en', { sensitivity: 'base' });
    }
    return comparison || originalOrder.get(a) - originalOrder.get(b);
  });
  recipeGrid.append(...sortedCards);
}

function updateRecipes() {
  const terms = normalizeSearch(searchInput.value.trim()).split(/\s+/).filter(Boolean);
  const searchMatches = cards.filter((card) => {
    const text = recipeSearchIndex.get(card) || '';
    return terms.every((term) => text.includes(term));
  });
  const searchMatchSet = new Set(searchMatches);
  let visible = 0;
  for (const card of cards) {
    const categoryMatch = activeFilter === 'all' || card.dataset.category === activeFilter;
    const show = categoryMatch && searchMatchSet.has(card);
    card.hidden = !show;
    if (show) visible += 1;
  }
  emptyState.hidden = visible !== 0;
  status.textContent = `Showing ${visible} of ${cards.length} ${cards.length === 1 ? 'recipe' : 'recipes'}`;
  clearSearchButton.hidden = searchInput.value.trim() === '';
  clearFiltersButton.hidden = activeFilter === 'all' && searchInput.value.trim() === '';
  for (const badge of filterCounts) {
    const category = badge.dataset.countFor;
    const count = category === 'all'
      ? searchMatches.length
      : searchMatches.filter((card) => card.dataset.category === category).length;
    badge.textContent = String(count);
  }
  sortRecipeCards();
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    updateRecipes();
  });
});
searchInput.addEventListener('input', updateRecipes);
sortSelect.addEventListener('change', updateRecipes);
clearSearchButton.addEventListener('click', () => {
  searchInput.value = '';
  updateRecipes();
  searchInput.focus();
});
clearFiltersButton.addEventListener('click', () => {
  searchInput.value = '';
  activeFilter = 'all';
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === 'all';
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  updateRecipes();
  searchInput.focus();
});
document.querySelector('#reset-search').addEventListener('click', () => {
  searchInput.value = '';
  activeFilter = 'all';
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === 'all';
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  updateRecipes();
  searchInput.focus();
});

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  navigation.classList.toggle('open', !isOpen);
});
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  }
});

const recipes = {
  biryani: {
    title: 'Pakistani chicken biryani', category: 'RICE & BIRYANI',
    subtitle: 'Layered basmati rice, tender chicken and a fragrant TAVAAZO masala.',
    image: 'assets/chicken-biryani.webp', imageAlt: 'Pakistani chicken biryani, ready for the table',
    prep: '25 min', cook: '55 min', serves: '6',
    source: 'https://www.mjagrogroup.com/recipes/chicken-biryani/',
    ingredients: ['750g bone-in chicken pieces', '500g basmati rice, rinsed and soaked for 30 minutes', '1 packet TAVAAZO Biryani Masala', '250g plain yoghurt', '3 medium onions, thinly sliced', '3 medium tomatoes, chopped', '2 tablespoons TAVAAZO Ginger Garlic Paste', '120ml cooking oil', '1 lemon, sliced', 'Fresh mint and coriander', 'Optional: saffron or yellow food colour mixed with 3 tablespoons warm milk'],
    steps: [
      'Heat the oil in a heavy pot and fry the sliced onions until deep golden. Reserve one-third for layering.',
      'Add the chicken and cook for 5 minutes. Stir in the ginger garlic paste, tomatoes, yoghurt and TAVAAZO Biryani Masala.',
      'Cover and cook over medium heat for 20–25 minutes, stirring occasionally, until the chicken is tender and the masala is thick.',
      'Meanwhile, boil the soaked rice in salted water until about 70% cooked. Drain thoroughly.',
      'Spread half the rice over the chicken. Add mint, coriander, lemon and some reserved fried onion, then cover with the remaining rice.',
      'Drizzle over the saffron milk, top with the remaining fried onion and cover tightly.',
      'Steam on very low heat for 15–20 minutes. Rest for 5 minutes, then gently fold the layers and serve.'
    ]
  },
  tikka: {
    title: 'Chicken tikka boti', category: 'GRILL & BBQ',
    subtitle: 'A yoghurt marinade, TAVAAZO Tikka Boti Masala and a smoky finish.',
    image: 'assets/chicken-tikka-boti.webp', imageAlt: 'Smoky chicken tikka boti',
    prep: '20 min + marinating', cook: '18 min', serves: '4',
    source: 'https://www.mjagrogroup.com/recipes/chicken-tikka-boti/',
    ingredients: ['700g boneless chicken thigh, cut into 4cm cubes', '1 packet TAVAAZO Tikka Boti Masala', '150g plain yoghurt', '1 tablespoon TAVAAZO Ginger Garlic Paste', '2 tablespoons lemon juice', '2 tablespoons cooking oil', '1 red onion and 1 green pepper, cut into chunks', 'Lemon wedges, onion rings and mint chutney to serve'],
    steps: [
      'Mix the TAVAAZO Tikka Boti Masala with yoghurt, ginger garlic paste, lemon juice and oil.',
      'Coat the chicken thoroughly, cover and marinate for at least 2 hours or overnight in the refrigerator.',
      'Thread the chicken onto skewers, alternating with onion and pepper if desired.',
      'Barbecue over medium-high heat, turning regularly, for 14–18 minutes until lightly charred and cooked through.',
      'For oven cooking, place on a rack over a lined tray and cook at 220°C for 16–20 minutes, turning once. Finish briefly under the grill for colour.',
      'Rest for 3 minutes and serve with lemon, onion rings, naan and mint chutney.'
    ]
  },
  chapli: {
    title: 'Pakistani chapli kabab', category: 'SMALL PLATES',
    subtitle: 'Crisp-edged, juicy kababs with fresh herbs and TAVAAZO Chapli Kabab Masala.',
    image: 'assets/chapli-kabab.webp', imageAlt: 'Pakistani chapli kabab with crisp edges',
    prep: '25 min', cook: '20 min', serves: '5',
    source: 'https://www.mjagrogroup.com/recipes/chapli-kabab/',
    ingredients: ['750g minced beef with approximately 20% fat', '1 packet TAVAAZO Chapli Kabab Masala', '1 medium onion, finely chopped and squeezed dry', '2 medium tomatoes, deseeded and finely chopped', '1 egg', '4 tablespoons maize flour or gram flour', '2 green chillies, finely chopped', 'Fresh coriander, chopped', 'Cooking oil for shallow frying', 'Lemon wedges and mint chutney to serve'],
    steps: [
      'Combine the minced beef, TAVAAZO Chapli Kabab Masala, onion, one chopped tomato, egg, flour, green chillies and coriander.',
      'Mix firmly for 3–4 minutes until the mixture becomes cohesive. Cover and rest in the refrigerator for 20 minutes.',
      'Divide into 10 portions. With damp hands, flatten each portion into a broad, thin patty and press a tomato slice or a little chopped tomato into the top.',
      'Heat a shallow layer of oil in a heavy frying pan over medium heat.',
      'Cook the kababs in batches for 4–5 minutes per side until browned, crisp at the edges and cooked through.',
      'Drain briefly and serve hot with naan, onion, lemon and mint chutney.'
    ]
  },
  hyderabadi: {
    title: 'Hyderabadi dum biryani', category: 'RICE & BIRYANI',
    subtitle: 'Marinated chicken and saffron rice sealed together for the classic dum finish.',
    image: 'assets/hyderabadi-dum-biryani.webp', imageAlt: 'Hyderabadi dum biryani with saffron rice and fried onions',
    prep: '45 min + 2 hr marinating', cook: '1 hr 20 min', serves: '6', source: 'https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk', sourceLabel: 'Open the TAVAAZO cookbook',
    ingredients: ['800g bone-in chicken pieces', '200g full-fat yoghurt, whisked smooth', '2½ tbsp TAVAAZO Biryani Masala', '1 tbsp ginger-garlic paste', '2 tsp red chilli powder', '1 tsp salt', '2 tbsp fried onions (barista)', '500g basmati rice, soaked 30 minutes', '2 bay leaves', '4 cloves', '2 black cardamom', '1 tsp salt and water to boil', '4 tbsp ghee', '1 large onion, thinly sliced and fried crisp', 'Fresh mint and coriander', 'Pinch of saffron dissolved in 3 tbsp warm milk', '2 tbsp rose water', '2 tbsp kewra water'],
    steps: [
      'Combine all marinade ingredients with the chicken. Toss well, cover, and refrigerate for a minimum of 2 hours, ideally overnight.',
      'Bring a large pot of heavily salted water to a rolling boil. Add whole spices and parboil the soaked rice until 70% cooked — grains should be firm with a white centre. Drain immediately.',
      'In a heavy-based pot, heat 2 tbsp ghee over medium-high heat. Add the marinated chicken and cook for 8 minutes, turning once, until the marinade coats and tightens slightly.',
      'Layer half the parboiled rice over the chicken. Scatter half the fried onions, mint, and coriander. Drizzle with saffron milk and half the rose water.',
      'Add the remaining rice in a second layer. Top with remaining onions, herbs, saffron milk, rose water, and kewra water. Dot the surface with remaining ghee.',
      'Seal the pot lid tightly with a rope of wet dough or aluminium foil. Cook on high heat for 5 minutes, then reduce to the lowest possible flame and cook for a further 35–40 minutes.',
      'Allow the pot to rest sealed for 15 minutes off the heat before opening. Mix gently from the base with a flat spatula, incorporating the layers. Serve immediately.'
    ]
  },
  sindhi: {
    title: 'Sindhi biryani', category: 'RICE & BIRYANI',
    subtitle: 'A tangy layered biryani with dried plums, green chillies and fragrant rice.',
    image: 'assets/sindhi-biryani.webp', imageAlt: 'Sindhi biryani with dried plums and green chillies',
    prep: '30 min', cook: '1 hr 10 min', serves: '6', source: 'https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk', sourceLabel: 'Open the TAVAAZO cookbook',
    ingredients: ['800g bone-in chicken or mutton', '3 medium tomatoes, chopped', '250g yoghurt', '2 tbsp TAVAAZO Biryani Masala', '1 tbsp ginger-garlic paste', '2 tsp red chilli powder', '1 tsp turmeric', '6–8 whole dried plums (alu bukhara)', '4 green chillies, slit', '3 tbsp oil', '1 large onion, sliced thin and fried crisp', 'Salt to taste', '500g basmati rice, soaked 30 minutes', '1 tsp salt', 'Bay leaf, cloves and black cardamom', 'Fresh mint and coriander', 'Saffron milk', '2 tbsp ghee'],
    steps: [
      'Heat oil in a heavy pot. Fry the sliced onion until golden and remove half for garnish.',
      'In remaining oil and onions, add ginger-garlic paste and cook 2 minutes. Add TAVAAZO Biryani Masala, red chilli, and turmeric. Stir 1 minute.',
      'Add tomatoes and cook until pulpy, about 10 minutes. Add chicken or mutton and seal over high heat for 5 minutes.',
      'Add yoghurt, dried plums, green chillies, and salt. Cover and cook until meat is nearly tender — 25 minutes for chicken, 50 minutes for mutton.',
      'Parboil soaked rice in salted water with whole spices to 70% doneness. Drain.',
      'Layer parboiled rice over the masala. Add reserved fried onions, mint, coriander, and saffron milk. Dot with ghee and seal. Dum on low heat 30 minutes.',
      'Rest 10 minutes sealed before opening. Plate carefully to show the layering.'
    ]
  },
  yakhni: {
    title: 'Yakhni pulao', category: 'RICE & PULAO',
    subtitle: 'Tender meat and fragrant basmati rice cooked in a gently spiced stock.',
    image: 'assets/yakhni-pulao.webp', imageAlt: 'Yakhni pulao with tender meat and basmati rice',
    prep: '20 min', cook: '1 hr 30 min', serves: '6', source: 'https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk', sourceLabel: 'Open the TAVAAZO cookbook',
    ingredients: ['800g bone-in mutton or chicken', '2 litres water', '1½ tbsp TAVAAZO Biryani Masala', '1 large onion, halved', '1 head garlic, halved horizontally', '5cm fresh ginger', '2 bay leaves', '1 tsp whole peppercorns', 'Salt', '500g basmati rice, soaked 30 minutes', '3 tbsp ghee', '1 large onion, sliced', '3 green cardamom pods', '2 cloves', '1 cinnamon stick', 'Salt to taste'],
    steps: [
      'Place meat, water, TAVAAZO Biryani Masala, halved onion, garlic, ginger, bay leaves, peppercorns, and salt in a large pot. Bring to a boil.',
      'Reduce heat and simmer uncovered for 45–60 minutes until meat is tender and the stock is fragrant. Strain stock through a fine sieve — reserve both meat and stock.',
      'Measure 800ml of the strained yakhni. Adjust salt — it should taste well-seasoned.',
      'In a separate pot, heat ghee over medium heat. Fry sliced onion until golden. Add whole spices (cardamom, cloves, cinnamon) and stir 30 seconds.',
      'Add drained rice and stir gently to coat in ghee for 2 minutes.',
      'Pour in the measured yakhni. Bring to a boil, then reduce heat to very low, cover tightly, and cook 18–20 minutes.',
      'Fold the reserved meat pieces through the cooked rice. Cover and allow to steam for 5 more minutes before serving.'
    ]
  },
  'chicken-qorma': {
    title: 'Chicken qorma', category: 'CURRIES & COMFORT',
    subtitle: 'Golden onions, yoghurt and warm spices build a deep, silky gravy.',
    image: 'assets/chicken-qorma.webp', imageAlt: 'Chicken qorma in a rich golden yoghurt and onion gravy',
    prep: '20 min', cook: '50 min', serves: '4', source: 'https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk', sourceLabel: 'Open the TAVAAZO cookbook',
    ingredients: ['800g bone-in chicken pieces', '250g full-fat yoghurt, whisked', '2½ tbsp TAVAAZO Qorma Masala', '2 large onions, finely sliced', '4 tbsp oil or ghee', '1 tbsp ginger-garlic paste', '1 tsp red chilli powder', '½ tsp turmeric', 'Salt to taste', '2 tbsp fried onions', '1 tsp kewra water (optional)', 'Fresh coriander to garnish'],
    steps: [
      'Heat oil in a heavy pot. Fry sliced onions over medium heat, stirring regularly, until deep golden brown — 20–25 minutes. This is the foundation of qorma colour and depth. Do not rush.',
      'Add ginger-garlic paste and cook 2 minutes. Add TAVAAZO Qorma Masala, red chilli, and turmeric. Stir 1 minute over medium heat.',
      'Reduce heat to low. Add whisked yoghurt a tablespoon at a time, stirring constantly to prevent curdling. Once all yoghurt is incorporated, raise heat slightly.',
      'Add chicken pieces. Stir to coat. Cook over medium heat for 10 minutes, turning occasionally, until chicken changes colour throughout.',
      'Add 100ml water. Cover and cook 25–30 minutes on low heat until chicken is completely tender and oil rises to the surface.',
      'Finish with fried onions and kewra water if using. Garnish with fresh coriander and serve.'
    ]
  },
  'shahi-qorma': {
    title: 'Mutton shahi qorma', category: 'CURRIES & COMFORT',
    subtitle: 'A celebratory mutton qorma finished with cashew, cream and saffron.',
    image: 'assets/mutton-shahi-qorma.webp', imageAlt: 'Mutton shahi qorma with saffron and creamy cashew gravy',
    prep: '30 min', cook: '1 hr 30 min', serves: '6', source: 'https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk', sourceLabel: 'Open the TAVAAZO cookbook',
    ingredients: ['1kg bone-in mutton shoulder, cut into large pieces', '300g yoghurt, whisked', '3 tbsp TAVAAZO Qorma Masala', '3 large onions, thinly sliced and fried until deep golden', '4 tbsp ghee', '1 tbsp ginger paste', '1 tbsp garlic paste', '2 tsp red chilli powder', '½ tsp turmeric', 'Salt', '50g raw cashews, soaked and blended with 100ml water to a smooth paste', '4 tbsp double cream', '½ tsp saffron steeped in 2 tbsp warm milk', '1 tsp rose water', '1 tsp kewra water'],
    steps: [
      'Blend the fried onions into a smooth paste with 2 tbsp water. Set aside.',
      'Heat ghee in a heavy-based pot. Add ginger and garlic paste, cook 2 minutes.',
      'Add TAVAAZO Qorma Masala, red chilli, and turmeric. Stir over medium heat 1 minute.',
      'Add the fried onion paste. Cook 5 minutes, stirring frequently.',
      'Add yoghurt in stages, whisking between additions over low heat.',
      'Add mutton pieces. Seal over high heat 5 minutes. Reduce heat, cover, and cook 50–60 minutes until mutton is very tender.',
      'Stir in cashew paste and cream. Simmer uncovered for 10 minutes until gravy thickens.',
      'Finish with saffron milk, rose water, and kewra water. Taste and adjust salt.'
    ]
  },
  'peshawari-karahi': {
    title: 'Peshawari karahi', category: 'CURRIES & KARAHI',
    subtitle: 'High-heat seared meat, ripe tomatoes, green chillies and fresh ginger.',
    image: 'assets/peshawari-karahi.webp', imageAlt: 'Peshawari karahi with tomato masala, green chillies and ginger',
    prep: '15 min', cook: '35 min', serves: '4', source: 'https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk', sourceLabel: 'Open the TAVAAZO cookbook',
    ingredients: ['800g bone-in chicken or mutton, curry-cut', '4 medium tomatoes, roughly chopped', '2½ tbsp TAVAAZO Karahi Masala', '4 tbsp oil', '1 tbsp ginger-garlic paste', '5cm fresh ginger, julienned (for finishing)', '4–6 green chillies, slit', '1 tsp red chilli powder', 'Salt to taste', 'Fresh coriander and julienned ginger to garnish'],
    steps: [
      'Heat oil in a wok or karahi over high heat. Add ginger-garlic paste and cook 1 minute until fragrant.',
      'Add chicken pieces and sear over high heat for 5 minutes, turning occasionally. The meat should take on some colour.',
      'Add TAVAAZO Karahi Masala and red chilli powder. Stir vigorously for 1 minute, coating the meat completely.',
      'Add chopped tomatoes. Cook over high heat, stirring frequently and breaking tomatoes down, for 15–18 minutes. The tomatoes should dissolve completely into a thick, rich sauce.',
      'Add green chillies and salt. Continue cooking until oil separates and floats on the surface — about 5 more minutes.',
      'Reduce heat to medium. Add julienned ginger and half the fresh coriander. Stir through.',
      'Serve directly from the karahi, garnished with remaining coriander, more fresh ginger, and whole green chillies.'
    ]
  },
  'white-karahi': {
    title: 'White karahi', category: 'CURRIES & KARAHI',
    subtitle: 'A mild, creamy karahi with yoghurt, white pepper, chilli and fresh ginger.',
    image: 'assets/white-karahi.webp', imageAlt: 'White karahi chicken in a pale cream sauce with green chilli and ginger',
    prep: '20 min', cook: '40 min', serves: '4', source: 'https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk', sourceLabel: 'Open the TAVAAZO cookbook',
    ingredients: ['800g bone-in chicken', '200g yoghurt, whisked', '150ml single cream', '2 tbsp TAVAAZO Karahi Masala', '4 tbsp oil', '1 tbsp ginger-garlic paste', '4 green chillies, slit', '5cm ginger, julienned', '1 tsp white pepper', 'Salt to taste'],
    steps: [
      'Heat oil in a wok over high heat. Add ginger-garlic paste and cook 1 minute.',
      'Add chicken pieces and sear over high heat for 5 minutes.',
      'Add TAVAAZO Karahi Masala and white pepper. Stir well.',
      'Reduce heat to medium-low. Add yoghurt in stages, stirring between each addition.',
      'Add green chillies and half the ginger. Cover and cook 20–25 minutes until chicken is completely tender.',
      'Stir in cream and cook uncovered for 5 minutes until sauce coats the meat.',
      'Garnish with remaining julienned ginger and serve immediately.'
    ]
  }
};

recipeSearchIndex = new Map(cards.map((card) => {
  const recipeKey = card.querySelector('[data-recipe]')?.dataset.recipe;
  const recipe = recipes[recipeKey];
  const searchableFields = [
    card.dataset.search,
    card.querySelector('h3')?.textContent,
    card.querySelector('.recipe-meta')?.textContent,
    card.querySelector(':scope > p')?.textContent,
    card.querySelector('.blend-tag')?.textContent,
    recipe?.title,
    recipe?.subtitle,
    recipe?.category,
    ...(recipe?.ingredients || [])
  ];
  return [card, normalizeSearch(searchableFields.filter(Boolean).join(' '))];
}));

function durationInMinutes(value) {
  let minutes = 0;
  for (const [, amount, unit] of value.matchAll(/(\d+)\s*(hours?|hrs?|minutes?|mins?)\b/gi)) {
    minutes += Number(amount) * (/^(?:h|hr|hrs|hour|hours)$/i.test(unit) ? 60 : 1);
  }
  return minutes;
}

recipeSortData = new Map(cards.map((card) => {
  const recipeKey = card.querySelector('[data-recipe]')?.dataset.recipe;
  const recipe = recipes[recipeKey];
  const prepMinutes = durationInMinutes(recipe.prep);
  const cookMinutes = durationInMinutes(recipe.cook);
  return [card, { title: recipe.title, prepMinutes, totalMinutes: prepMinutes + cookMinutes }];
}));
updateRecipes();

const recipeDialog = document.querySelector('#recipe-dialog');
const closeDialogButton = document.querySelector('.dialog-close');
const ingredientsPanel = document.querySelector('.ingredients-panel');
let currentRecipe = null;
let currentStep = 0;
let lastTrigger = null;

function renderRecipeStep() {
  const total = currentRecipe.steps.length;
  document.querySelector('#step-count').textContent = `STEP ${String(currentStep + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  document.querySelector('#step-number').textContent = String(currentStep + 1).padStart(2, '0');
  document.querySelector('#step-text').textContent = currentRecipe.steps[currentStep];
  document.querySelector('#step-progress-fill').style.width = `${((currentStep + 1) / total) * 100}%`;
  const previousButton = document.querySelector('#step-prev');
  const nextButton = document.querySelector('#step-next');
  previousButton.disabled = currentStep === 0;
  nextButton.textContent = currentStep === total - 1 ? 'Finish recipe' : 'Next step';
}

function openRecipe(recipeKey, trigger) {
  currentRecipe = recipes[recipeKey];
  if (!currentRecipe) return;
  currentStep = 0;
  lastTrigger = trigger;
  document.querySelector('#dialog-title').textContent = currentRecipe.title;
  document.querySelector('#dialog-category').textContent = currentRecipe.category;
  document.querySelector('#dialog-subtitle').textContent = currentRecipe.subtitle;
  document.querySelector('#dialog-image').src = currentRecipe.image;
  document.querySelector('#dialog-image').alt = currentRecipe.imageAlt;
  document.querySelector('#dialog-prep').textContent = currentRecipe.prep;
  document.querySelector('#dialog-cook').textContent = currentRecipe.cook;
  document.querySelector('#dialog-serves').textContent = currentRecipe.serves;
  const ingredients = document.querySelector('#dialog-ingredients');
  ingredients.replaceChildren(...currentRecipe.ingredients.map((ingredient) => {
    const item = document.createElement('li');
    item.textContent = ingredient;
    return item;
  }));
  document.querySelector('#ingredient-count').textContent = `(${currentRecipe.ingredients.length})`;
  document.querySelector('#dialog-source').href = currentRecipe.source;
  document.querySelector('#dialog-source-label').textContent = currentRecipe.sourceLabel || 'See the full recipe on TAVAAZO';
  ingredientsPanel.open = true;
  renderRecipeStep();
  recipeDialog.showModal();
}

document.querySelectorAll('.recipe-detail-trigger, .recipe-image-trigger').forEach((button) => {
  button.addEventListener('click', () => openRecipe(button.dataset.recipe, button));
});
closeDialogButton.addEventListener('click', () => recipeDialog.close());
document.querySelector('#step-prev').addEventListener('click', () => {
  if (currentStep > 0) {
    currentStep -= 1;
    renderRecipeStep();
  }
});
document.querySelector('#step-next').addEventListener('click', () => {
  if (currentStep < currentRecipe.steps.length - 1) {
    currentStep += 1;
    renderRecipeStep();
  } else {
    recipeDialog.close();
  }
});
recipeDialog.addEventListener('click', (event) => {
  if (event.target === recipeDialog) recipeDialog.close();
});
recipeDialog.addEventListener('close', () => {
  if (lastTrigger?.isConnected) lastTrigger.focus();
});
