// Run with `pnpm test` (node --test; Node strips the types, so no build is needed).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { differingParts, errorCode, parseDob, showDay } from './rules.ts';

const TODAY = new Date('2026-12-23T08:00:00Z');

describe('parseDob', () => {
  it('pads a one-digit day and month', () => {
    assert.deepEqual(parseDob({ day: '3', month: '7', year: '2016' }, TODAY), { value: '2016-07-03' });
    assert.deepEqual(parseDob({ day: ' 12', month: '03 ', year: '20 16' }, TODAY), { value: '2016-03-12' });
  });

  it('wants every part, and a four-digit year', () => {
    assert.deepEqual(parseDob({ day: '', month: '3', year: '2016' }, TODAY), { problem: 'incomplete' });
    assert.deepEqual(parseDob({ day: '12', month: '3', year: '16' }, TODAY), { problem: 'incomplete' });
    assert.deepEqual(parseDob({ day: '1a', month: '3', year: '2016' }, TODAY), { problem: 'incomplete' });
  });

  it('refuses days that do not exist', () => {
    assert.deepEqual(parseDob({ day: '30', month: '2', year: '2016' }, TODAY), { problem: 'notADate' });
    assert.deepEqual(parseDob({ day: '12', month: '13', year: '2016' }, TODAY), { problem: 'notADate' });
    assert.deepEqual(parseDob({ day: '29', month: '2', year: '2016' }, TODAY), { value: '2016-02-29' });
  });

  it('refuses the future and the implausibly old', () => {
    assert.deepEqual(parseDob({ day: '1', month: '1', year: '2027' }, TODAY), { problem: 'future' });
    assert.deepEqual(parseDob({ day: '1', month: '1', year: '1985' }, TODAY), { problem: 'tooOld' });
  });
});

describe('showing dates', () => {
  it('prints them day first', () => {
    assert.equal(showDay('2016-03-12'), '12/03/2016');
  });

  it('marks which parts differ', () => {
    assert.deepEqual(differingParts('2016-03-12', '2015-03-12'), { day: false, month: false, year: true });
    assert.deepEqual(differingParts('2016-03-12', '2016-12-03'), { day: true, month: true, year: false });
  });
});

describe('errorCode', () => {
  it('finds the code wherever the client put it', () => {
    assert.equal(errorCode({ code: 'DOB_MISMATCH' }), 'DOB_MISMATCH');
    assert.equal(errorCode({ response: { code: 'ALREADY_DECIDED' } }), 'ALREADY_DECIDED');
    assert.equal(errorCode(new Error('x')), undefined);
  });
});
