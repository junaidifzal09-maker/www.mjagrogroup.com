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
  },
  "chicken-curry": {
    title: "Classic chicken curry", category: "CURRIES & KARAHI",
    subtitle: "Pakistani home-style chicken curry with onions, tomatoes and fresh coriander.",
    image: "assets/chicken-curry.webp", imageAlt: "Bone-in chicken in a golden onion and tomato gravy",
    prep: "15 min", cook: "About 1 hr", serves: "4",
    source: "https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk", sourceLabel: "Open the TAVAAZO cookbook",
    ingredients: [
      "800g bone-in chicken, curry cut",
      "2 medium onions, finely diced",
      "3 medium tomatoes, chopped",
      "2½ tbsp TAVAAZO Chicken Curry Masala",
      "3 tbsp oil",
      "1 tbsp ginger-garlic paste",
      "1 tsp red chilli powder",
      "½ tsp turmeric",
      "Salt",
      "Fresh coriander to garnish"
    ],
    steps: [
      "Heat the oil and brown the diced onions over medium heat for about 15 minutes. Stir in the ginger-garlic paste and cook for 2 minutes.",
      "Add the curry masala, red chilli and turmeric. Stir for 1 minute.",
      "Add the tomatoes and cook for about 10 minutes, until they break down.",
      "Turn up the heat and sear the chicken for 5 minutes. Pour in 200 ml water.",
      "Cover and simmer over medium-low heat for about 25 minutes, until the chicken is cooked through and the gravy thickens.",
      "Season to taste and finish with fresh coriander."
    ]
  },
  "tandoori-chicken": {
    title: "Tandoori chicken", category: "GRILL & BBQ",
    subtitle: "Yoghurt-marinated chicken roasted and finished under the grill for a smoky char.",
    image: "assets/tandoori-chicken.webp", imageAlt: "Charred tandoori chicken pieces with onion and lime",
    prep: "15 min + 4 hr marinating", cook: "35 min", serves: "4",
    source: "https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk", sourceLabel: "Open the TAVAAZO cookbook",
    ingredients: [
      "1 whole chicken, cut into 8 pieces (score meat deeply)",
      "3 tbsp TAVAAZO Tandoori Masala",
      "200g thick yoghurt",
      "1 tbsp ginger-garlic paste",
      "2 tbsp oil",
      "Juice of 1 lemon",
      "Salt to taste",
      "Sliced red onion",
      "Lemon wedges",
      "Fresh coriander",
      "Mint chutney"
    ],
    steps: [
      "Score each chicken piece two or three times so the marinade reaches the meat.",
      "Mix the yoghurt, tandoori masala, ginger-garlic paste, oil, lemon juice and salt into a smooth marinade.",
      "Rub the marinade into the chicken and the cuts. Cover and refrigerate for at least 4 hours or overnight.",
      "Heat the oven to 220°C, or 200°C fan. Place a rack over a foil-lined roasting tray.",
      "Roast the chicken on the rack for 25 minutes. Finish under the grill for 8–10 minutes until cooked through and lightly charred.",
      "Rest for 5 minutes. Serve with sliced onion, lemon, fresh coriander and mint chutney."
    ]
  },
  "mango-lassi": {
    title: "Mango lassi with chaat masala", category: "BRUNCH & DRINKS",
    subtitle: "Cold mango and yoghurt blended with a pinch of chaat masala for a tangy finish.",
    image: "assets/mango-lassi.webp", imageAlt: "Golden mango lassi with a light dusting of spice",
    prep: "5 min", cook: "0 min", serves: "2",
    source: "https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk", sourceLabel: "Open the TAVAAZO cookbook",
    ingredients: [
      "200g ripe mango pulp (fresh or tinned)",
      "300g natural yoghurt",
      "150ml cold milk",
      "2 tbsp sugar or honey",
      "¼ tsp TAVAAZO Chaat Masala (plus extra for garnish)",
      "Ice cubes"
    ],
    steps: [
      "Blend the chilled mango pulp, yoghurt, milk, sweetener, chaat masala and ice until smooth.",
      "Taste and adjust the sweetness.",
      "Pour into tall glasses and finish each with a pinch of chaat masala."
    ]
  },
  "seekh-kabab": {
    title: "Seekh kabab", category: "GRILL & BBQ",
    subtitle: "Lamb mince and fresh herbs shaped around skewers, chilled and grilled over high heat.",
    image: "assets/seekh-kabab.webp", imageAlt: "Grilled seekh kabab skewers with onion and herbs",
    prep: "20 min + 1 hr chilling", cook: "15 min", serves: "4",
    source: "https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk", sourceLabel: "Open the TAVAAZO cookbook",
    ingredients: [
      "500g lamb mince (not too lean — 15-20% fat ideal)",
      "2 tbsp TAVAAZO Qeema Masala",
      "1 tbsp ginger-garlic paste",
      "1 small onion, very finely grated",
      "2 green chillies, finely minced",
      "Handful fresh coriander, finely chopped",
      "½ tsp red chilli powder",
      "Salt to taste"
    ],
    steps: [
      "Squeeze excess moisture from the grated onion. Mix it with the lamb, qeema masala, ginger-garlic paste, chillies, coriander and salt for 3–4 minutes, until the mixture holds together.",
      "Cover and refrigerate for at least 1 hour.",
      "Wet your hands and press about 80 g of the mixture firmly around each flat skewer.",
      "Grill over high heat for 12–15 minutes, turning every 3–4 minutes, until charred and cooked through."
    ]
  },
  "beef-nihari": {
    title: "Beef nihari", category: "CURRIES & KARAHI",
    subtitle: "Slow-simmered beef shin in a velvety spiced gravy, finished with ginger and green chilli.",
    image: "assets/beef-nihari.webp", imageAlt: "Slow-cooked beef nihari in a spiced gravy",
    prep: "20 min", cook: "6–8 hrs", serves: "6",
    source: "https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk", sourceLabel: "Open the TAVAAZO cookbook",
    ingredients: [
      "1kg beef shin (nali gosht) or shank, bone-in",
      "3 tbsp TAVAAZO Nihari Masala",
      "4 tbsp oil or ghee",
      "2 large onions, thinly sliced",
      "1 tbsp ginger-garlic paste",
      "1 tsp red chilli powder",
      "½ tsp turmeric",
      "Salt",
      "1.5 litres water",
      "3 tbsp whole wheat flour (atta), mixed with 4 tbsp water into a smooth slurry",
      "Fresh ginger julienned",
      "Lemon wedges",
      "Fresh coriander",
      "2-4 green chillies, slit",
      "1 tsp TAVAAZO Nihari Masala for finishing"
    ],
    steps: [
      "Fry the sliced onions in the oil or ghee in a heavy pot until deep golden. Set half aside for the finish.",
      "Stir the ginger-garlic paste into the remaining onions and cook for 2 minutes.",
      "Add the 3 tbsp nihari masala, chilli powder and turmeric and stir for 1 minute.",
      "Add the beef shin and sear over high heat for about 5 minutes, turning occasionally.",
      "Pour in the water and bring to a boil. Reduce to a very low simmer, partly cover and cook for 5–6 hours, skimming occasionally, until the meat is very tender.",
      "Gradually whisk in the flour slurry. Simmer uncovered for about 20 minutes to thicken the gravy.",
      "Add the reserved onions, ginger, green chillies and remaining 1 tsp nihari masala. Adjust salt and serve with coriander and lemon."
    ]
  },
  "classic-qeema": {
    title: "Classic qeema (keema)", category: "CURRIES & KARAHI",
    subtitle: "A Pakistani mince curry with browned onions, tomatoes and warming spices.",
    image: "assets/classic-qeema.webp", imageAlt: "Pakistani qeema with fresh coriander and green chillies",
    prep: "10 min", cook: "30 min", serves: "4",
    source: "https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk", sourceLabel: "Open the TAVAAZO cookbook",
    ingredients: [
      "500g lamb or beef mince",
      "2 medium onions, finely diced",
      "2 tbsp TAVAAZO Qeema Masala",
      "3 tbsp oil",
      "1 tsp ginger-garlic paste",
      "2 medium tomatoes, finely chopped",
      "1 tsp red chilli powder",
      "½ tsp turmeric",
      "Salt to taste",
      "Fresh coriander and green chillies to garnish"
    ],
    steps: [
      "Heat the oil over medium-high heat and cook the onions until golden, about 12 minutes.",
      "Stir in the ginger-garlic paste for 1 minute.",
      "Add the qeema masala, chilli powder and turmeric and stir for 30 seconds.",
      "Add the mince and break it up as it cooks. Brown it over high heat for about 8 minutes, allowing excess liquid to evaporate.",
      "Add the tomatoes and cook for about 8 minutes, until soft and the mince is cooked through.",
      "Adjust the salt and garnish with coriander and green chillies."
    ]
  },
  "aloo-chaat": {
    title: "Aloo chaat", category: "SMALL PLATES",
    subtitle: "Crisp potatoes tossed in chaat masala and topped with chutneys, yoghurt and sev.",
    image: "assets/aloo-chaat.webp", imageAlt: "Crispy aloo chaat with chutneys, herbs and sev",
    prep: "15 min", cook: "20 min", serves: "4",
    source: "https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk", sourceLabel: "Open the TAVAAZO cookbook",
    ingredients: [
      "4 medium potatoes, boiled and cubed",
      "1½ tsp TAVAAZO Chaat Masala (plus more to taste)",
      "3 tbsp oil for shallow frying",
      "1 tsp red chilli powder",
      "2 tbsp tamarind chutney",
      "2 tbsp mint-coriander chutney",
      "2 tbsp yoghurt, whisked",
      "Sev (thin chickpea noodles) for garnish",
      "Pomegranate seeds (optional)",
      "Fresh coriander"
    ],
    steps: [
      "Heat the oil in a pan over high heat. Fry the boiled potato cubes in one layer, turning to crisp all sides.",
      "Take the potatoes off the heat and toss with chaat masala and chilli powder while hot.",
      "Plate the potatoes and drizzle with the tamarind and mint-coriander chutneys.",
      "Spoon over whisked yoghurt and top with sev, coriander and optional pomegranate.",
      "Finish with a little more chaat masala to taste and serve immediately."
    ]
  },
  "masala-shakshuka": {
    title: "Masala shakshuka", category: "BRUNCH & DRINKS",
    subtitle: "Eggs set in a karahi-spiced tomato sauce with feta, coriander and green chilli.",
    image: "assets/masala-shakshuka.webp", imageAlt: "Shakshuka eggs in tomato sauce with herbs",
    prep: "10 min", cook: "25 min", serves: "4",
    source: "https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk", sourceLabel: "Open the TAVAAZO cookbook",
    ingredients: [
      "400g tinned crushed tomatoes",
      "2 medium onions, finely diced",
      "3 garlic cloves, minced",
      "2 tbsp TAVAAZO Karahi Masala",
      "3 tbsp olive oil",
      "1 tsp paprika",
      "1 tsp cumin",
      "Salt and black pepper",
      "6 large free-range eggs",
      "100g feta cheese, crumbled",
      "Fresh coriander",
      "Green chillies, sliced",
      "Crusty bread to serve"
    ],
    steps: [
      "Soften the onions in olive oil in a wide pan for about 8 minutes. Add the garlic and cook for 1 more minute.",
      "Stir in the karahi masala, paprika and cumin for 1 minute.",
      "Add the crushed tomatoes, season, and simmer for 12–15 minutes until thick.",
      "Make six wells in the sauce and crack an egg into each.",
      "Cover and cook over medium-low heat for 6–8 minutes, until the whites are set. Cook longer for firm yolks.",
      "Top with crumbled feta, coriander and sliced chillies.",
      "Serve from the pan with crusty bread."
    ]
  },
  "tandoori-chicken-pizza": {
    title: "Tandoori chicken pizza", category: "SMALL PLATES",
    subtitle: "Charred tandoori chicken, mozzarella and red onion on a crisp base with mango chutney.",
    image: "assets/tandoori-chicken-pizza.webp", imageAlt: "Tandoori chicken pizza with red onion and mozzarella",
    prep: "20 min + 1 hr marinating", cook: "30 min", serves: "2 pizzas",
    source: "https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk", sourceLabel: "Open the TAVAAZO cookbook",
    ingredients: [
      "400g boneless chicken thigh, cubed",
      "2 tbsp TAVAAZO Tandoori Masala",
      "100g yoghurt",
      "1 tbsp oil",
      "Salt",
      "2 pizza bases (store-bought or homemade)",
      "200ml passata seasoned with garlic and oregano",
      "200g mozzarella, shredded",
      "½ red onion, thinly sliced",
      "Green chillies, sliced",
      "Fresh coriander after baking",
      "2 tbsp mango chutney (drizzled at the end)"
    ],
    steps: [
      "Mix the chicken with tandoori masala, yoghurt, oil and salt. Cover and refrigerate for at least 1 hour.",
      "Cook the chicken in a hot pan or under the grill for 12–15 minutes, until cooked through and lightly charred. Slice it.",
      "Heat the oven to 230°C and spread the seasoned passata over the pizza bases.",
      "Top with mozzarella, red onion, green chillies and the cooked tandoori chicken.",
      "Bake for 12–14 minutes, until the crust is golden and the cheese bubbles.",
      "Finish with fresh coriander and a drizzle of mango chutney."
    ]
  },
  "samosa-spring-rolls": {
    title: "Samosa spring rolls", category: "SMALL PLATES",
    subtitle: "Crisp spring-roll wrappers filled with spiced mince, potato and fresh coriander.",
    image: "assets/samosa-spring-rolls.webp", imageAlt: "Golden spring rolls with a spiced mince and potato filling",
    prep: "30 min", cook: "20 min", serves: "20 rolls",
    source: "https://docs.google.com/document/d/1xfDGGlXY0vEUgGMZFpxPxPghYnburpzwJrlqSqmqF2w/edit?usp=drivesdk", sourceLabel: "Open the TAVAAZO cookbook",
    ingredients: [
      "300g lamb or beef mince",
      "2 medium potatoes, boiled and mashed",
      "1½ tbsp TAVAAZO Qeema Masala",
      "1 small onion, finely diced",
      "2 green chillies, minced",
      "Handful fresh coriander",
      "Salt",
      "1 tsp oil",
      "20 spring roll wrappers (from Asian grocery)",
      "Oil for deep frying",
      "Flour-water paste for sealing"
    ],
    steps: [
      "Cook the mince and onion in 1 tsp oil. Stir in the qeema masala and cook until the mince is cooked through.",
      "Mix the cooked mince with the mashed potato, chillies and coriander. Season with salt.",
      "Place about 2 tbsp of filling on a wrapper. Fold and roll firmly, sealing the edge with flour-water paste. Repeat.",
      "Fry the rolls in batches at 175°C for 4–5 minutes until golden and crisp.",
      "Drain and serve hot, with mint chutney if you like."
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
