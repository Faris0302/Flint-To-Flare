import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContactForm } from './contact';

test('validateContactForm rejects missing or invalid contact fields', () => {
  const invalid = validateContactForm({
    fullName: 'A',
    email: 'invalid-email',
    topic: 'Order & Sizing Help',
    orderReference: '',
    message: 'Short',
  });

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);
  assert.equal(invalid.errors.topic, undefined);
});

test('validateContactForm accepts complete valid studio inquiry', () => {
  const valid = validateContactForm({
    fullName: 'Elena Vance',
    email: 'elena@example.com',
    topic: 'Pickleball Club & Wholesale',
    orderReference: 'FTF-2041',
    message: 'Interested in ordering 12 Apex T700 paddles for our weekend club.',
  });

  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
