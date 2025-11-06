// app/api/[...proxy]/route.ts
// This handles ALL proxy requests: /api/user/*, /api/api/*

import { NextRequest, NextResponse } from 'next/server';
import { GoogleAuth } from 'google-auth-library';

const USER_BACKEND_URL ='http://staging-perks-api.physiciansweekly.com';
const USER_IAP_CLIENT_ID =
  process.env.USER_IAP_CLIENT_ID ||
  '769631004204-v50lecanmuuc8t4n3la9rt00en39i3jo.apps.googleusercontent.com';

/**
 * Generate ID token for IAP
 */
async function getIdToken(audienceClientId: string): Promise<string> {
  try {
    const auth = new GoogleAuth();
    const client = await auth.getIdTokenClient(audienceClientId);
    const idToken = await client.idTokenProvider.fetchIdToken(audienceClientId);
    return idToken;
  } catch (error) {
    console.error('❌ Error generating ID token:', error);
    throw error;
  }
}

/**
 * Universal proxy handler for all HTTP methods
 */
async function handleProxy(req: NextRequest, context: { params: { proxy: string[] } }) {
  try {
    // Get ID token for IAP
    const idToken = await getIdToken(USER_IAP_CLIENT_ID);
console.log(idToken,"idTokenidToken")
    // Build the target path from the proxy segments
    const proxyPath = context.params.proxy.join('/');
    
    // Build full URL with query params
    const url = new URL(`${USER_BACKEND_URL}/${proxyPath}`);
    const searchParams = req.nextUrl.searchParams;
    searchParams.forEach((value, key) => {
      url.searchParams.append(key, value);
    });

    console.log(`🔗 Proxying ${req.method} to:`, url.toString());

    // Prepare headers
    const headers: HeadersInit = {
      Authorization: `Bearer ${idToken}`,
    };

    // Add Content-Type for non-GET requests
    const contentType = req.headers.get('content-type');
    if (contentType) {
      headers['Content-Type'] = contentType;
    }

    // Prepare body for non-GET requests
    let body: string | undefined;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      try {
        const jsonBody = await req.json();
        body = JSON.stringify(jsonBody);
      } catch {
        // If JSON parsing fails, body remains undefined
      }
    }

    // Make the proxied request
    const response = await fetch(url.toString(), {
      method: req.method,
      headers,
      body,
    });

    // Handle CSV responses
    const responseContentType = response.headers.get('content-type');
    if (responseContentType?.includes('text/csv')) {
      const csvData = await response.text();
      return new NextResponse(csvData, {
        status: response.status,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition':
            response.headers.get('Content-Disposition') ||
            'attachment; filename="export.csv"',
        },
      });
    }

    // Handle JSON responses
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error(`❌ Proxy Error [${req.method} ${context.params.proxy.join('/')}]:`, error);
    return NextResponse.json(
      {
        success: false,
        message: 'Proxy error',
        error: error.message,
      },
      { status: 500 }
    );
  }
}

// Export handlers for all HTTP methods
export async function GET(req: NextRequest, context: { params: { proxy: string[] } }) {
  return handleProxy(req, context);
}

export async function POST(req: NextRequest, context: { params: { proxy: string[] } }) {
  return handleProxy(req, context);
}

export async function PUT(req: NextRequest, context: { params: { proxy: string[] } }) {
  return handleProxy(req, context);
}

export async function PATCH(req: NextRequest, context: { params: { proxy: string[] } }) {
  return handleProxy(req, context);
}

export async function DELETE(req: NextRequest, context: { params: { proxy: string[] } }) {
  return handleProxy(req, context);
}