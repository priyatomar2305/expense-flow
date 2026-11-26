import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDateRange, startOfWeek, endOfWeek } from './dateHelpers.js';

test('parseDateRange creates inclusive day boundaries', () => {
  const range = parseDateRange('2026-11-01', '2026-11-02');
  assert.equal(range.$gte.getHours(), 0);
  assert.equal(range.$lte.getHours(), 23);
  assert.equal(range.$lte.getMilliseconds(), 999);
});

test('parseDateRange rejects invalid and reversed ranges', () => {
  assert.equal(parseDateRange('not-a-date', ''), null);
  assert.equal(parseDateRange('2026-11-03', '2026-11-01'), null);
});

test('week range starts Monday and ends Sunday', () => {
  const date = new Date(2026, 10, 25, 12);
  const start = startOfWeek(date);
  const end = endOfWeek(date);
  assert.equal(start.getDay(), 1);
  assert.equal(end.getDay(), 0);
});
