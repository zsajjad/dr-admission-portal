// Run with `pnpm test` (node --test; Node strips the types, so no build is needed). Every number is made up.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { linkPhones, mobileKey, showLinkPhone } from './rules.ts';

describe('mobileKey', () => {
  it('reads the usual ways a mobile is written as one number', () => {
    for (const written of ['03000000101', '0300-0000101', '0300 0000101', '3000000101', '+92 300 0000101'])
      assert.equal(mobileKey(written), '3000000101');
  });

  it('is empty for a landline, a foreign number, a short number and nothing', () => {
    for (const written of ['02134567890', '+1 300 000 0101', '0300 00001', '', null, undefined])
      assert.equal(mobileKey(written), '');
  });
});

describe('linkPhones', () => {
  it('keeps each mobile once, in the order given', () => {
    assert.deepEqual(linkPhones(['0300 0000102', '+923000000101', '03000000102', null, '021-3456789']), [
      '3000000102',
      '3000000101',
    ]);
  });

  it('is empty when the family has no mobile on record', () => {
    assert.deepEqual(linkPhones([undefined, '']), []);
  });
});

describe('showLinkPhone', () => {
  it('shows the number as families write it', () => {
    assert.equal(showLinkPhone('3000000101'), '0300 0000101');
    assert.equal(showLinkPhone(''), '');
  });
});
