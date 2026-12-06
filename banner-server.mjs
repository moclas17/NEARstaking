const profileUrl = 'https://x.com/fruteroclub';
const bannerPath = '/frutero-banner';

async function resolveBanner() {
    const response = await fetch(profileUrl, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return;

    const html = await response.text();
    // The profile exposes its current cover in the twitter:image metadata.
    const bannerUrl = html.match(/<meta\s+name="twitter:image"\s+content="([^"]+)"/i)?.[1];
    if (/^https:\/\/pbs\.twimg\.com\/profile_banners\/\d+\/\d+$/.test(bannerUrl)) {
        return bannerUrl + '/1500x500';
    }
}

export async function sendBanner(request, response) {
    if (request.method !== 'GET') {
        response.writeHead(405, { Allow: 'GET' }).end();
        return;
    }

    let bannerUrl;
    try {
        bannerUrl = await resolveBanner();
    } catch {
        // The frontend keeps its background when the profile is unavailable.
    }

    if (bannerUrl) {
        response.writeHead(302, { Location: bannerUrl, 'Cache-Control': 'public, max-age=300' });
    } else {
        response.writeHead(503, { 'Cache-Control': 'no-store' });
    }

    response.end();
}

export function serveBanner(request, response, next) {
    if (request.url !== bannerPath) return next();

    return sendBanner(request, response);
}

export function fruteroBanner() {
    const register = server => { server.middlewares.use(serveBanner); };

    return {
        name: 'frutero-banner',
        configureServer: register,
        configurePreviewServer: register,
    };
}
