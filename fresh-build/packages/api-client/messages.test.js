import assert from 'node:assert/strict';
import test from 'node:test';
import { userMessage } from './messages.js';

test('maps known codes and network failures to readable text', () => {
  assert.match(userMessage(new Error('invalid_inr_amount')), /rupee amount/);
  assert.match(userMessage(new TypeError('Network request failed')), /No connection/);
  assert.match(userMessage({ code: '42501', message: 'x' }), /cannot perform/);
});

test('hides unknown machine codes and parser errors but keeps sentences', () => {
  assert.equal(userMessage(new Error('some_internal_code'), 'Fallback.'), 'Fallback.');
  assert.equal(userMessage(new SyntaxError('JSON Parse error: <'), 'Fallback.'), 'Fallback.');
  assert.equal(userMessage(new Error('Choose an account first.')), 'Choose an account first.');
});

test('never shows raw database text', () => {
  const foreignKey =
    'insert or update on table "payment_claims" violates foreign key constraint "payment_claims_fkey"';
  assert.equal(userMessage({ code: '23503', message: foreignKey }, 'Fallback.'), 'Fallback.');
  assert.equal(userMessage(new Error(foreignKey), 'Fallback.'), 'Fallback.');
  assert.match(
    userMessage({ code: '23505', message: 'duplicate key value violates unique constraint "x"' }),
    /already recorded/,
  );
  // Named refusals keep their own words even when they carry a database code.
  assert.match(
    userMessage({ code: '23505', message: 'donor_phone_duplicate_review' }),
    /already be enrolled/,
  );
  assert.match(
    userMessage({ code: '22023', message: 'monthly_period_not_open' }),
    /Ask the Treasurer to open it/,
  );
});
