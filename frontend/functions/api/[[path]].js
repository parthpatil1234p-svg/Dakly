const DEFAULT_BACKEND_URL = 'https://dakly-engin.vercel.app';

/**
 * Cloudflare Pages Function proxy for /api/* -> backend microservice engine.
 * Preserves method, query parameters, request headers, and payload.
 */
export async function onRequest(context) {
  const { request, env } = context;
  const backendOrigin = (env.BACKEND_API_URL || DEFAULT_BACKEND_URL).replace(/\/+$/, '');
  const incomingUrl = new URL(request.url);
  const targetUrl = `${backendOrigin}${incomingUrl.pathname}${incomingUrl.search}`;

  const proxyHeaders = new Headers(request.headers);
  proxyHeaders.delete('host');
  proxyHeaders.set('x-forwarded-host', incomingUrl.host);
  proxyHeaders.set('x-forwarded-proto', incomingUrl.protocol.replace(':', ''));

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

  const response = await fetch(targetUrl, {
    method: request.method,
    headers: proxyHeaders,
    body: hasBody ? request.body : undefined,
    redirect: 'manual',
  });

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}
