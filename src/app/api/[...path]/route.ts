import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:8888'
).replace(/\/$/, '');

function getTargetUrl(request: NextRequest, path: string[]) {
  const incomingUrl = new URL(request.url);
  const targetUrl = new URL(`${BACKEND_API_URL}/api/${path.join('/')}`);
  targetUrl.search = incomingUrl.search;
  return targetUrl;
}

async function proxyToBackend(request: NextRequest, path: string[]) {
  const targetUrl = getTargetUrl(request, path);
  const requestHeaders = new Headers(request.headers);

  requestHeaders.set('host', new URL(BACKEND_API_URL).host);
  requestHeaders.set('x-forwarded-host', request.headers.get('host') || '');
  requestHeaders.set('x-forwarded-proto', request.nextUrl.protocol.replace(':', ''));

  const backendResponse = await fetch(targetUrl, {
    method: request.method,
    headers: requestHeaders,
    body: request.method === 'GET' || request.method === 'HEAD'
      ? undefined
      : await request.arrayBuffer(),
    redirect: 'manual',
  });

  const responseHeaders = new Headers(backendResponse.headers);
  responseHeaders.delete('content-encoding');
  responseHeaders.delete('content-length');
  responseHeaders.delete('transfer-encoding');

  const response = new NextResponse(
    request.method === 'HEAD' ? null : backendResponse.body,
    {
      status: backendResponse.status,
      headers: responseHeaders,
    },
  );

  const cookieHeaders = (backendResponse.headers as Headers & {
    getSetCookie?: () => string[];
  }).getSetCookie?.() || [];

  for (const cookieHeader of cookieHeaders) {
    response.headers.append('set-cookie', cookieHeader);
  }

  return response;
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return proxyToBackend(request, path);
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return proxyToBackend(request, path);
}

export async function PUT(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return proxyToBackend(request, path);
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return proxyToBackend(request, path);
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return proxyToBackend(request, path);
}

export async function OPTIONS(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return proxyToBackend(request, path);
}
