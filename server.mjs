import { createServer } from 'node:http';
import { parseArgs } from 'node:util';
import next from 'next';
import { officeNetwork } from './office-network.mjs';

const { values } = parseArgs({ options: {
  dev: { type: 'boolean', default: false },
  port: { type: 'string', short: 'p' },
  hostname: { type: 'string', short: 'H' },
} });
process.env.NODE_ENV ??= values.dev ? 'development' : 'production';
const port = Number(values.port ?? process.env.PORT ?? 3000);
const hostname = values.hostname ?? '0.0.0.0';

// Next registers its own WebSocket handler. Forward only approved upgrades to it.
const nextServer = createServer();
const app = next({ dev: values.dev, turbopack: values.dev, hostname, port, httpServer: nextServer });
await app.prepare();
const permits = officeNetwork(process.env.OFFICE_IPS);
const handle = app.getRequestHandler();
const server = createServer((req, res) => {
  if (!permits(req)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end('Connect to the company network to access AutoCloser.');
    return;
  }
  void handle(req, res);
});
server.on('upgrade', (req, socket, head) => {
  if (!permits(req)) {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
  } else if (!nextServer.emit('upgrade', req, socket, head)) {
    socket.destroy();
  }
});
server.listen(port, hostname, () => console.log(`AutoCloser listening on ${hostname}:${port} with office IP restrictions.`));
