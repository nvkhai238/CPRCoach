import test from 'node:test';
import assert from 'node:assert/strict';
import { formatLocation, locate } from '../src/location.js';

test('location is rounded to 5 decimals with a maps link', () => {
  const loc = formatLocation({ latitude: 21.0285123, longitude: 105.8542456, accuracy: 12.6 });
  assert.deepEqual(loc, { coords: '21.02851, 105.85425', url: 'https://maps.google.com/?q=21.02851,105.85425', accuracy: 13 });
});

test('locate resolves from the Geolocation API and rejects without it', async () => {
  const geo = { getCurrentPosition: ok => ok({ coords: { latitude: 10.5, longitude: 106.7, accuracy: 5 } }) };
  assert.equal((await locate(geo)).coords, '10.50000, 106.70000');
  await assert.rejects(locate(null));
  await assert.rejects(locate({ getCurrentPosition: (_, fail) => fail(new Error('denied')) }), /denied/);
});
