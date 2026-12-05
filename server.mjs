import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { serveBanner } from './banner-server.mjs';

const assetTypes = { css: 'text/css', js: 'text/javascript' };
const port = process.env.PORT || 4173;

async function serveApp(request, response) {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const asset = pathname.match(/^\/assets\/[\w.-]+\.(css|js)$/);
    const file = pathname === '/' ? '/index.html' : asset?.[0];

    if (!file || !['GET', 'HEAD'].includes(request.method)) {
        response.writeHead(404).end();
        return;
    }

    try {
        const contents = await readFile(new URL('./dist' + file, import.meta.url));
        const type = asset ? assetTypes[asset[1]] : 'text/html';
        response.writeHead(200, { 'Content-Type': type + '; charset=utf-8' });
        response.end(request.method === 'HEAD' ? undefined : contents);
    } catch (error) {
        response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
    }
}

createServer((request, response) => {
    serveBanner(request, response, () => serveApp(request, response)).catch(() => {
        response.writeHead(500).end();
    });
}).listen(port, () => console.log('NEAR Staking · puerto ' + port));
