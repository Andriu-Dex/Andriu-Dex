import {NextResponse} from 'next/server';
import {authConfig, cookieOptions, sameOrigin, sessionCookie} from '@/lib/admin/session';

export async function POST(request: Request) {
  const config = authConfig();
  if (!config || !await sameOrigin(request)) return new Response(null,{status:403});
  const response = NextResponse.redirect(config.origin+'/admin',303);
  response.cookies.set(sessionCookie,'',{...cookieOptions,maxAge:0});
  return response;
}
