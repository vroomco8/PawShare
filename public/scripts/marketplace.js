const byId = (id) => document.getElementById(id);
const filters = ['search', 'spot', 'type', 'price'].map(byId);
const savedButton = byId('saved');
const grid = byId('cards');
const status = byId('status');
const form = byId('post-form');
let listings = [];
let ready = false;
let saved = new Set();

try {
  saved = new Set(JSON.parse(localStorage.getItem('pawshare-saved') || '[]'));
} catch (error) {
  console.warn('Saved listings are unavailable.', error);
}

function offerText(item) {
  return item.type === 'trade'
    ? 'Trade for ' + item.offer
    : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(item.offer));
}

function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function details(item) {
  const photo = byId('detail-photo');
  photo.hidden = !item.photo;
  if (item.photo) {
    photo.alt = 'Photo of ' + item.title;
    photo.src = item.photo;
  }
  byId('detail-title').textContent = item.title;
  byId('detail-offer').textContent = offerText(item);
  byId('detail-description').textContent = item.description;
  byId('detail-pickup').textContent = 'Pickup at ' + item.spot;
  const contact = byId('contact');
  contact.hidden = !item.contact;
  if (item.contact) contact.href = 'mailto:' + item.contact;
  byId('listing-dialog').showModal();
}

function card(item) {
  const article = document.createElement('article');
  const actions = element('div', '', 'card-actions');
  const view = element('button', 'View details');
  const save = element('button', saved.has(item.id) ? 'Saved' : 'Save');

  view.addEventListener('click', () => details(item));
  save.setAttribute('aria-label', 'Save ' + item.title);
  save.setAttribute('aria-pressed', String(saved.has(item.id)));
  save.addEventListener('click', () => {
    if (saved.has(item.id)) saved.delete(item.id);
    else saved.add(item.id);

    try {
      localStorage.setItem('pawshare-saved', JSON.stringify([...saved]));
    } catch (error) {
      console.warn('Could not store saved listings.', error);
    }

    if (savedButton.getAttribute('aria-pressed') === 'true') {
      render();
      savedButton.focus();
    } else {
      save.textContent = saved.has(item.id) ? 'Saved' : 'Save';
      save.setAttribute('aria-pressed', String(saved.has(item.id)));
    }
  });

  if (item.photo) {
    const photo = document.createElement('img');
    photo.className = 'reader-photo';
    photo.alt = 'Photo of ' + item.title;
    photo.src = item.photo;
    article.appendChild(photo);
  }
  actions.append(view, save);
  article.append(element('p', item.course + ' · ' + (item.type === 'sale' ? 'For sale' : 'For trade'), 'category'),
    element('h3', item.title), element('p', offerText(item), 'offer'),
    element('p', item.condition + ' condition · Pickup at ' + item.spot), actions);
  return article;
}

function render() {
  if (!ready) return;
  const [search, spot, type, price] = filters.map((filter) => filter.value);
  const query = search.trim().toLowerCase();
  const savedOnly = savedButton.getAttribute('aria-pressed') === 'true';

  const results = listings.filter((item) =>
    [item.title, item.description, item.course].join(' ').toLowerCase().includes(query) &&
    (spot === 'All' || item.spot === spot) &&
    (type === 'all' || item.type === type) &&
    (!price || (item.type === 'sale' && Number(item.offer) <= Number(price))) &&
    (!savedOnly || saved.has(item.id))
  );

  grid.replaceChildren(...results.map(card));
  status.textContent = results.length
    ? results.length + (results.length === 1 ? ' listing shown' : ' listings shown')
    : 'No matching listings. Try changing your filters.';
}

// HW 5 pattern: fetch the URL, wait for the response, then read its JSON.
async function getListings() {
  const url = '/api/listings';
  const response = await fetch(url);
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return await response.json();
}

async function loadListings() {
  try {
    listings = await getListings();
    ready = true;
    render();
  } catch (error) {
    status.textContent = 'Could not load listings. Start the server and open http://127.0.0.1:3001/.';
  }
}

for (const filter of filters) filter.addEventListener('input', render);

savedButton.addEventListener('click', () => {
  savedButton.setAttribute('aria-pressed', String(savedButton.getAttribute('aria-pressed') !== 'true'));
  render();
});

byId('post').addEventListener('click', () => byId('post-dialog').showModal());

function updateOfferLabel() {
  const isTrade = byId('post-type').value === 'trade';
  byId('offer-label').textContent = isTrade ? 'What would you trade for?' : 'Price in dollars';
  form.elements.offer.inputMode = isTrade ? 'text' : 'decimal';
}

byId('post-type').addEventListener('change', updateOfferLabel);
const photoInput = form.elements.namedItem('photo');
const preview = byId('photo-preview');

function readPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result));
    reader.addEventListener('error', () => reject(new Error('Could not read the photo.')));
    reader.readAsDataURL(file);
  });
}

photoInput.addEventListener('change', () => {
  if (preview.src.startsWith('blob:')) URL.revokeObjectURL(preview.src);
  const file = photoInput.files[0];
  preview.hidden = !file;
  if (file) preview.src = URL.createObjectURL(file);
  else preview.removeAttribute('src');
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = form.querySelector('[type=submit]');
  submit.disabled = true;
  byId('form-status').textContent = '';

  try {
    const file = photoInput.files[0];
    if (!file || file.size > 2 * 1024 * 1024 ||
        !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      throw new Error('Choose a JPEG, PNG, or WebP photo up to 2 MB.');
    }
    const fields = Object.fromEntries(new FormData(form));
    fields.photo = await readPhoto(file);
    const response = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields)
    });
    const item = await response.json();
    if (!response.ok) throw new Error(item.error || 'Could not publish listing.');

    filters[0].value = '';
    for (const filter of filters.slice(1)) filter.selectedIndex = 0;
    savedButton.setAttribute('aria-pressed', 'false');
    form.reset();
    photoInput.dispatchEvent(new Event('change'));
    updateOfferLabel();
    byId('post-dialog').close();
    await loadListings();
    byId('browse').scrollIntoView();
  } catch (error) {
    byId('form-status').textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});

loadListings();
