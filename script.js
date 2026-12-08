const cards = [...document.querySelectorAll('.recipe-card')];
const filters = [...document.querySelectorAll('.filter')];
const grid = document.querySelector('#recipe-grid');
const search = document.querySelector('#recipe-search');
const sort = document.querySelector('#recipe-sort');
const diet = document.querySelector('#recipe-diet');
const dietNote = document.querySelector('#diet-note');
const halal = document.querySelector('#halal');
const quick = document.querySelector('#quick');
const spice = document.querySelector('#spice');
const language = document.querySelector('#dish-language');
let category = 'all';

function normalise(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/\b(?:kebab|kabab)s?\b/g, 'kabab')
    .replace(/\b(?:keema|kheema)\b/g, 'qeema')
    .replace(/\bkorma\b/g, 'qorma');
}

const searchable = new Map(cards.map(card => [card, normalise(card.dataset.search)]));

function refresh() {
  const terms = normalise(search.value.trim()).split(/\s+/).filter(Boolean);
  const matched = cards.filter(card =>
    terms.every(term => searchable.get(card).includes(term)) &&
    (!diet.value || card.dataset.dietTags.split(' ').includes(diet.value)) &&
    (!halal.checked || card.dataset.halal === 'ready') &&
    (!quick.checked || Number(card.dataset.total) < 30) &&
    (!spice.value || card.dataset.spice === spice.value));
  const visible = new Set(matched.filter(card => category === 'all' || card.dataset.category === category));
  cards.forEach(card => { card.hidden = !visible.has(card); });
  for (const button of filters) {
    const key = button.dataset.filter;
    const selected = key === category;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
    button.querySelector('.filter-count').textContent = key === 'all'
      ? matched.length : matched.filter(card => card.dataset.category === key).length;
  }
  const ordered = [...cards];
  if (sort.value === 'name-asc') {
    ordered.sort((a, b) => a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent));
  } else if (sort.value !== 'featured') {
    const [field, direction] = sort.value.split('-');
    const sign = direction === 'asc' ? 1 : -1;
    ordered.sort((a, b) => sign * (Number(a.dataset[field]) - Number(b.dataset[field])));
  }
  grid.append(...ordered);
  document.querySelector('#recipe-status').textContent = `Showing ${visible.size} of ${cards.length} recipes`;
  document.querySelector('#empty-state').hidden = visible.size > 0;
  document.querySelector('#clear-search').hidden = !search.value.trim();
  document.querySelector('#clear-filters').hidden = !(search.value.trim() || category !== 'all' || diet.value || halal.checked || quick.checked || spice.value);
  dietNote.hidden = !diet.value;
  document.querySelector('#halal-note').hidden = !halal.checked;
}

function clearFilters() {
  search.value = '';
  category = 'all';
  diet.value = '';
  halal.checked = quick.checked = false;
  spice.value = '';
  refresh();
  search.focus();
}

function translateNames() {
  const urdu = language.value === 'ur-Latn';
  for (const name of document.querySelectorAll('[data-name-urdu]')) {
    name.textContent = urdu ? name.dataset.nameUrdu : name.dataset.nameEnglish;
    name.lang = urdu ? 'ur-Latn' : 'en-GB';
  }
}

filters.forEach(button => button.addEventListener('click', () => {
  category = button.dataset.filter;
  refresh();
}));
search.addEventListener('input', refresh);
[sort, diet, halal, quick, spice].forEach(input => input.addEventListener('change', refresh));
document.querySelector('#clear-search').addEventListener('click', () => {
  search.value = '';
  refresh();
  search.focus();
});
document.querySelector('#clear-filters').addEventListener('click', clearFilters);
document.querySelector('#reset-search').addEventListener('click', clearFilters);
try {
  language.value = localStorage.getItem('tavaazo-dish-language') === 'ur-Latn' ? 'ur-Latn' : 'en';
} catch {}
language.addEventListener('change', () => {
  try { localStorage.setItem('tavaazo-dish-language', language.value); } catch {}
  translateNames();
  refresh();
});
translateNames();
refresh();

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

document.querySelector('#trade-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const lines = [['Name', 'name'], ['Business', 'business'], ['Country', 'country'], ['Products', 'products']];
  const body = lines.map(([label, field]) => `${label}: ${String(form.get(field)).trim()}`).join('\r\n');
  location.href = `mailto:info@mjagrogroup.com?subject=TAVAAZO%20bulk-pack%20enquiry&body=${encodeURIComponent(body)}`;
});

const pack = document.querySelector('.hero-pack');
if ('IntersectionObserver' in window) {
  const visibility = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) pack.classList.add('pack-seen');
    pack.classList.toggle('pack-visible', entry.isIntersecting);
  }, { threshold: 0.45 });
  visibility.observe(pack);
}

const tiltPreference = matchMedia('(min-width: 651px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
for (const card of cards) {
  const photo = card.querySelector('.recipe-photo');
  card.addEventListener('pointermove', event => {
    if (!tiltPreference.matches || event.pointerType !== 'mouse') return;
    const { left, top, width, height } = card.getBoundingClientRect();
    const x = (event.clientX - left) / width - 0.5;
    const y = (event.clientY - top) / height - 0.5;
    photo.style.setProperty('--tilt-x', `${-y * 6}deg`);
    photo.style.setProperty('--tilt-y', `${x * 6}deg`);
  }, { passive: true });
  card.addEventListener('pointerleave', () => {
    photo.style.removeProperty('--tilt-x');
    photo.style.removeProperty('--tilt-y');
  });
}
