const CANONICAL_ORIGIN = 'https://dakly.disheera.site';

/**
 * Prevent duplicate indexing of the *.pages.dev preview/mirror domain in Google Search.
 * All requests served directly on dakly.disheera.site remain fully indexable.
 */
export async function onRequest(context) {
  const response = await context.next();
  const url = new URL(context.request.url);

  if (url.hostname.endsWith('.pages.dev')) {
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    headers.set('Link', `<${CANONICAL_ORIGIN}${url.pathname}>; rel="canonical"`);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
}
