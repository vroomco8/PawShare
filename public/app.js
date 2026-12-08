const form = document.querySelector('#form');
const idInput = document.querySelector('#id');

// Reads the form into a listing object
function formData() {
  const data = Object.fromEntries(new FormData(form));
  data.price = Number(data.price);
  return data;
}

// Sends one request and shows what came back
async function send(method, url, body) {
  const options = { method };
  if (body) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  const text = await response.text(); // DELETE sends back nothing

  document.querySelector('#result').textContent = `${method} ${url} → ${response.status}`;
  document.querySelector('#output').textContent = text || '(empty response)';
}

function onClick(id, handler) {
  document.querySelector(id).addEventListener('click', handler);
}

onClick('#getAll', () => send('GET', '/api/items'));
onClick('#getOne', () => send('GET', '/api/items/${idInput.value}'));
onClick('#create', () => send('POST', '/api/items', formData()));
onClick('#update', () => send('PUT', '/api/items/${idInput.value}', formData()));
onClick('#remove', () => send('DELETE', `/api/items/${idInput.value}`));