import { BlockList, isIP } from 'node:net';

export function officeNetwork(addresses = '127.0.0.1,::1') {
  const allowed = new BlockList();
  for (const entry of addresses.split(',')) {
    const address = entry.trim();
    const family = isIP(address);
    if (!family) throw new Error('OFFICE_IPS must contain a comma-separated list of IP addresses.');
    allowed.addAddress(address, family === 4 ? 'ipv4' : 'ipv6');
  }

  function includes(address) {
    const family = isIP(address);
    return family !== 0 && allowed.check(address, family === 4 ? 'ipv4' : 'ipv6');
  }

  return function permits(request) {
    if (!includes(request.socket.remoteAddress)) return false;
    // A forwarding header can further restrict a permitted peer, never grant access.
    const forwarded = request.headers['x-forwarded-for'];
    const realIp = request.headers['x-real-ip'];
    if (request.headers.forwarded !== undefined && forwarded === undefined) return false;
    return [forwarded, realIp].every(value => value === undefined ||
      (typeof value === 'string' && value.split(',').every(ip => includes(ip.trim()))));
  };
}
