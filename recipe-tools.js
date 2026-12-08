const dialog = document.querySelector('#recipe-dialog');
const cook = document.querySelector('#cook');
const { ingredients, steps, yield: baseYield } = JSON.parse(document.querySelector('#cook-data').textContent);
const portions = document.querySelector('#yield');
const units = document.querySelector('#units');
const checklist = document.querySelector('#checklist');
const next = document.querySelector('#step-next');
const previous = document.querySelector('#step-prev');
const timerOptions = document.querySelector('#timers');
const timerStatus = document.querySelector('#timer-status');
const timerAnnouncement = document.querySelector('#timer-announcement');
const wakeStatus = document.querySelector('#wake-status');
const language = document.querySelector('#dish-language');
let currentStep = 0;
let timer = null;
let timerDeadline = 0;
let wakeLock = null;
let wakePending = false;
let wakeGeneration = 0;

const fractions = { '¼': 1/4, '½': 1/2, '¾': 3/4, '⅓': 1/3, '⅔': 2/3, '⅛': 1/8 };
const number = '(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?[¼½¾⅓⅔⅛]?|[¼½¾⅓⅔⅛])';
const amount = `(${number})(?:\\s*[-–]\\s*(${number}))?`;
const measure = '(?:millilitres?|litres?|kilograms?|grams?|tablespoons?|teaspoons?|tbsp|tsp|kg|ml|g|l)';
const lead = new RegExp(`^(?:optional:\\s*)?(?:juice of\\s+|zest of\\s+)?${amount}`, 'i');
const quantities = new RegExp(`\\b(?:with|and|in)\\s+${amount}\\s*(${measure}\\b|red onion\\b|green pepper\\b)`, 'gi');
const volume = /^(ml|millilitres?|l|litres?)\b/i;
const formatter = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 });

function numeric(text) {
  if (text.includes('/')) {
    const pieces = text.split(/\s+/);
    const [n, d] = pieces.pop().split('/').map(Number);
    return Number(pieces[0] || 0) + n / d;
  }
  const suffix = text.at(-1);
  return suffix in fractions ? Number(text.slice(0, -1)) + fractions[suffix] : Number(text);
}

function scaleText(text, count, useCups) {
  const factor = count / baseYield;
  const format = (a, b, scale) => {
    const first = formatter.format(numeric(a) * scale);
    return b ? `${first}–${formatter.format(numeric(b) * scale)}` : first;
  };
  function replace(match, first, second, tail) {
    const unit = tail.trim().match(volume)?.[1];
    if (useCups && unit) {
      const ratio = /^l/i.test(unit) ? 4 : 1/250;
      const upper = numeric(second || first) * factor * ratio;
      if (upper >= .24) {
        const prefix = match.slice(0, match.indexOf(first));
        return prefix + format(first, second, factor * ratio) + ' cup' +
          (upper === 1 && !second ? '' : 's') + tail.trimStart().slice(unit.length);
      }
    }
    if (factor === 1) return match + tail;
    const prefix = match.slice(0, match.indexOf(first));
    const space = new RegExp(`^${measure}\\b`,'i').test(tail) ? ' ' : '';
    return prefix + format(first, second, factor) + space + tail;
  }
  const leading = text.match(lead);
  let result = leading ? replace(leading[0], leading[1], leading[2], text.slice(leading[0].length)) : text;
  result = result.replace(quantities, (match, first, second, unit) => {
    // Ignore quantities in process instructions, such as a 4 cm cut.
    const head = match.slice(0, match.lastIndexOf(unit));
    return replace(head.trimEnd(), first, second, ' ' + unit);
  });
  return result;
}

function updateChecklist() {
  const requested = portions.valueAsNumber;
  const count = Number.isInteger(requested) && requested >= 1 && requested <= 200 ? requested : baseYield;
  const useCups = units.value === 'cups';
  checklist.querySelectorAll('label span').forEach((item, i) => {
    item.textContent = scaleText(ingredients[i], count, useCups);
  });
}

ingredients.forEach(ingredient => {
  const row = document.createElement('li');
  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  const description = document.createElement('span');
  checkbox.type = 'checkbox';
  description.textContent = ingredient;
  label.append(checkbox, description);
  row.append(label);
  checklist.append(row);
});
portions.addEventListener('input', updateChecklist);
units.addEventListener('change', updateChecklist);

function stopTimer() {
  clearInterval(timer);
  timer = null;
  timerStatus.replaceChildren();
  timerAnnouncement.textContent = '';
}

function startTimer(amount, unit, step) {
  stopTimer();
  timerDeadline = Date.now() + amount * (unit.startsWith('h') ? 3600 : 60) * 1000;
  const display = document.createElement('span');
  display.setAttribute('role', 'timer');
  const stop = document.createElement('button');
  stop.type = 'button';
  stop.textContent = 'Cancel timer';
  stop.addEventListener('click', stopTimer);
  timerStatus.append(display, stop);
  function tick() {
    const remaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
    if (!remaining) {
      stopTimer();
      timerAnnouncement.textContent = `Step ${step} timer finished.`;
      return;
    }
    const message = `Step ${step} timer: ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
    if (display.textContent !== message) display.textContent = message;
  }
  tick();
  timer = setInterval(tick, 500);
}

function renderStep() {
  const text = steps[currentStep];
  document.querySelector('#step-count').textContent = `Step ${currentStep + 1} of ${steps.length}`;
  document.querySelector('#step-text').textContent = text;
  previous.disabled = currentStep === 0;
  next.textContent = currentStep === steps.length - 1 ? 'Finish recipe' : 'Next step';
  timerOptions.replaceChildren();
  for (const [, minimum, maximum, unit] of text.matchAll(/\b(\d+)(?:\s*[-–]\s*(\d+))?\s*(minutes?|mins?|hours?|hrs?)\b/gi)) {
    if (!Number(minimum)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `Start ${minimum} ${unit} timer${maximum ? " (check at the lower end)" : ""}`;
    button.addEventListener('click', () => startTimer(Number(minimum), unit.toLowerCase(), currentStep + 1));
    timerOptions.append(button);
  }
}

async function keepAwake() {
  if (!dialog.open || document.visibilityState !== 'visible' || wakeLock || wakePending) return;
  if (!navigator.wakeLock) {
    wakeStatus.textContent = 'Keep your screen awake using your device settings.';
    return;
  }
  const generation = wakeGeneration;
  wakePending = true;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (!dialog.open || generation !== wakeGeneration) {
      await lock.release();
      return;
    }
    wakeLock = lock;
    wakeStatus.textContent = 'Screen stays awake while the cook-along is visible.';
    lock.addEventListener('release', () => {
      if (wakeLock === lock) wakeLock = null;
    }, { once: true });
  } catch {
    if (dialog.open) wakeStatus.textContent = 'Screen wake lock is unavailable on this device right now.';
  } finally {
    wakePending = false;
    if (dialog.open && generation !== wakeGeneration) keepAwake();
  }
}

function openCook() {
  if (dialog.open) return;
  dialog.showModal();
  keepAwake();
}

cook.addEventListener('click', openCook);
document.querySelector('#close-cook').addEventListener('click', () => dialog.close());
const copyRecipeLink = document.querySelector('#copy-recipe-link');
const manualRecipeLink = document.querySelector('#manual-recipe-link');
const recipeLink = manualRecipeLink.querySelector('input');
const shareStatus = document.querySelector('#share-status');
copyRecipeLink.hidden = false;
copyRecipeLink.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(recipeLink.value);
    manualRecipeLink.hidden = true;
    shareStatus.textContent = 'Recipe link copied.';
  } catch {
    manualRecipeLink.hidden = false;
    recipeLink.focus();
    recipeLink.select();
    shareStatus.textContent = 'Copy the selected link and paste it into WhatsApp.';
  }
});
previous.addEventListener('click', () => { currentStep -= 1; renderStep(); });
next.addEventListener('click', () => {
  if (currentStep === steps.length - 1) dialog.close();
  else { currentStep += 1; renderStep(); }
});
dialog.addEventListener('close', () => {
  wakeGeneration += 1;
  wakeLock?.release().catch(() => {});
  wakeLock = null;
  stopTimer();
  if (location.hash === '#cook') history.replaceState(null, '', location.pathname + location.search);
  cook.focus();
});
document.addEventListener('visibilitychange', keepAwake);

function translate() {
  const name = document.querySelector('h1 [data-name-urdu]');
  const urdu = language.value === 'ur-Latn';
  name.textContent = urdu ? name.dataset.nameUrdu : name.dataset.nameEnglish;
  name.lang = urdu ? 'ur-Latn' : 'en-GB';
}
try { language.value = localStorage.getItem('tavaazo-dish-language') === 'ur-Latn' ? 'ur-Latn' : 'en'; } catch {}
language.addEventListener('change', () => {
  try { localStorage.setItem('tavaazo-dish-language', language.value); } catch {}
  translate();
});
translate();
renderStep();
if (location.hash === '#cook') openCook();
