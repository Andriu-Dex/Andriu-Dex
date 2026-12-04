import {NextRequest, NextResponse} from 'next/server';
import {authConfig, cookieOptions, flowCookie, open, ownerId, seal, sessionCookie} from '@/lib/admin/session';

export async function GET(request: NextRequest) {
  const config = authConfig();
  if (!config) return new Response(null,{status:404});
  const response = NextResponse.redirect(config.origin+'/admin?auth=failed');
  response.headers.set('Cache-Control','no-store');
  response.cookies.set(flowCookie,'',{...cookieOptions,maxAge:0});
  const query = request.nextUrl.searchParams;
  const flow = open<{state:string; verifier:string; expires:number}>(request.cookies.get(flowCookie)?.value, config.key, flowCookie);
  const code = query.get('code');
  if (!code || !flow || flow.expires <= Date.now() || flow.state !== query.get('state')) return response;
  try {
    const exchange = await fetch('https://github.com/login/oauth/access_token',{
      method:'POST', headers:{Accept:'application/json'},
      body:new URLSearchParams({
        client_id:config.clientId, client_secret:config.clientSecret, code, redirect_uri:config.callback, code_verifier:flow.verifier, repository_id:'955708342',
      }),
      signal:AbortSignal.timeout(10_000),
    });
    const token = await exchange.json();
    if (!exchange.ok || typeof token.access_token !== 'string') return response;
    const identity = await fetch('https://api.github.com/user',{
      headers:{Authorization:'Bearer '+token.access_token,Accept:'application/vnd.github+json'}, cache:'no-store', signal:AbortSignal.timeout(10_000),
    });
    if (!identity.ok || (await identity.json()).id !== ownerId) return response;
    const duration = Math.min(7200, token.expires_in ?? 7200);
    response.cookies.set(sessionCookie, seal({token:token.access_token,id:ownerId,expires:Date.now()+duration*1000},config.key,sessionCookie), {...cookieOptions,maxAge:duration});
    response.headers.set('Location',config.origin+'/admin');
    return response;
  } catch {
    return response;
  }
}
