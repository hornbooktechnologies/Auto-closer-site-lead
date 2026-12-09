import assert from 'node:assert/strict';
import test from 'node:test';
import { officeNetwork } from '../office-network.mjs';

test('office access requires an allowed peer, including for forwarded requests', () => {
  const permits = officeNetwork('103.250.160.87,127.0.0.1,::1,::ffff:127.0.0.1');
  const check = (remoteAddress, headers = {}) => permits({ socket: { remoteAddress }, headers });
  for (const ip of ['103.250.160.87', '::ffff:103.250.160.87', '127.0.0.1', '::1']) {
    assert.equal(check(ip), true);
  }
  assert.equal(check('192.0.2.5', { 'x-forwarded-for': '103.250.160.87' }), false);
  assert.equal(check('127.0.0.1', { 'x-forwarded-for': '103.250.160.87' }), true);
  assert.equal(check('127.0.0.1', { 'x-forwarded-for': '103.250.160.87, 192.0.2.5' }), false);
  assert.equal(check('127.0.0.1', { 'x-real-ip': '192.0.2.5' }), false);
  assert.equal(check('127.0.0.1', { forwarded: 'for=192.0.2.5' }), false);
  assert.equal(check('127.0.0.1', { 'x-forwarded-for': '' }), false);
});

test('missing configuration permits only localhost and invalid configuration fails', () => {
  const permits = officeNetwork();
  assert.equal(permits({ socket: { remoteAddress: '::1' }, headers: {} }), true);
  assert.equal(permits({ socket: { remoteAddress: '103.250.160.87' }, headers: {} }), false);
  for (const value of ['', 'bad-address', '127.0.0.1,']) assert.throws(() => officeNetwork(value));
});
