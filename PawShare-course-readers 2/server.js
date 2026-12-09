const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const { randomUUID } = require('node:crypto');

const app = express();
const port = 3001;
const file = path.join(__dirname, 'listings.json');
const spots = ['Doe Library', 'RSF', 'Student Union', 'North Gate'];
const conditions = ['Like new', 'Good', 'Fair'];
const samples = [
  {
    id: 'sample-1', title: 'Law and Society Course Reader', course: 'LEGALST 184',
    spot: 'Doe Library', condition: 'Good', type: 'sale', offer: '10',
    description: 'Sample listing. Light highlighting in chapters 1–3.', contact: '', photo: ''
  },
  {
    id: 'sample-2', title: 'Legal Studies 100 Reader', course: 'LEGALST 100',
    spot: 'Student Union', condition: 'Like new', type: 'trade', offer: 'a LEGALST 184 reader',
    description: 'Sample listing. No handwritten notes.', contact: '', photo: ''
  }
];

let listings = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : samples;

app.use(express.json({ limit: '3mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/listings', (request, response) => {
  const course = typeof request.query.course === 'string'
    ? request.query.course.trim().toUpperCase()
    : '';
  response.json(listings.filter((item) => item.course.toUpperCase().includes(course)));
});

app.post('/api/listings', (request, response) => {
  const item = { id: randomUUID() };
  for (const field of ['title', 'course', 'condition', 'photo', 'spot', 'type', 'offer', 'description', 'contact']) {
    item[field] = typeof request.body?.[field] === 'string' ? request.body[field].trim() : '';
  }

  const validOffer = item.type === 'sale'
    ? /^\d{1,5}(\.\d{1,2})?$/.test(item.offer)
    : item.type === 'trade' && item.offer.length > 0 && item.offer.length <= 80;

  item.course = item.course.toUpperCase();
  const photo = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(item.photo);
  const validPhoto = photo && Buffer.from(photo[1], 'base64').length <= 2 * 1024 * 1024;

  if (!item.title || item.title.length > 80 || item.description.length > 400 ||
      !item.course || item.course.length > 30 || !conditions.includes(item.condition) || !validPhoto || !spots.includes(item.spot) || !validOffer ||
      (item.contact && !/^[a-z0-9._+-]+@berkeley\.edu$/i.test(item.contact))) {
    return response.status(400).json({ error: 'Check the reader title, course, condition, photo, pickup spot, offer, and optional Berkeley email.' });
  }

  const updated = [item, ...listings];
  try {
    fs.writeFileSync(file + '.tmp', JSON.stringify(updated, null, 2));
    fs.renameSync(file + '.tmp', file);
    listings = updated;
    response.status(201).json(item);
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: 'Your listing could not be saved. Please try again.' });
  }
});

app.use((error, request, response, next) => {
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Choose a photo up to 2 MB.' });
  }
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'The request could not be read.' });
  }
  next(error);
});

app.listen(port, '127.0.0.1', () => {
  console.log('PawShare is running at http://127.0.0.1:' + port + '/');
});
