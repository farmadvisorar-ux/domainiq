import { NextResponse } from 'next/server';

export const PUBLIC_CORS_HEADERS: Record<string, string> = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Extension-Client',
    'Access-Control-Max-Age': '86400',
};

export function corsOptionsResponse(): NextResponse {
    return new NextResponse(null, {
        status: 204,
        headers: PUBLIC_CORS_HEADERS,
    });
}

export function withCorsJson<T>(data: T, status = 200): NextResponse {
    return NextResponse.json(data, {
        status,
        headers: PUBLIC_CORS_HEADERS,
    });
}
