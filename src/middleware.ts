import { NextRequest, NextResponse } from 'next/server';

function getAllowedOrigin(request: NextRequest) {
  const requestOrigin = request.headers.get('origin');
  const configuredOrigin = process.env.FRONTEND_ORIGIN?.trim();

  if (configuredOrigin) {
    return configuredOrigin;
  }

  return requestOrigin ?? '*';
}

export function middleware(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  const origin = getAllowedOrigin(request);
  const corsHeaders = {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };

  if (request.method === 'OPTIONS') {
    return new NextResponse(null, { status: 204, headers: corsHeaders });
  }

  const response = NextResponse.next();
  Object.entries(corsHeaders).forEach(([key, value]) => response.headers.set(key, value));
  return response;
}

export const config = {
  matcher: ['/api/:path*'],
};
