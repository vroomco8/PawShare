const express = require('express');
const items = require('./data/items');
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static('public'));

const textFields = ['title', 'description', 'category', 'condition', 'location', 'sellerName', 'sellerEmail', 'status'];
const statuses = ['Available', 'Sold'];
let nextId = Math.max(...items.map(item => item.id)) + 1;

function isValid(item) {
  for (const field of textFields) {
    if (!item[field] || typeof item[field] !== 'string') {
      return `${field} is required and must be a string.`;
    }
  }
  if (typeof item.price !== 'number' || item.price < 0) {
    return 'Price is required and must be a non-negative number.';
  }
  if (!statuses.includes(item.status)) {
    return `Status must be one of the following: ${statuses.join(', ')}.`;
  }
  return null;
}

function buildItem(body, id, status, createdAt) {
  const item = { id };
  for (const field of textFields) {
    item[field] = body[field].trim();
  }
  item.price = body.price;
  item.status = status;
  item.createdAt = createdAt;
  return item;
}
app.get('/', (req, res) => {
  res.json({ message: "Pawshare app is running!"});
});

app.get('/api/items', (req, res) => {
  res.json(items);
});

app.get('/api/items/:id', (req, res) => {
  const item = items.find(i => i.id === Number(req.params.id));
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.json(item);
});

app.post('/api/items', (req, res) => {
  const body = req.body;
  const error = isValid(body);
  if (error) {
    return res.status(400).json({ error });
  }
  const item = buildItem(body, nextId++, 'Available', new Date().toISOString());
  items.push(item);
  res.status(201).json(item);
});

app.put('/api/items/:id', (req, res) => {
  const index = items.findIndex(i => i.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found' });
  }
  const body = req.body;
  const error = isValid(body);
  if (error) {
    return res.status(400).json({ error });
  }

  const old = items[index];
  items[index] = buildItem(body, old.id, old.status, old.createdAt);
  res.json(items[index]);
});

app.delete('/api/items/:id', (req, res) => {
  const index = items.findIndex(i => i.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found' });
  }
  items.splice(index, 1);
  res.status(204).send();
});

app.listen(port, (error) => {
  if (error) {
  console.error('Error starting the server:', error);
  }
  console.log(`Server is running on port ${port}`);
});