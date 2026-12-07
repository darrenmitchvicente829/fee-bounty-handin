// node --test test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nameOf, readBountyFile } from './lib/bounty-file.ts';

const read = (value: unknown) => readBountyFile(new TextEncoder().encode(JSON.stringify(value)));

test('an address, a slug and an id each name a bounty', () => {
  assert.equal(nameOf('https://make.fun/bounty/u-someone-a-title-0a1b2c3d'), 'u-someone-a-title-0a1b2c3d');
  assert.equal(nameOf('https://make.fun/c/u-someone-a-title-0a1b2c3d/?x=1#top'), 'u-someone-a-title-0a1b2c3d');
  assert.equal(nameOf('http://www.make.fun/bounty/abc'), 'abc');
  assert.equal(nameOf('u-someone-a-title-0a1b2c3d'), 'u-someone-a-title-0a1b2c3d');
  assert.equal(nameOf('01a250fb-87af-71ce-8f93-6d2d0bdea023'), '01a250fb-87af-71ce-8f93-6d2d0bdea023');
});

test('anything else names nothing', () => {
  assert.equal(nameOf('https://make.fun/bounty/<slug>'), null);
  assert.equal(nameOf('https://example.com/bounty/abc'), null);
  assert.equal(nameOf('https://notmake.fun/bounty/abc'), null);
  assert.equal(nameOf('https://make.fun/sponsor/new'), null);
  assert.equal(nameOf('Not A Slug'), null);
  assert.equal(nameOf(7), null);
  assert.equal(nameOf(''), null);
});

test('a list is read once per bounty, in order', () => {
  const reading = read({ bounties: ['https://make.fun/bounty/one', 'two', 'https://make.fun/c/one'] });
  assert.deepEqual(reading, { ok: true, names: ['one', 'two'] });
  assert.deepEqual(read({ url: 'https://make.fun/bounty/one' }), { ok: true, names: ['one'] });
});

test('a file the gate would refuse is refused here', () => {
  assert.equal(read({ bounties: [] }).ok, false);
  assert.equal(read({ bounties: ['one'], url: 'https://make.fun/bounty/one' }).ok, false);
  assert.equal(read({}).ok, false);
  assert.equal(read(['one']).ok, false);
  assert.equal(read({ bounties: 'one' }).ok, false);
  assert.equal(read({ bounties: Array.from({ length: 101 }, (_, i) => `b${i}`) }).ok, false);
  assert.equal(readBountyFile(new TextEncoder().encode('{')).ok, false);
  assert.equal(readBountyFile(new Uint8Array(16385).fill(32)).ok, false);
});
